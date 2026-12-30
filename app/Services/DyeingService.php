<?php

namespace App\Services;

use App\Models\DyeingOrder;
use App\Models\DyeingOrderItem;
use App\Models\DyeingReceipt;
use App\Models\DyeingReceiptItem;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DyeingService
{
    /**
     * Generate a unique sequential Dyeing PO number: PFT-YYMMXXX
     * Uses lockForUpdate() to prevent race conditions.
     */
    public function generateDyeingNumber(): string
    {
        $year = now()->format('y'); // e.g. 26
        $month = now()->format('m'); // e.g. 06
        $yearPrefix = "PFT-{$year}";
        $currentPrefix = "PFT-{$year}{$month}";

        // BUG-2 FIX: Lock rows to prevent duplicate number generation
        $lastOrder = DyeingOrder::where('dyeing_number', 'like', "{$yearPrefix}%")
            ->lockForUpdate()
            ->orderBy('dyeing_number', 'desc')
            ->first();

        if ($lastOrder && strlen($lastOrder->dyeing_number) >= 11) {
            $lastSeq = (int) substr($lastOrder->dyeing_number, 8);
            $nextSeq = str_pad($lastSeq + 1, 3, '0', STR_PAD_LEFT);
        } else {
            $nextSeq = '001';
        }

        return "{$currentPrefix}{$nextSeq}";
    }

    /**
     * CQ-1: Centralized return suffix generation.
     */
    public function generateReturnNumber(string $parentDyeingNumber): string
    {
        $baseNumber = preg_replace('/-R\d*$/', '', $parentDyeingNumber);
        $rCount = DyeingOrder::where('dyeing_number', 'like', $baseNumber . '-R%')->lockForUpdate()->count();
        $suffix = $rCount > 0 ? '-R' . ($rCount + 1) : '-R';
        return $baseNumber . $suffix;
    }

    /**
     * Create a dyeing order with multiple items.
     */
    public function createDyeingOrder(array $data): DyeingOrder
    {
        return DB::transaction(function () use ($data) {
            $parentId = null;
            if (!empty($data['reject_receipt_item_id'])) {
                $receiptItem = \App\Models\DyeingReceiptItem::with('receipt.dyeingOrder')->findOrFail($data['reject_receipt_item_id']);
                $parentOrder = $receiptItem->receipt->dyeingOrder;
                
                // Flat 1-level hierarchy: set parent_id to top parent
                $parentId = $parentOrder->parent_id ?: $parentOrder->id;

                $dyeingNumber = $this->generateReturnNumber($parentOrder->dyeing_number);
            } else {
                $dyeingNumber = $this->generateDyeingNumber();
            }

            $order = DyeingOrder::create([
                'parent_id'     => $parentId,
                'dyeing_number' => $dyeingNumber,
                'supplier_id'   => $data['supplier_id'] ?? null,
                'purchase_order_id' => $data['purchase_order_id'] ?? null,
                'reject_receipt_item_id' => $data['reject_receipt_item_id'] ?? null,
                'sent_date'     => $data['sent_date'],
                'status'        => !empty($data['reject_receipt_item_id'])
                                        ? 'sent'  // Retur celup selalu langsung 'sent'
                                        : (($data['is_draft'] ?? false) ? 'draft' : 'sent'),
                'term_of_payment' => $data['term_of_payment'] ?? null,
                'has_ppn'       => $data['has_ppn'] ?? false,
                'note'          => $data['note'] ?? null,
                'created_by'    => auth()->id(),
            ]);



            $stockService = app(StockService::class);

            foreach ($data['items'] as $itemData) {
                $item = $order->items()->create([
                    'material_id'    => $itemData['material_id'],
                    'original_color' => $itemData['original_color'],
                    'target_color'   => $itemData['target_color'],
                    'target_color_code' => $itemData['target_color_code'] ?? null,
                    'target_style'   => $itemData['target_style'] ?? '-',
                    'qty_sent'       => $itemData['qty_sent'],
                    'price_per_kg'   => $itemData['price_per_kg'] ?? null,
                    'total_price'    => isset($itemData['price_per_kg']) ? ($itemData['price_per_kg'] * $itemData['qty_sent']) : null,
                    'unit'           => $itemData['unit'] ?? 'kg',
                ]);

                $desc = !empty($data['reject_receipt_item_id'])
                    ? 'Retur celup (Reject): ' . $order->dyeing_number . ' — ' . $item->original_color
                    : 'Kirim celup: ' . $order->dyeing_number . ' — ' . $item->original_color . ' → ' . $item->target_color;

                // Reduce stock for each item sent ONLY IF it's not a draft
                if ($order->status === 'sent') {
                    $stockService->reduceStock(
                        materialId: (int) $item->material_id,
                        color: $item->original_color,
                        qty: (float) $item->qty_sent,
                        unit: $item->unit,
                        movementType: 'dyeing_out',
                        referenceType: DyeingOrderItem::class,
                        referenceId: $item->id,
                        description: $desc,
                        userId: auth()->id(),
                        style: (!empty($order->parent_id) || strtoupper($item->original_color) !== 'RAW WHITE') ? $item->target_style : '-'
                    );
                }
            }

            // Re-calculate and self-heal qty_rejected on the parent receipt item
            if (!empty($data['reject_receipt_item_id'])) {
                $receiptItem = \App\Models\DyeingReceiptItem::lockForUpdate()->findOrFail($data['reject_receipt_item_id']);
                $totalRejected = DyeingOrder::where('reject_receipt_item_id', $receiptItem->id)
                    ->get()
                    ->sum(fn($o) => (float) $o->items->sum('qty_sent'));
                
                if (round($totalRejected, 2) > round((float) $receiptItem->qty_received, 2)) {
                    throw new \RuntimeException("Total reject ({$totalRejected}) melebihi jumlah received ({$receiptItem->qty_received}).");
                }
                $receiptItem->update(['qty_rejected' => $totalRejected]);
            }

            $this->updateDyeingOrderStatuses($order);

            return $order;
        });
    }

    /**
     * Receive dyeing results for an order (multiple items at once).
     *
     * $data = [
     *   'received_date' => '2026-06-10',
     *   'note'          => '...',
     *   'items' => [
     *     ['dyeing_order_item_id' => 1, 'qty_received' => 48],
     *     ['dyeing_order_item_id' => 2, 'qty_received' => 95],
     *   ]
     * ]
     */
    public function receiveDyeingResult(DyeingOrder $order, array $data): DyeingReceipt
    {
        if ($order->status === 'completed') {
            throw new RuntimeException('Hasil celup untuk transaksi ini sudah selesai diterima.');
        }

        return DB::transaction(function () use ($order, $data) {
            $receipt = DyeingReceipt::create([
                'dyeing_order_id' => $order->id,
                'received_date'   => $data['received_date'],
                'note'            => $data['note'] ?? null,
                'created_by'      => auth()->id(),
            ]);

            $stockService = app(StockService::class);

            foreach ($data['items'] as $itemData) {
                $orderItem = DyeingOrderItem::with('receiptItems')->findOrFail($itemData['dyeing_order_item_id']);

                $qtyReceived = (float) $itemData['qty_received'];
                $qtyLoss = (float) ($itemData['qty_loss'] ?? 0);
                
                $qtySent = (float) $orderItem->qty_sent;
                $prevReceived = (float) $orderItem->receiptItems->sum('qty_received');
                $prevLoss = (float) $orderItem->receiptItems->sum('qty_loss');
                $prevRejected = (float) $orderItem->receiptItems->sum('qty_rejected');
                $remaining = $qtySent - ($prevReceived - $prevRejected) - $prevLoss;

                if ($qtyReceived <= 0 && $qtyLoss <= 0) {
                    // Skip if nothing is received/lost in this partial submit
                    continue;
                }

                if (round($qtyReceived + $qtyLoss, 2) > round($remaining, 2)) {
                    throw new RuntimeException(
                        'Total terima & susut (' . ($qtyReceived + $qtyLoss) . ') melebihi sisa (' . $remaining . ') untuk ' .
                        $orderItem->material->name . ' (' . $orderItem->target_color . ').'
                    );
                }

                $receiptItem = $receipt->items()->create([
                    'dyeing_order_item_id' => $orderItem->id,
                    'qty_received'         => $qtyReceived,
                    'qty_loss'             => $qtyLoss,
                ]);

                // Add stock with target color and style only if qty > 0
                if ($qtyReceived > 0) {
                    $stockService->addStock(
                        materialId: (int) $orderItem->material_id,
                        color: $orderItem->target_color,
                        qty: $qtyReceived,
                        unit: $orderItem->unit,
                        movementType: 'dyeing_in',
                        referenceType: DyeingReceiptItem::class,
                        referenceId: $receiptItem->id,
                        description: 'Terima celup: ' . $order->dyeing_number . ' — ' . $orderItem->target_color . ' (' . $orderItem->target_style . ')',
                        userId: auth()->id(),
                        style: $orderItem->target_style
                    );
                }
            }

            $this->updateDyeingOrderStatuses($order);

            return $receipt;
        });
    }

    /**
     * Cancel a dyeing order.
     * Returns stock and marks as cancelled.
     */
    public function cancelDyeingOrder(DyeingOrder $order, string $reason): DyeingOrder
    {
        if ($order->status !== 'sent') {
            throw new RuntimeException("PO Celup hanya bisa dibatalkan jika statusnya sent.");
        }

        if ($order->receipts()->count() > 0) {
            throw new RuntimeException("PO Celup tidak bisa dibatalkan karena sudah ada penerimaan parsial.");
        }

        if ($order->subOrders()->count() > 0) {
            throw new RuntimeException("PO Celup tidak bisa dibatalkan karena memiliki sub-PO aktif.");
        }

        return DB::transaction(function () use ($order, $reason) {
            $stockService = app(StockService::class);

            // Revert stock for all items
            foreach ($order->items as $item) {
                $stockService->addStock(
                    materialId: (int) $item->material_id,
                    color: $item->original_color,
                    qty: (float) $item->qty_sent,
                    unit: $item->unit,
                    movementType: 'adjustment',
                    referenceType: DyeingOrderItem::class,
                    referenceId: $item->id,
                    description: "Batal PO Celup: {$order->dyeing_number} ({$reason})",
                    userId: auth()->id()
                );
            }

            $order->update([
                'status' => 'cancelled',
                'note' => $order->note ? $order->note . "\n\nAlasan Batal: " . $reason : "Alasan Batal: " . $reason,
            ]);

            return $order;
        });
    }

    /**
     * Update statuses of dyeing order and all related sub-orders.
     */
    public function updateDyeingOrderStatuses(DyeingOrder $primaryOrder): void
    {
        $parentOrder = $primaryOrder->parent_id 
            ? DyeingOrder::find($primaryOrder->parent_id) 
            : $primaryOrder;

        if (!$parentOrder) {
            return;
        }

        $subOrders = DyeingOrder::where('parent_id', $parentOrder->id)->get();
        $allOrders = collect([$parentOrder])->concat($subOrders);

        foreach ($allOrders as $order) {
            if ($order->status === 'draft' || $order->status === 'cancelled') {
                continue;
            }

            $orderCompleted = true;
            foreach ($order->items as $item) {
                if ($order->parent_id) {
                    $parentReceiptItem = DyeingReceiptItem::find($order->reject_receipt_item_id);
                    $parentItem = $parentReceiptItem ? $parentReceiptItem->orderItem : null;
                } else {
                    $parentItem = $item;
                }

                if ($parentItem) {
                    $pSent = (float) $parentItem->qty_sent;
                    $pReceived = (float) $parentItem->receiptItems()->sum('qty_received');
                    $pLoss = (float) $parentItem->receiptItems()->sum('qty_loss');
                    $pRejected = (float) $parentItem->receiptItems()->sum('qty_rejected');

                    $relatedReceiptItemIds = $parentItem->receiptItems->pluck('id');
                    $itemSubOrders = DyeingOrder::whereIn('reject_receipt_item_id', $relatedReceiptItemIds)->with('items.receiptItems')->get();
                    foreach ($itemSubOrders as $sub) {
                        if ($sub->status === 'cancelled') {
                            continue;
                        }
                        foreach ($sub->items as $subItem) {
                            $pReceived += (float) $subItem->receiptItems()->sum('qty_received');
                            $pLoss += (float) $subItem->receiptItems()->sum('qty_loss');
                            $pRejected += (float) $subItem->receiptItems()->sum('qty_rejected');
                        }
                    }

                    if (round($pSent - ($pReceived - $pRejected) - $pLoss, 2) > 0) {
                        $orderCompleted = false;
                        break;
                    }
                } else {
                    $sent = (float) $item->qty_sent;
                    $received = (float) $item->receiptItems()->sum('qty_received');
                    $loss = (float) $item->receiptItems()->sum('qty_loss');
                    $rejected = (float) $item->receiptItems()->sum('qty_rejected');
                    if (round($sent - ($received - $rejected) - $loss, 2) > 0) {
                        $orderCompleted = false;
                        break;
                    }
                }
            }

            if ($orderCompleted) {
                if ($order->status !== 'completed') {
                    $order->update(['status' => 'completed']);
                }
            } else {
                if ($order->status === 'completed') {
                    $order->update(['status' => 'sent']);
                }
            }
        }
    }
}