<?php

namespace App\Http\Controllers\PurchaseOrder;

use App\Http\Controllers\Controller;
use App\Models\DyeingOrder;
use App\Models\DyeingOrderItem;
use App\Models\DyeingReceiptItem;
use App\Models\Material;
use App\Models\Supplier;
use App\Services\DyeingService;
use App\Services\StockService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Throwable;

class DyeingOrderController extends Controller
{
    public function index()
    {
        return Inertia::render('PurchaseOrders/DyeingOrders/Index', [
            'orders' => [
                'data' => DyeingOrder::whereNull('parent_id')
                    ->with([
                        'supplier',
                        'purchaseOrder',
                        'items.material',
                        'receipts',
                        'creator',
                        'subOrders',
                    ])
                    ->latest()
                    ->get()
            ],
        ]);
    }

    public function create()
    {
        $uniqueColors = \App\Models\MaterialStock::uniqueColors();
        $uniqueStyles = \App\Models\MaterialStock::uniqueStyles();
        $stocks = \App\Models\MaterialStock::stockMap();

        $activePos = \App\Models\PurchaseOrder::with(['items' => function($q) {
                $q->select('id', 'purchase_order_id', 'color', 'style');
            }])
            ->whereIn('status', ['approved', 'in_production'])
            ->orderBy('po_number')
            ->get(['id', 'po_number']);

        $dyeingService = app(DyeingService::class);
        $defaultDyeingNumber = $dyeingService->generateDyeingNumber();
        $reprocessOrder = null;

        if (request()->has('reject_receipt_item_id')) {
            $rejectReceiptItem = \App\Models\DyeingReceiptItem::with(['orderItem.material', 'receipt.dyeingOrder'])
                ->find(request()->input('reject_receipt_item_id'));
            
            if ($rejectReceiptItem) {
                $defaultDyeingNumber = $dyeingService->generateReturnNumber($rejectReceiptItem->receipt->dyeingOrder->dyeing_number);

                $reprocessOrder = $rejectReceiptItem->receipt->dyeingOrder->replicate();
                $reprocessOrder->id = $rejectReceiptItem->receipt->dyeingOrder->id;
                $reprocessOrder->setRelation('items', collect([
                    new \App\Models\DyeingOrderItem([
                        'material_id' => $rejectReceiptItem->orderItem->material_id,
                        'original_color' => $rejectReceiptItem->orderItem->target_color,
                        'target_color' => $rejectReceiptItem->orderItem->target_color,
                        'target_style' => $rejectReceiptItem->orderItem->target_style,
                        'qty_sent' => request()->input('reject_qty', $rejectReceiptItem->qty_received - $rejectReceiptItem->qty_rejected),
                        'unit' => $rejectReceiptItem->orderItem->unit,
                    ])
                ]));
            }
        } elseif (request()->has('reprocess_from')) {
            $oldOrder = DyeingOrder::with('items')->find(request()->input('reprocess_from'));
            if ($oldOrder) {
                $defaultDyeingNumber = $dyeingService->generateReturnNumber($oldOrder->dyeing_number);
                $reprocessOrder = $oldOrder;
            }
        }

        return Inertia::render('PurchaseOrders/DyeingOrders/Create', [
            'materials' => Material::where('is_active', true)->orderBy('name')->get(),
            'uniqueColors' => $uniqueColors,
            'uniqueStyles' => $uniqueStyles,
            'suppliers' => Supplier::where('type', 'dyeing_partner')->orderBy('name')->get(),
            'stocks' => $stocks,
            'activePos' => $activePos,
            'defaultDyeingNumber' => $defaultDyeingNumber,
            'reprocessOrder' => $reprocessOrder,
            'reject_receipt_item_id' => request()->input('reject_receipt_item_id') ? (int)request()->input('reject_receipt_item_id') : null,
        ]);
    }

    public function store(Request $request, DyeingService $dyeingService)
    {
        $validated = $request->validate([
            'purchase_order_id' => ['nullable', 'exists:purchase_orders,id'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'reject_receipt_item_id' => ['nullable', 'exists:dyeing_receipt_items,id'],
            'term_of_payment' => ['nullable', 'string', 'max:255'],
            'has_ppn' => ['boolean'],
            'sent_date' => [
                'required',
                'date',
                'before_or_equal:today',
                function ($attribute, $value, $fail) use ($request) {
                    if ($request->input('purchase_order_id')) {
                        $po = \App\Models\PurchaseOrder::find($request->input('purchase_order_id'));
                        if ($po && $value < \Carbon\Carbon::parse($po->order_date)->format('Y-m-d')) {
                            $fail('Tanggal kirim tidak boleh lebih awal dari tanggal order PO (' . \Carbon\Carbon::parse($po->order_date)->format('d/m/Y') . ').');
                        }
                    }
                }
            ],
            'note' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.material_id' => ['required', 'exists:materials,id'],
            'items.*.original_color' => ['required', 'string', 'max:255'],
            'items.*.target_color' => [
                'required',
                'string',
                'max:255',
                function ($attribute, $value, $fail) use ($request) {
                    if ($request->boolean('is_draft')) return;
                    $poId = $request->input('purchase_order_id');
                    if ($poId) {
                        $po = \App\Models\PurchaseOrder::with('items')->find($poId);
                        if ($po) {
                            $validColors = $po->items->map(fn($i) => strtoupper(trim($i->color)))->filter()->toArray();
                            $excludeColors = ['RAW WHITE', 'RAW BLACK', 'RAWWHITE', 'RAWBLACK'];
                            $validColors = array_filter($validColors, fn($c) => !in_array(str_replace(' ', '', $c), $excludeColors));
                            
                            if (!in_array(strtoupper(trim($value)), $validColors)) {
                                $fail('Warna tujuan harus sesuai dengan warna pada PO Buyer referensi (tidak boleh Raw White/Raw Black).');
                            }
                        }
                    }
                }
            ],
            'items.*.target_style' => [
                'nullable',
                'string',
                'max:255',
                function ($attribute, $value, $fail) use ($request) {
                    if ($request->boolean('is_draft')) return;
                    $poId = $request->input('purchase_order_id');
                    if ($poId && $value && $value !== '-') {
                        $po = \App\Models\PurchaseOrder::with('items')->find($poId);
                        if ($po) {
                            $validStyles = $po->items->map(fn($i) => strtoupper(trim($i->style)))->filter()->toArray();
                            if (!in_array(strtoupper(trim($value)), $validStyles)) {
                                $fail('Style tujuan harus sesuai dengan style pada PO Buyer referensi.');
                            }
                        }
                    }
                }
            ],
            'items.*.target_color_code' => ['nullable', 'string', 'max:255'],
            'items.*.qty_sent' => ['required', 'numeric', 'min:0.01'],
            'items.*.price_per_kg' => ['nullable', 'numeric', 'min:0'],
            'items.*.unit' => ['required', 'string', 'max:20'],
        ], [
            'sent_date.before_or_equal' => 'Tanggal kirim tidak boleh melebihi hari ini.'
        ]);

        // Validate color difference (bypassed if it's a reject order or draft)
        $isDraft = $request->boolean('is_draft');
        if (empty($request->input('reject_receipt_item_id')) && !$isDraft) {
            foreach ($validated['items'] as $index => $item) {
                if ($item['original_color'] === $item['target_color']) {
                    return back()->withErrors([
                        "items.{$index}.target_color" => 'Warna tujuan harus berbeda dari warna asal.',
                    ])->withInput();
                }
            }
        }

        $validated['is_draft'] = $isDraft;

        // Stock availability is validated atomically inside StockService::reduceStock
        // using lockForUpdate() to prevent race conditions.
        try {
            $order = $dyeingService->createDyeingOrder($validated);

            if ($order->parent_id) {
                return redirect()
                    ->route('po.dyeing-orders.show', $order->parent_id)
                    ->with('success', 'Retur celup berhasil dibuat.');
            }

            return redirect()
                ->route('po.dyeing-orders.index')
                ->with('success', 'Order celup berhasil dibuat dan stok warna asal otomatis berkurang.');
        } catch (\Throwable $error) {
            return back()
                ->withErrors(['items' => $error->getMessage()])
                ->withInput();
        }
    }

    public function show(DyeingOrder $dyeingOrder)
    {
        if ($dyeingOrder->parent_id) {
            return redirect()->route('po.dyeing-orders.show', $dyeingOrder->parent_id);
        }

        return Inertia::render('PurchaseOrders/DyeingOrders/Show', [
            'order' => $dyeingOrder->load([
                'supplier',
                'purchaseOrder',
                'items.material',
                'items.receiptItems',
                'receipts.items.orderItem.material',
                'creator',
                'subOrders.items.material',
                'subOrders.receipts.items.orderItem.material',
                'subOrders.supplier',
                'subOrders.creator',
            ]),
        ]);
    }

    public function edit(DyeingOrder $dyeingOrder)
    {
        if ($dyeingOrder->status === 'completed' && auth()->user()->role !== 'super_admin') {
            abort(403, 'Order celup yang sudah selesai tidak dapat diedit oleh admin biasa.');
        }

        $uniqueColors = \App\Models\MaterialStock::uniqueColors();
        $uniqueStyles = \App\Models\MaterialStock::uniqueStyles();
        $stocks = \App\Models\MaterialStock::stockMap();

        $activePos = \App\Models\PurchaseOrder::with(['items' => function($q) {
                $q->select('id', 'purchase_order_id', 'color', 'style');
            }])
            ->whereIn('status', ['approved', 'in_production'])
            ->orderBy('po_number')
            ->get(['id', 'po_number']);

        return Inertia::render('PurchaseOrders/DyeingOrders/Edit', [
            'order' => $dyeingOrder->load(['items.material', 'supplier', 'purchaseOrder']),
            'materials' => Material::where('is_active', true)->orderBy('name')->get(),
            'uniqueColors' => $uniqueColors,
            'uniqueStyles' => $uniqueStyles,
            'suppliers' => Supplier::where('type', 'dyeing_partner')->orderBy('name')->get(),
            'stocks' => $stocks,
            'activePos' => $activePos,
        ]);
    }

    public function update(Request $request, DyeingOrder $dyeingOrder, StockService $stockService)
    {
        if ($dyeingOrder->status === 'completed' && auth()->user()->role !== 'super_admin') {
            return back()->withErrors(['error' => 'Order celup yang sudah selesai tidak dapat diedit.']);
        }

        $hasReceiptsOrSubOrders = $dyeingOrder->receipts()->count() > 0 || $dyeingOrder->subOrders()->count() > 0;

        $validated = $request->validate([
            'purchase_order_id' => ['nullable', 'exists:purchase_orders,id'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'term_of_payment' => ['nullable', 'string', 'max:255'],
            'has_ppn' => ['boolean'],
            'sent_date' => [
                'required',
                'date',
                'before_or_equal:today',
                function ($attribute, $value, $fail) use ($request, $dyeingOrder) {
                    $poId = $request->input('purchase_order_id') ?? $dyeingOrder->purchase_order_id;
                    if ($poId) {
                        $po = \App\Models\PurchaseOrder::find($poId);
                        if ($po && $value < \Carbon\Carbon::parse($po->order_date)->format('Y-m-d')) {
                            $fail('Tanggal kirim tidak boleh lebih awal dari tanggal order PO (' . \Carbon\Carbon::parse($po->order_date)->format('d/m/Y') . ').');
                        }
                    }
                }
            ],
            'note' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.material_id' => ['required', 'exists:materials,id'],
            'items.*.original_color' => ['required', 'string', 'max:255'],
            'items.*.target_color' => [
                'required',
                'string',
                'max:255',
                function ($attribute, $value, $fail) use ($request) {
                    if ($request->boolean('is_draft')) return;
                    $poId = $request->input('purchase_order_id');
                    if ($poId) {
                        $po = \App\Models\PurchaseOrder::with('items')->find($poId);
                        if ($po) {
                            $validColors = $po->items->map(fn($i) => strtoupper(trim($i->color)))->filter()->toArray();
                            $excludeColors = ['RAW WHITE', 'RAW BLACK', 'RAWWHITE', 'RAWBLACK'];
                            $validColors = array_filter($validColors, fn($c) => !in_array(str_replace(' ', '', $c), $excludeColors));
                            
                            if (!in_array(strtoupper(trim($value)), $validColors)) {
                                $fail('Warna tujuan harus sesuai dengan warna pada PO Buyer referensi (tidak boleh Raw White/Raw Black).');
                            }
                        }
                    }
                }
            ],
            'items.*.target_style' => [
                'nullable',
                'string',
                'max:255',
                function ($attribute, $value, $fail) use ($request) {
                    if ($request->boolean('is_draft')) return;
                    $poId = $request->input('purchase_order_id');
                    if ($poId && $value && $value !== '-') {
                        $po = \App\Models\PurchaseOrder::with('items')->find($poId);
                        if ($po) {
                            $validStyles = $po->items->map(fn($i) => strtoupper(trim($i->style)))->filter()->toArray();
                            if (!in_array(strtoupper(trim($value)), $validStyles)) {
                                $fail('Style tujuan harus sesuai dengan style pada PO Buyer referensi.');
                            }
                        }
                    }
                }
            ],
            'items.*.target_color_code' => ['nullable', 'string', 'max:255'],
            'items.*.qty_sent' => ['required', 'numeric', 'min:0.01'],
            'items.*.price_per_kg' => ['nullable', 'numeric', 'min:0'],
            'items.*.unit' => ['required', 'string', 'max:20'],
        ], [
            'sent_date.before_or_equal' => 'Tanggal kirim tidak boleh melebihi hari ini.'
        ]);

        // Validate each item (only for main PO, and if not draft)
        $isDraft = $request->boolean('is_draft');
        if (empty($dyeingOrder->parent_id) && !$isDraft) {
            foreach ($validated['items'] as $index => $item) {
                if ($item['original_color'] === $item['target_color']) {
                    return back()->withErrors([
                        "items.{$index}.target_color" => 'Warna tujuan harus berbeda dari warna asal.',
                    ])->withInput();
                }
            }
        }

        try {
            DB::transaction(function () use ($validated, $dyeingOrder, $stockService, $isDraft, $hasReceiptsOrSubOrders) {
                if ($hasReceiptsOrSubOrders) {
                    // PARTIAL EDIT: Only update header and safe item fields
                    $dyeingOrder->update([
                        'supplier_id' => $validated['supplier_id'],
                        'purchase_order_id' => $validated['purchase_order_id'] ?? null,
                        'sent_date'   => $validated['sent_date'],
                        'term_of_payment' => $validated['term_of_payment'] ?? null,
                        'has_ppn'     => $validated['has_ppn'] ?? false,
                        'note'        => $validated['note'],
                    ]);

                    // Update prices and color codes if the item count matches
                    if (count($validated['items']) === $dyeingOrder->items()->count()) {
                        $existingItems = $dyeingOrder->items()->orderBy('id')->get();
                        foreach ($validated['items'] as $index => $itemData) {
                            $itemModel = $existingItems[$index];
                            $itemModel->update([
                                'price_per_kg' => $itemData['price_per_kg'] ?? null,
                                'total_price'  => isset($itemData['price_per_kg']) ? ($itemData['price_per_kg'] * $itemModel->qty_sent) : null,
                                'target_color_code' => $itemData['target_color_code'] ?? null,
                            ]);
                        }
                    }
                    return; // Skip stock adjustments and full item rebuild
                }

                // FULL EDIT
                // REVERT: Return all old items' stock back to warehouse if previously sent
                if ($dyeingOrder->status !== 'draft') {
                    $oldItems = $dyeingOrder->items;
                    foreach ($oldItems as $oldItem) {
                        $stockService->addStock(
                            materialId: (int) $oldItem->material_id,
                            color: $oldItem->original_color,
                            qty: (float) $oldItem->qty_sent,
                            unit: $oldItem->unit,
                            movementType: 'adjustment',
                            referenceType: DyeingOrderItem::class,
                            referenceId: $oldItem->id,
                            description: 'Revert celup (Edit): ' . $dyeingOrder->dyeing_number,
                            userId: auth()->id(),
                            style: (!empty($dyeingOrder->parent_id) || strtoupper($oldItem->original_color) !== 'RAW WHITE') ? $oldItem->target_style : '-'
                        );
                    }
                }

                // Delete old items
                $dyeingOrder->items()->delete();

                // APPLY: Create new items and reduce stock
                $newStatus = $isDraft ? 'draft' : 'sent';
                
                foreach ($validated['items'] as $itemData) {
                    $newItem = $dyeingOrder->items()->create([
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

                    if (!$isDraft) {
                        $stockService->reduceStock(
                            materialId: (int) $newItem->material_id,
                            color: $newItem->original_color,
                            qty: (float) $newItem->qty_sent,
                            unit: $newItem->unit,
                            movementType: 'dyeing_out',
                            referenceType: DyeingOrderItem::class,
                            referenceId: $newItem->id,
                            description: 'Kirim celup (Edit): ' . $dyeingOrder->dyeing_number,
                            userId: auth()->id(),
                            style: (!empty($dyeingOrder->parent_id) || strtoupper($newItem->original_color) !== 'RAW WHITE') ? $newItem->target_style : '-'
                        );
                    }
                }

                // Update header
                $dyeingOrder->update([
                    'supplier_id' => $validated['supplier_id'],
                    'purchase_order_id' => $validated['purchase_order_id'] ?? null,
                    'sent_date'   => $validated['sent_date'],
                    'term_of_payment' => $validated['term_of_payment'] ?? null,
                    'has_ppn'     => $validated['has_ppn'] ?? false,
                    'note'        => $validated['note'],
                    'status'      => $newStatus,
                ]);

                // Re-calculate and self-heal qty_rejected on the parent receipt item
                if ($dyeingOrder->reject_receipt_item_id) {
                    $receiptItem = \App\Models\DyeingReceiptItem::lockForUpdate()->find($dyeingOrder->reject_receipt_item_id);
                    if ($receiptItem) {
                        $totalRejected = DyeingOrder::where('reject_receipt_item_id', $receiptItem->id)
                            ->get()
                            ->sum(fn($o) => (float) $o->items->sum('qty_sent'));
                        
                        if (round($totalRejected, 2) > round((float) $receiptItem->qty_received, 2)) {
                            throw new \RuntimeException("Jumlah reject ({$totalRejected}) melebihi jumlah maksimal yang bisa di-reject ({$receiptItem->qty_received}).");
                        }
                        $receiptItem->update(['qty_rejected' => $totalRejected]);
                    }
                }

                $dyeingService = app(DyeingService::class);
                $dyeingService->updateDyeingOrderStatuses($dyeingOrder);
            });

            if ($hasReceiptsOrSubOrders) {
                return redirect()
                    ->back()
                    ->with('success', 'Hanya data pelengkap PO (ToP, PPN, Harga Celup) yang diperbarui karena PO ini sudah diproses/diterima.');
            }

            if ($dyeingOrder->parent_id) {
                return redirect()
                    ->route('po.dyeing-orders.show', $dyeingOrder->parent_id)
                    ->with('success', 'Retur celup berhasil diperbarui.');
            }

            return redirect()
                ->route('po.dyeing-orders.index')
                ->with('success', 'Order celup berhasil diperbarui dan stok telah disesuaikan.');
        } catch (\Exception $e) {
            return back()->withErrors(['items' => 'Gagal mengedit: ' . $e->getMessage()]);
        }
    }

    public function updateTop(Request $request, DyeingOrder $order)
    {
        $request->validate(['term_of_payment' => 'nullable|string|max:255']);
        $order->update(['term_of_payment' => $request->term_of_payment]);
        return back();
    }

    public function destroy(DyeingOrder $dyeingOrder, StockService $stockService)
    {
        if ($dyeingOrder->status === 'completed' && auth()->user()->role !== 'super_admin') {
            return back()->withErrors(['error' => 'Order celup yang sudah selesai tidak dapat dihapus oleh admin biasa.']);
        }

        try {
            $parentOrder = null;
            if ($dyeingOrder->parent_id) {
                $parentOrder = DyeingOrder::find($dyeingOrder->parent_id);
            }

            DB::transaction(function () use ($dyeingOrder, $stockService) {
                $ordersToDelete = $dyeingOrder->subOrders;
                $ordersToDelete->push($dyeingOrder);

                foreach ($ordersToDelete as $orderToDel) {
                    // DI-3: Decrement qty_rejected on the parent receipt item when deleting a Sub-PO
                    if ($orderToDel->reject_receipt_item_id) {
                        $receiptItem = DyeingReceiptItem::lockForUpdate()->find($orderToDel->reject_receipt_item_id);
                        if ($receiptItem) {
                            $totalItemQty = (float) $orderToDel->items->sum('qty_sent');
                            $newRejected = max(0, (float) $receiptItem->qty_rejected - $totalItemQty);
                            $receiptItem->update(['qty_rejected' => $newRejected]);
                        }
                    }

                    // Revert all receipt stock first
                    foreach ($orderToDel->receipts as $receipt) {
                        foreach ($receipt->items as $rItem) {
                            $orderItem = $rItem->orderItem;
                            if ((float) $rItem->qty_received > 0) {
                                $stockService->reduceStock(
                                    materialId: (int) $orderItem->material_id,
                                    color: $orderItem->target_color,
                                    qty: (float) $rItem->qty_received,
                                    unit: $orderItem->unit,
                                    movementType: 'adjustment',
                                    referenceType: DyeingReceiptItem::class,
                                    referenceId: $rItem->id,
                                    description: 'Hapus order celup (revert penerimaan): ' . $orderToDel->dyeing_number,
                                    userId: auth()->id(),
                                    style: $orderItem->target_style
                                );
                            }
                        }
                        $receipt->items()->delete();
                        $receipt->delete();
                    }

                    // Revert stock for all items (return original stock) if it was sent
                    if ($orderToDel->status !== 'draft') {
                        foreach ($orderToDel->items as $item) {
                            $stockService->addStock(
                                materialId: (int) $item->material_id,
                                color: $item->original_color,
                                qty: (float) $item->qty_sent,
                                unit: $item->unit,
                                movementType: 'adjustment',
                                referenceType: DyeingOrderItem::class,
                                referenceId: $item->id,
                                description: 'Hapus order celup: ' . $orderToDel->dyeing_number,
                                userId: auth()->id(),
                                style: (!empty($orderToDel->parent_id) || strtoupper($item->original_color) !== 'RAW WHITE') ? $item->target_style : '-'
                            );
                        }
                    }

                    $orderToDel->items()->delete();
                    $orderToDel->delete();
                }
            });

            if ($parentOrder) {
                $dyeingService = app(DyeingService::class);
                $dyeingService->updateDyeingOrderStatuses($parentOrder);
            }

            return redirect()
                ->route('po.dyeing-orders.index')
                ->with('success', 'Data order celup berhasil dihapus dan stok telah dikembalikan.');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal menghapus data: ' . $e->getMessage()]);
        }
    }

    public function autoSave(Request $request, DyeingService $dyeingService)
    {
        $data = $request->all();
        $data['is_draft'] = true; // autosave is always draft
        
        try {
            if (!empty($data['id'])) {
                // Update existing draft
                $dyeingOrder = DyeingOrder::find($data['id']);
                if ($dyeingOrder && $dyeingOrder->status === 'draft') {
                    DB::transaction(function () use ($data, $dyeingOrder) {
                        $dyeingOrder->items()->delete();
                        if (!empty($data['items'])) {
                            foreach ($data['items'] as $itemData) {
                                if (empty($itemData['material_id']) || empty($itemData['qty_sent'])) continue;
                                $dyeingOrder->items()->create([
                                    'material_id'    => $itemData['material_id'],
                                    'original_color' => $itemData['original_color'] ?? '',
                                    'target_color'   => $itemData['target_color'] ?? '',
                                    'target_style'   => $itemData['target_style'] ?? '-',
                                    'qty_sent'       => $itemData['qty_sent'],
                                    'unit'           => $itemData['unit'] ?? 'kg',
                                ]);
                            }
                        }
                        $dyeingOrder->update([
                            'supplier_id' => $data['supplier_id'] ?? null,
                            'purchase_order_id' => $data['purchase_order_id'] ?? null,
                            'sent_date'   => $data['sent_date'] ?? now()->format('Y-m-d'),
                            'note'        => $data['note'] ?? null,
                        ]);
                    });
                    return response()->json(['success' => true, 'id' => $dyeingOrder->id]);
                }
            } else {
                // Set defaults to ensure it creates successfully
                if (empty($data['sent_date'])) $data['sent_date'] = now()->format('Y-m-d');
                $order = $dyeingService->createDyeingOrder($data);
                return response()->json(['success' => true, 'id' => $order->id]);
            }
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
        
        return response()->json(['success' => false]);
    }

    public function cancel(Request $request, DyeingOrder $order, DyeingService $dyeingService)
    {
        $request->validate([
            'cancel_reason' => 'required|string|min:5'
        ], [
            'cancel_reason.required' => 'Alasan pembatalan wajib diisi.',
            'cancel_reason.min' => 'Alasan pembatalan minimal 5 karakter.'
        ]);

        try {
            $dyeingService->cancelDyeingOrder($order, $request->cancel_reason);
            return back()->with('success', 'PO Celup berhasil dibatalkan dan stok telah dikembalikan.');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal membatalkan PO: ' . $e->getMessage()]);
        }
    }

    /**
     * God Mode: Force change status of a Dyeing Order
     */
    public function forceStatus(Request $request, DyeingOrder $order)
    {
        if (auth()->user()->role !== 'super_admin') {
            abort(403, 'Anda tidak memiliki akses untuk fitur ini.');
        }

        $validated = $request->validate([
            'status' => 'required|in:draft,sent,completed,cancelled'
        ]);

        $newStatus = $validated['status'];
        $oldStatus = $order->status;

        if ($newStatus === $oldStatus) {
            return back()->with('info', 'Status tidak berubah.');
        }

        // Blokir Efek Domino 1: Penerimaan
        if (in_array($newStatus, ['draft', 'cancelled']) && in_array($oldStatus, ['sent', 'completed'])) {
            if ($order->receipts()->count() > 0) {
                return back()->withErrors(['status' => 'Gagal: PO Celup sudah memiliki riwayat penerimaan barang matang. Harap hapus (Revert) semua data penerimaan di tab \'Penerimaan\' terlebih dahulu agar stok kembali seimbang, barulah Anda dapat merubah status PO ini.']);
            }

            // Blokir Efek Domino 2: Sub-PO Aktif
            if ($order->subOrders()->count() > 0) {
                return back()->withErrors(['status' => 'Gagal: PO ini memiliki Sub-PO Retur Celup yang masih aktif. Harap selesaikan atau batalkan retur celup tersebut terlebih dahulu.']);
            }
        }

        try {
            DB::transaction(function () use ($order, $newStatus, $oldStatus) {
                $stockService = app(StockService::class);

                // Handling Stock & Domino Effects when Pulling Back (Sent -> Draft/Cancelled)
                if (in_array($oldStatus, ['sent', 'completed']) && in_array($newStatus, ['draft', 'cancelled'])) {
                    // 1. Revert Stock
                    foreach ($order->items as $item) {
                        $stockService->addStock(
                            materialId: (int) $item->material_id,
                            color: $item->original_color,
                            qty: (float) $item->qty_sent,
                            unit: $item->unit,
                            movementType: 'adjustment',
                            referenceType: \App\Models\DyeingOrderItem::class,
                            referenceId: $item->id,
                            description: "Force Status mundur ({$newStatus}): {$order->dyeing_number}",
                            userId: auth()->id(),
                            style: (!empty($order->parent_id) || strtoupper($item->original_color) !== 'RAW WHITE') ? $item->target_style : '-'
                        );
                    }

                    // 2. Unblock Parent Receipt qty_rejected if this is a Retur
                    if ($order->reject_receipt_item_id) {
                        $receiptItem = \App\Models\DyeingReceiptItem::lockForUpdate()->find($order->reject_receipt_item_id);
                        if ($receiptItem) {
                            $totalItemQty = (float) $order->items->sum('qty_sent');
                            $newRejected = max(0, (float) $receiptItem->qty_rejected - $totalItemQty);
                            $receiptItem->update(['qty_rejected' => $newRejected]);
                        }
                    }
                }

                // Handling Stock & Domino Effects when Pushing Forward (Draft/Cancelled -> Sent)
                if (in_array($oldStatus, ['draft', 'cancelled']) && $newStatus === 'sent') {
                    // 1. Deduct Stock
                    foreach ($order->items as $item) {
                        $stockService->reduceStock(
                            materialId: (int) $item->material_id,
                            color: $item->original_color,
                            qty: (float) $item->qty_sent,
                            unit: $item->unit,
                            movementType: 'dyeing_out',
                            referenceType: \App\Models\DyeingOrderItem::class,
                            referenceId: $item->id,
                            description: "Force Status maju ({$newStatus}): {$order->dyeing_number}",
                            userId: auth()->id(),
                            style: (!empty($order->parent_id) || strtoupper($item->original_color) !== 'RAW WHITE') ? $item->target_style : '-'
                        );
                    }

                    // 2. Re-lock Parent Receipt qty_rejected if this is a Retur
                    if ($order->reject_receipt_item_id) {
                        $receiptItem = \App\Models\DyeingReceiptItem::lockForUpdate()->find($order->reject_receipt_item_id);
                        if ($receiptItem) {
                            $totalItemQty = (float) $order->items->sum('qty_sent');
                            $newRejected = (float) $receiptItem->qty_rejected + $totalItemQty;
                            
                            if (round($newRejected, 2) > round((float) $receiptItem->qty_received, 2)) {
                                throw new \RuntimeException("Force status gagal: Jumlah reject ({$newRejected}) melebihi limit received ({$receiptItem->qty_received}).");
                            }
                            $receiptItem->update(['qty_rejected' => $newRejected]);
                        }
                    }
                }

                $order->update(['status' => $newStatus]);
            });

            return back()->with('success', "Status berhasil dipaksakan menjadi {$newStatus}.");
        } catch (\Exception $e) {
            return back()->withErrors(['status' => 'Gagal merubah status: ' . $e->getMessage()]);
        }
    }
}