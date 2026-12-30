<?php

namespace App\Services;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\PurchaseOrderMaterial;
use Illuminate\Support\Facades\DB;

class PurchaseOrderService
{
    /**
     * Generate a unique PO number: PO-YYYYMMDD-NNN
     */
    /**
     * Generate a unique internal PO sequence suffix: YYMMXXX (e.g. 2606001)
     */
    public function generatePoSequence(): string
    {
        $year = now()->format('y'); // e.g. 26
        $month = now()->format('m'); // e.g. 06
        $yearPrefix = $year; // e.g. "26"
        $currentPrefix = "{$year}{$month}"; // e.g. "2606"

        // Cari PO terakhir pada tahun berjalan
        $lastPo = PurchaseOrder::where('po_sequence', 'like', "{$yearPrefix}%")
            ->orderBy('po_sequence', 'desc')
            ->first();

        if ($lastPo && strlen($lastPo->po_sequence) === 7) {
            $lastSeq = (int) substr($lastPo->po_sequence, 4);
        } else {
            $lastSeq = 0;
        }

        // Loop sampai sequence benar-benar unik di kedua tabel
        do {
            $lastSeq++;
            $nextSeq = str_pad($lastSeq, 3, '0', STR_PAD_LEFT);
            $candidate = "{$currentPrefix}{$nextSeq}";

            $existsInPo = PurchaseOrder::where('po_sequence', $candidate)->exists();
            $existsInDoc = \App\Models\Document::where('document_number', "SC-{$candidate}")->exists();
        } while ($existsInPo || $existsInDoc);

        return $candidate;
    }

    /**
     * Create a PO with items and material requirements.
     */
    public function createOrder(array $data, array $items, int $userId, bool $isDraft = false): PurchaseOrder
    {
        return DB::transaction(function () use ($data, $items, $userId, $isDraft) {
            $poSequence = $this->generatePoSequence();
            $po = PurchaseOrder::create([
                'po_number' => $data['po_number'],
                'po_sequence' => $poSequence,
                'buyer_id' => $data['buyer_id'],
                'order_date' => $data['order_date'],
                'delivery_date' => $data['delivery_date'] ?? null,
                'status' => $isDraft ? 'draft' : 'submitted',
                'submitted_at' => $isDraft ? null : now(),
                'currency' => $data['currency'] ?? 'IDR',
                'is_ppn' => $data['is_ppn'] ?? false,
                'note' => $data['note'] ?? null,
                'delivery_to' => $data['delivery_to'] ?? null,
                'created_by' => $userId,
                'total_amount' => 0,
            ]);

            $totalAmount = $this->syncItems($po, $items);

            $po->update(['total_amount' => $totalAmount]);

            if (!$isDraft) {
                $atasans = \App\Models\User::where('role', 'atasan')->get();
                \Illuminate\Support\Facades\Notification::send($atasans, new \App\Notifications\NewPoSubmittedNotification($po));
            }

            return $po;
        });
    }

    /**
     * Update an existing PO (only if editable).
     */
    public function updateOrder(PurchaseOrder $po, array $data, array $items, bool $isDraft = false): PurchaseOrder
    {
        if (!$po->isEditable(auth()->user())) {
            throw new \RuntimeException('PO ini tidak bisa diedit karena sudah disubmit/disetujui.');
        }

        return DB::transaction(function () use ($po, $data, $items, $isDraft) {
            // Cascade update if po_number changes
            if (isset($data['po_number']) && $po->po_number !== $data['po_number']) {
                $oldPoNumber = $po->po_number;
                $newPoNumber = $data['po_number'];

                // Update linked material receipts where receipt_number matches old po_number
                \App\Models\MaterialReceipt::where('receipt_number', $oldPoNumber)
                    ->update(['receipt_number' => $newPoNumber]);
            }

            $po->update([
                'po_number' => $data['po_number'] ?? $po->po_number,
                'buyer_id' => $data['buyer_id'],
                'order_date' => $data['order_date'],
                'delivery_date' => $data['delivery_date'] ?? null,
                'currency' => $data['currency'] ?? $po->currency,
                'is_ppn' => $data['is_ppn'] ?? $po->is_ppn,
                'note' => $data['note'] ?? null,
                'delivery_to' => $data['delivery_to'] ?? null,
                'status' => $isDraft ? 'draft' : 'submitted',
                'submitted_at' => $isDraft ? $po->submitted_at : ($po->submitted_at ?? now()),
                'revision_note' => null,
            ]);

            // Replace materials and items
            $po->materials()->delete();
            $po->items()->delete();
            $totalAmount = $this->syncItems($po, $items);
            $po->update(['total_amount' => $totalAmount]);

            if (!$isDraft) {
                $atasans = \App\Models\User::where('role', 'atasan')->get();
                \Illuminate\Support\Facades\Notification::send($atasans, new \App\Notifications\NewPoSubmittedNotification($po));
            }

            return $po->fresh();
        });
    }

    /**
     * Helper to sync items and materials.
     */
    private function syncItems(PurchaseOrder $po, array $items): float
    {
        $totalAmount = 0;

        foreach ($items as $item) {
            $lineTotal = 0;
            $hasSizePrices = false;
            
            if (isset($item['sizes']) && is_array($item['sizes'])) {
                foreach ($item['sizes'] as $sz) {
                    if (isset($sz['price_per_unit']) && $sz['price_per_unit'] !== null && $sz['price_per_unit'] !== '') {
                        $hasSizePrices = true;
                        $lineTotal += (float) $sz['qty'] * (float) $sz['price_per_unit'];
                    }
                }
            }

            if (!$hasSizePrices) {
                $lineTotal = (float) $item['qty'] * (float) ($item['price_per_unit'] ?? 0);
            }
            
            $totalAmount += $lineTotal;

            $productName = trim($item['product_name']);
            $product = \App\Models\Product::firstOrCreate(
                ['name' => $productName],
                ['category' => 'Lainnya', 'unit' => $item['unit'] ?? 'yds', 'is_active' => true]
            );

            $poItem = PurchaseOrderItem::create([
                'purchase_order_id' => $po->id,
                'product_id' => $product->id,
                'description' => $item['description'] ?? null,
                'style' => $item['style'] ?? null,
                'size' => $item['size'] ?? null,
                'color' => $item['color'] ?? null,
                'tip_end' => $item['tip_end'] ?? null,
                'qty' => $item['qty'],
                'qty_kg' => $item['qty_kg'] ?? null,
                'unit' => $item['unit'] ?? 'yds',
                'price_per_unit' => $hasSizePrices ? 0 : ($item['price_per_unit'] ?? 0),
                'total_price' => $lineTotal,
            ]);

            if (isset($item['sizes']) && is_array($item['sizes'])) {
                foreach ($item['sizes'] as $sz) {
                    $szPrice = $sz['price_per_unit'] ?? null;
                    $szTotal = $szPrice !== null ? ((float)$sz['qty'] * (float)$szPrice) : null;
                    
                    $poItem->sizes()->create([
                        'size' => $sz['size'],
                        'qty' => $sz['qty'],
                        'price_per_unit' => $szPrice,
                        'total_price' => $szTotal,
                    ]);
                }
            }

            if (isset($item['materials']) && is_array($item['materials'])) {
                foreach ($item['materials'] as $mat) {
                    $materialIdentifier = $mat['material_id'];
                    $materialId = null;

                    if (is_numeric($materialIdentifier) && \App\Models\Material::find($materialIdentifier)) {
                        $materialId = $materialIdentifier;
                    } else {
                        // Create new material
                        $newMaterial = \App\Models\Material::firstOrCreate(
                            ['name' => trim($materialIdentifier)],
                            ['category' => 'Lainnya', 'unit' => $mat['unit'] ?? 'kg', 'is_active' => true]
                        );
                        $materialId = $newMaterial->id;
                    }

                    PurchaseOrderMaterial::create([
                        'purchase_order_id' => $po->id,
                        'purchase_order_item_id' => $poItem->id,
                        'material_id' => $materialId,
                        'color' => $mat['color'] ?? null,
                        'qty_needed' => $mat['qty_needed'],
                        'unit' => $mat['unit'] ?? 'kg',
                    ]);
                }
            }
        }

        return $totalAmount;
    }

    /**
     * Auto save draft with partial data.
     */
    public function autoSaveDraft(array $data, int $creatorId): int
    {
        return DB::transaction(function () use ($data, $creatorId) {
            $poId = $data['id'] ?? null;
            $po = null;

            if ($poId) {
                $po = PurchaseOrder::find($poId);
            }

            $orderDate = !empty($data['order_date']) ? $data['order_date'] : now()->format('Y-m-d');

            if ($po) {
                if ($po->status !== 'draft') {
                    return $po->id;
                }

                $po->update([
                    'po_number' => $data['po_number'],
                    'buyer_id' => $data['buyer_id'] ?? null,
                    'order_date' => $orderDate,
                    'delivery_date' => $data['delivery_date'] ?? null,
                    'currency' => $data['currency'] ?? 'IDR',
                    'is_ppn' => $data['is_ppn'] ?? false,
                    'note' => $data['note'] ?? null,
                    'delivery_to' => $data['delivery_to'] ?? null,
                    'status' => 'draft',
                ]);
            } else {
                $poSequence = $this->generatePoSequence($orderDate);

                $po = PurchaseOrder::create([
                    'po_number' => $data['po_number'],
                    'po_sequence' => $poSequence,
                    'buyer_id' => $data['buyer_id'] ?? null,
                    'order_date' => $orderDate,
                    'delivery_date' => $data['delivery_date'] ?? null,
                    'currency' => $data['currency'] ?? 'IDR',
                    'is_ppn' => $data['is_ppn'] ?? false,
                    'note' => $data['note'] ?? null,
                    'delivery_to' => $data['delivery_to'] ?? null,
                    'status' => 'draft',
                    'created_by' => $creatorId,
                ]);
            }

            // Sync items carefully since data can be incomplete
            $po->items()->delete(); // Easier to just recreate items for draft
            $totalAmount = 0;

            if (!empty($data['items']) && is_array($data['items'])) {
                foreach ($data['items'] as $item) {
                    if (empty($item['product_name'])) continue; // Skip entirely empty items
                    
                    $qty = (float) ($item['qty'] ?? 0);
                    $price = (float) ($item['price_per_unit'] ?? 0);
                    $lineTotal = 0;
                    $hasSizePrices = false;

                    if (!empty($item['sizes']) && is_array($item['sizes'])) {
                        foreach ($item['sizes'] as $sz) {
                            if (isset($sz['price_per_unit']) && $sz['price_per_unit'] !== null && $sz['price_per_unit'] !== '') {
                                $hasSizePrices = true;
                                $szQty = (float) ($sz['qty'] ?? 0);
                                $lineTotal += $szQty * (float) $sz['price_per_unit'];
                            }
                        }
                    }

                    if (!$hasSizePrices) {
                        $lineTotal = $qty * $price;
                    }
                    
                    $totalAmount += $lineTotal;

                    $product = \App\Models\Product::firstOrCreate(
                        ['name' => trim($item['product_name'])],
                        ['category' => 'Lainnya', 'unit' => $item['unit'] ?? 'yds', 'is_active' => true]
                    );

                    $poItem = PurchaseOrderItem::create([
                        'purchase_order_id' => $po->id,
                        'product_id' => $product->id,
                        'description' => $item['description'] ?? null,
                        'style' => $item['style'] ?? null,
                        'size' => $item['size'] ?? null,
                        'color' => $item['color'] ?? null,
                        'tip_end' => $item['tip_end'] ?? null,
                        'qty' => $qty > 0 ? $qty : null,
                        'qty_kg' => !empty($item['qty_kg']) ? (float) $item['qty_kg'] : null,
                        'unit' => $item['unit'] ?? 'yds',
                        'price_per_unit' => $hasSizePrices ? 0 : ($price > 0 ? $price : null),
                        'total_price' => $lineTotal,
                    ]);

                    if (!empty($item['sizes']) && is_array($item['sizes'])) {
                        foreach ($item['sizes'] as $sz) {
                            if (empty($sz['size'])) continue;
                            $szQty = (float) ($sz['qty'] ?? 0);
                            $szPrice = $sz['price_per_unit'] ?? null;
                            $szTotal = $szPrice !== null ? ($szQty * (float)$szPrice) : null;
                            
                            $poItem->sizes()->create([
                                'size' => $sz['size'],
                                'qty' => $szQty > 0 ? $szQty : null,
                                'price_per_unit' => $szPrice,
                                'total_price' => $szTotal,
                            ]);
                        }
                    }

                    if (!empty($item['materials']) && is_array($item['materials'])) {
                        foreach ($item['materials'] as $mat) {
                            if (empty($mat['material_id'])) continue;
                            
                            $materialIdentifier = $mat['material_id'];
                            $materialId = null;

                            if (is_numeric($materialIdentifier) && \App\Models\Material::find($materialIdentifier)) {
                                $materialId = $materialIdentifier;
                            } else {
                                $newMaterial = \App\Models\Material::firstOrCreate(
                                    ['name' => trim($materialIdentifier)],
                                    ['category' => 'Lainnya', 'unit' => $mat['unit'] ?? 'kg', 'is_active' => true]
                                );
                                $materialId = $newMaterial->id;
                            }

                            $matQty = (float) ($mat['qty_needed'] ?? 0);
                            PurchaseOrderMaterial::create([
                                'purchase_order_id' => $po->id,
                                'purchase_order_item_id' => $poItem->id,
                                'material_id' => $materialId,
                                'color' => $mat['color'] ?? null,
                                'qty_needed' => $matQty > 0 ? $matQty : null,
                                'unit' => $mat['unit'] ?? 'kg',
                            ]);
                        }
                    }
                }
            }

            $po->update(['total_amount' => $totalAmount]);

            return $po->id;
        });
    }
}
