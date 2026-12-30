<?php

namespace App\Http\Controllers\PurchaseOrder;

use App\Http\Controllers\Controller;
use App\Models\Buyer;
use App\Models\MaterialStock;
use App\Models\Material;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Services\DocumentService;
use App\Services\PurchaseOrderService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PurchaseOrderController extends Controller
{
    public function index(Request $request)
    {
        $query = PurchaseOrder::with(['buyer', 'creator', 'items.sizes'])
            ->latest();

        // Atasan only sees POs starting from submitted (which is now the default)

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('po_number', 'like', "%{$search}%")
                  ->orWhereHas('buyer', fn($bq) => $bq->where('name', 'like', "%{$search}%"));
            });
        }

        return Inertia::render('PurchaseOrders/Index', [
            'orders' => [
                'data' => $query->get()
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('PurchaseOrders/Create', [
            'buyers' => Buyer::where('is_active', true)->orderBy('name')->get(),
            'products' => Product::where('is_active', true)->orderBy('name')->get(),
            'materials' => Material::where('is_active', true)->orderBy('name')->get(),
            'colors' => MaterialStock::whereNotNull('color')->where('color', '!=', '')->distinct()->pluck('color'),
            'styles' => PurchaseOrderItem::whereNotNull('style')->where('style', '!=', '')->distinct()->pluck('style'),
            'stocks' => MaterialStock::stockMap(),
            'defaultPoNumber' => '',
        ]);
    }

    public function store(Request $request, PurchaseOrderService $poService, DocumentService $docService)
    {
        $validated = $request->validate([
            'po_number' => ['required', 'string', 'unique:purchase_orders,po_number'],
            'buyer_id' => ['required', 'exists:buyers,id'],
            'order_date' => ['required', 'date'],
            'delivery_date' => ['nullable', 'date', 'after_or_equal:order_date'],
            'currency' => ['required', 'string', 'in:IDR,USD'],
            'is_ppn' => ['required', 'boolean'],
            'is_draft' => ['required', 'boolean'],
            'note' => ['nullable', 'string'],
            'delivery_to' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_name' => ['required', 'string', 'max:255'],
            'items.*.description' => ['nullable', 'string'],
            'items.*.style' => ['nullable', 'string'],
            'items.*.size' => ['nullable', 'string'],
            'items.*.color' => ['nullable', 'string'],
            'items.*.tip_end' => ['nullable', 'string'],
            'items.*.sizes' => ['nullable', 'array'],
            'items.*.sizes.*.size' => ['required', 'string'],
            'items.*.sizes.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.sizes.*.price_per_unit' => ['nullable', 'numeric', 'min:0'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.qty_kg' => ['nullable', 'numeric', 'min:0.01'],
            'items.*.unit' => ['required', 'string'],
            'items.*.price_per_unit' => ['nullable', 'numeric', 'min:0'],
            'items.*.materials' => ['nullable', 'array'],
            'items.*.materials.*.material_id' => ['required'],
            'items.*.materials.*.color' => ['nullable', 'string'],
            'items.*.materials.*.qty_needed' => ['required', 'numeric', 'min:0.01'],
            'items.*.materials.*.unit' => ['required', 'string'],
        ]);

        $po = $poService->createOrder(
            $validated,
            $validated['items'],
            auth()->id(),
            $validated['is_draft']
        );

        // Auto-generate SC, SPK, PI
        $docService->generateDocuments($po);

        $msg = $validated['is_draft'] ? 'PO berhasil disimpan sebagai Draft.' : 'PO berhasil dibuat! Dokumen SC, SPK, dan PI telah di-generate.';
        return redirect()
            ->route('po.orders.show', $po)
            ->with('success', $msg);
    }

    public function autoSave(Request $request, PurchaseOrderService $poService)
    {
        $validated = $request->validate([
            'id' => ['nullable', 'exists:purchase_orders,id'],
            'po_number' => ['required', 'string'],
            'buyer_id' => ['nullable', 'exists:buyers,id'],
            'order_date' => ['nullable', 'date'],
            'delivery_date' => ['nullable', 'date'],
            'currency' => ['nullable', 'string', 'in:IDR,USD'],
            'is_ppn' => ['nullable', 'boolean'],
            'note' => ['nullable', 'string'],
            'delivery_to' => ['nullable', 'string'],
            'items' => ['nullable', 'array'],
            'items.*.product_name' => ['nullable', 'string', 'max:255'],
            'items.*.description' => ['nullable', 'string'],
            'items.*.style' => ['nullable', 'string'],
            'items.*.size' => ['nullable', 'string'],
            'items.*.color' => ['nullable', 'string'],
            'items.*.tip_end' => ['nullable', 'string'],
            'items.*.sizes' => ['nullable', 'array'],
            'items.*.sizes.*.size' => ['nullable', 'string'],
            'items.*.sizes.*.qty' => ['nullable', 'numeric'],
            'items.*.sizes.*.price_per_unit' => ['nullable', 'numeric'],
            'items.*.qty' => ['nullable', 'numeric'],
            'items.*.qty_kg' => ['nullable', 'numeric'],
            'items.*.unit' => ['nullable', 'string'],
            'items.*.price_per_unit' => ['nullable', 'numeric'],
            'items.*.materials' => ['nullable', 'array'],
            'items.*.materials.*.material_id' => ['nullable'],
            'items.*.materials.*.color' => ['nullable', 'string'],
            'items.*.materials.*.qty_needed' => ['nullable', 'numeric'],
            'items.*.materials.*.unit' => ['nullable', 'string'],
        ]);

        try {
            $poId = $poService->autoSaveDraft($validated, auth()->id());
            return response()->json(['success' => true, 'id' => $poId]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function materialShortages(PurchaseOrder $order)
    {
        $order->load(['buyer', 'items.product', 'items.sizes', 'items.materials.material', 'documents']);
        $stocks = MaterialStock::stockMap();

        $required = [];
        foreach ($order->items as $item) {
            $style = $item->style ?: '-';

            foreach ($item->materials as $mat) {
                if (!$mat->material_id) continue;
                
                $requiredColor = strtoupper($mat->color ?: 'RAW WHITE');
                
                // Skip raw white and raw black target/required colors
                $excludeColors = ['RAW WHITE', 'RAW BLACK', 'RAWWHITE', 'RAWBLACK'];
                if (in_array(str_replace(' ', '', $requiredColor), $excludeColors)) {
                    continue;
                }

                $originalColor = 'RAW WHITE';
                $targetColor = $requiredColor;

                $key = $mat->material_id . '_' . $targetColor . '_' . $style;
                if (!isset($required[$key])) {
                    $required[$key] = [
                        'material_id' => $mat->material_id,
                        'original_color' => $originalColor,
                        'target_color' => $targetColor,
                        'style' => $style,
                        'unit' => $mat->unit ?: 'kg',
                        'qty_needed' => 0,
                        'product_name' => $item->product?->name ?? '',
                    ];
                }
                $required[$key]['qty_needed'] += (float) $mat->qty_needed;
            }
        }

        $shortages = [];
        $availableStocks = [];

        foreach ($required as $key => $req) {
            $materialId = $req['material_id'];
            $targetColor = $req['target_color'];
            $style = $req['style'];
            $qtyNeeded = $req['qty_needed'];
            $checkStyle = ($style === '-' || empty($style)) ? '-' : $style;
            $stock = \App\Models\MaterialStock::where('material_id', $materialId)
                ->where('color', $targetColor)
                ->where('style', $checkStyle)
                ->first();
            $available = $stock ? (float) $stock->qty : 0;

            // If there is stock in the warehouse for this target color, collect it for notification/alert
            if ($available > 0) {
                $material = \App\Models\Material::find($materialId);
                $availableStocks[] = [
                    'material_id' => $materialId,
                    'material_name' => $material?->name ?? 'Bahan',
                    'target_color' => $targetColor,
                    'target_style' => $style,
                    'qty_available' => $available,
                    'qty_needed' => $qtyNeeded,
                    'unit' => $req['unit']
                ];
            }

            $shortage = $qtyNeeded - $available;
            if ($shortage > 0) {
                $shortages[] = [
                    'material_id' => $materialId,
                    'original_color' => $req['original_color'],
                    'target_color' => $targetColor,
                    'target_style' => $style,
                    'qty_sent' => '',
                    'unit' => $req['unit'],
                    'product_name' => $req['product_name'] ?? '',
                    'qty_needed' => $qtyNeeded
                ];
            }
        }

        $spkDoc = $order->documents->first(fn($d) => $d->type === 'spk');

        return response()->json([
            'items' => $shortages,
            'available_stocks' => $availableStocks,
            'order' => $order,
            'spkDoc' => $spkDoc
        ]);
    }

    public function show(PurchaseOrder $order)
    {
        // Query dyeing shrinkage
        $dyeingLoss = \Illuminate\Support\Facades\DB::table('dyeing_receipt_items')
            ->join('dyeing_order_items', 'dyeing_receipt_items.dyeing_order_item_id', '=', 'dyeing_order_items.id')
            ->join('dyeing_orders', 'dyeing_order_items.dyeing_order_id', '=', 'dyeing_orders.id')
            ->join('materials', 'dyeing_order_items.material_id', '=', 'materials.id')
            ->where('dyeing_orders.purchase_order_id', $order->id)
            ->select([
                'materials.name as material_name',
                'dyeing_order_items.target_color as color',
                'dyeing_order_items.target_style as style',
                \Illuminate\Support\Facades\DB::raw('SUM(dyeing_receipt_items.qty_loss) as total_loss'),
                \Illuminate\Support\Facades\DB::raw('SUM(dyeing_receipt_items.qty_received) as total_received'),
                'dyeing_order_items.unit'
            ])
            ->groupBy(['materials.name', 'dyeing_order_items.target_color', 'dyeing_order_items.target_style', 'dyeing_order_items.unit'])
            ->get();

        // Query production shrinkage
        $productionLoss = \Illuminate\Support\Facades\DB::table('production_steps')
            ->join('productions', 'production_steps.production_id', '=', 'productions.id')
            ->join('purchase_order_items', 'productions.purchase_order_item_id', '=', 'purchase_order_items.id')
            ->join('products', 'purchase_order_items.product_id', '=', 'products.id')
            ->select([
                'productions.spk_number',
                'products.name as product_name',
                'production_steps.step_name',
                'production_steps.step_order',
                \Illuminate\Support\Facades\DB::raw('SUM(production_steps.loss_qty) as total_loss'),
                'production_steps.unit'
            ])
            ->where('purchase_order_items.purchase_order_id', $order->id)
            ->whereNotNull('production_steps.loss_qty')
            ->groupBy(['productions.spk_number', 'products.name', 'production_steps.step_name', 'production_steps.step_order', 'production_steps.unit'])
            ->orderBy('productions.spk_number')
            ->orderBy('production_steps.step_order')
            ->get();

        return Inertia::render('PurchaseOrders/Show', [
            'order' => $order->load([
                'buyer', 'creator', 'approver',
                'items.product', 'items.sizes', 'items.materials.material',
                'documents',
            ]),
            'dyeingLoss' => $dyeingLoss,
            'productionLoss' => $productionLoss,
        ]);
    }

    public function edit(PurchaseOrder $order)
    {
        if (!$order->isEditable(auth()->user())) {
            return redirect()
                ->route('po.orders.show', $order)
                ->with('error', 'PO ini tidak bisa diedit.');
        }

        return Inertia::render('PurchaseOrders/Edit', [
            'order' => $order->load(['buyer', 'items.product', 'items.sizes', 'items.materials.material']),
            'buyers' => Buyer::where('is_active', true)->orderBy('name')->get(),
            'products' => Product::where('is_active', true)->orderBy('name')->get(),
            'materials' => Material::where('is_active', true)->orderBy('name')->get(),
            'colors' => MaterialStock::whereNotNull('color')->where('color', '!=', '')->distinct()->pluck('color'),
            'styles' => PurchaseOrderItem::whereNotNull('style')->where('style', '!=', '')->distinct()->pluck('style'),
            'stocks' => MaterialStock::stockMap(),
        ]);
    }

    public function update(Request $request, PurchaseOrder $order, PurchaseOrderService $poService, DocumentService $docService)
    {
        $validated = $request->validate([
            'po_number' => ['required', 'string', 'unique:purchase_orders,po_number,' . $order->id],
            'buyer_id' => ['required', 'exists:buyers,id'],
            'order_date' => [
                'required',
                'date',
                function ($attribute, $value, $fail) use ($order) {
                    $earliestReceipt = \App\Models\MaterialReceipt::where('receipt_number', $order->po_number)->min('receipt_date');
                    if ($earliestReceipt && $value > $earliestReceipt) {
                        $fail('Tanggal order tidak boleh lebih lambat dari tanggal masuk bahan (' . \Carbon\Carbon::parse($earliestReceipt)->format('d/m/Y') . ') yang sudah dicatat.');
                    }

                    $earliestDyeing = \App\Models\DyeingOrder::where('purchase_order_id', $order->id)->min('sent_date');
                    if ($earliestDyeing && $value > $earliestDyeing) {
                        $fail('Tanggal order tidak boleh lebih lambat dari tanggal kirim celup (' . \Carbon\Carbon::parse($earliestDyeing)->format('d/m/Y') . ') yang sudah dicatat.');
                    }
                }
            ],
            'delivery_date' => ['nullable', 'date', 'after_or_equal:order_date'],
            'currency' => ['required', 'string', 'in:IDR,USD'],
            'is_ppn' => ['required', 'boolean'],
            'is_draft' => ['required', 'boolean'],
            'note' => ['nullable', 'string'],
            'delivery_to' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_name' => ['required', 'string', 'max:255'],
            'items.*.description' => ['nullable', 'string'],
            'items.*.style' => ['nullable', 'string'],
            'items.*.size' => ['nullable', 'string'],
            'items.*.color' => ['nullable', 'string'],
            'items.*.tip_end' => ['nullable', 'string'],
            'items.*.sizes' => ['nullable', 'array'],
            'items.*.sizes.*.size' => ['required', 'string'],
            'items.*.sizes.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.sizes.*.price_per_unit' => ['nullable', 'numeric', 'min:0'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.qty_kg' => ['nullable', 'numeric', 'min:0.01'],
            'items.*.unit' => ['required', 'string'],
            'items.*.price_per_unit' => ['nullable', 'numeric', 'min:0'],
            'items.*.materials' => ['nullable', 'array'],
            'items.*.materials.*.material_id' => ['required'],
            'items.*.materials.*.color' => ['nullable', 'string'],
            'items.*.materials.*.qty_needed' => ['required', 'numeric', 'min:0.01'],
            'items.*.materials.*.unit' => ['required', 'string'],
        ]);

        try {
            $po = $poService->updateOrder(
                $order,
                $validated,
                $validated['items'],
                $validated['is_draft']
            );
            $docService->generateDocuments($po);

            $msg = $validated['is_draft'] ? 'PO berhasil disimpan sebagai Draft.' : 'PO berhasil diperbarui dan dokumen telah di-regenerate.';
            return redirect()
                ->route('po.orders.show', $po)
                ->with('success', $msg);
        } catch (\RuntimeException $e) {
            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }

    public function destroy(PurchaseOrder $order)
    {
        if (!$order->isDeletable(auth()->user())) {
            return back()->withErrors(['error' => 'Hanya PO Menunggu ACC yang bisa dihapus.']);
        }

        try {
            \Illuminate\Support\Facades\DB::transaction(function () use ($order) {
                $order->documents()->delete();
                $order->materials()->delete();
                foreach ($order->items as $item) {
                    $item->sizes()->delete();
                }
                $order->items()->delete();
                $order->delete();
            });
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal menghapus PO: ' . $e->getMessage()]);
        }

        return redirect()
            ->route('po.orders.index')
            ->with('success', 'PO berhasil dihapus.');
    }



    /**
     * Mark PO as completed.
     */
    public function markCompleted(PurchaseOrder $order)
    {
        if (!in_array($order->status, ['approved', 'in_production'])) {
            return back()->withErrors(['error' => 'Hanya PO yang sedang diproses yang bisa ditandai selesai.']);
        }

        $order->update(['status' => 'completed']);

        return redirect()
            ->route('po.orders.show', $order)
            ->with('success', 'PO berhasil ditandai selesai.');
    }

    /**
     * Cancel PO.
     */
    public function cancel(Request $request, PurchaseOrder $order)
    {
        $request->validate([
            'cancellation_reason' => ['required', 'string', 'max:1000'],
        ]);

        if (!in_array($order->status, ['draft', 'submitted', 'revision'])) {
            return back()->withErrors(['error' => 'Hanya PO dengan status Draft, Menunggu ACC, atau Revision yang bisa dibatalkan.']);
        }

        $order->update([
            'status' => 'cancelled',
            'cancellation_reason' => $request->cancellation_reason,
        ]);

        return redirect()
            ->route('po.orders.show', $order)
            ->with('success', 'PO berhasil dibatalkan.');
    }

    /**
     * Request revision for approved PO.
     */
    public function requestRevision(Request $request, PurchaseOrder $order)
    {
        $request->validate([
            'revision_request_reason' => ['required', 'string', 'min:5'],
        ], [
            'revision_request_reason.required' => 'Alasan revisi harus diisi.',
            'revision_request_reason.min' => 'Alasan revisi minimal 5 karakter.',
        ]);

        if (!in_array($order->status, ['approved', 'in_production'])) {
            return back()->withErrors(['error' => 'Hanya PO yang sudah disetujui yang bisa diminta revisinya.']);
        }

        $order->update([
            'status' => 'revision_requested',
            'revision_request_reason' => $request->revision_request_reason,
            'revision_requested_at' => now(),
        ]);

        return redirect()
            ->route('po.orders.show', $order)
            ->with('success', 'Permintaan revisi telah dikirim ke atasan.');
    }

    /**
     * Force Status (God Mode) for Super Admin.
     */
    public function forceStatus(Request $request, PurchaseOrder $order)
    {
        if (auth()->user()->role !== 'super_admin') {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validate([
            'status' => 'required|string|in:draft,submitted,revision,approved,in_production,completed,cancelled'
        ]);

        $oldStatus = $order->status;
        $newStatus = $validated['status'];

        if ($oldStatus === $newStatus) {
            return back()->with('success', 'Status tidak berubah.');
        }

        // Domino Effect Safe-Guard: Check for in-progress or completed SPK
        $hasActiveProduction = \App\Models\Production::whereIn('purchase_order_item_id', $order->items()->pluck('id'))
            ->whereIn('status', ['in_progress', 'completed'])
            ->exists();

        if ($hasActiveProduction && in_array($newStatus, ['draft', 'submitted', 'revision', 'cancelled'])) {
            return back()->withErrors(['error' => 'Gagal: Terdapat SPK yang sedang atau sudah diproses di Pabrik. Harap batalkan/mundurkan SPK tersebut secara manual terlebih dahulu.']);
        }

        \Illuminate\Support\Facades\DB::transaction(function () use ($order, $newStatus, $oldStatus) {
            // Handle moving backward
            if (in_array($newStatus, ['draft', 'submitted', 'revision', 'cancelled'])) {
                // Cancel pending productions instead of deleting to prevent Ghost Paper
                \App\Models\Production::whereIn('purchase_order_item_id', $order->items()->pluck('id'))
                    ->where('status', 'pending')
                    ->update(['status' => 'cancelled']);
                
                $order->documents()->update(['status' => 'draft']);
            }

            // Handle moving forward
            if (in_array($newStatus, ['approved', 'in_production', 'completed'])) {
                $order->documents()->update(['status' => 'locked']);
                $order->revision_note = null;
                $order->revision_request_reason = null;
                $order->revision_requested_at = null;

                if ($newStatus === 'approved') {
                    $order->approved_at = $order->approved_at ?? now();
                    $order->approved_by = $order->approved_by ?? auth()->id();

                    // Safely generate production entries for items that don't have active SPK
                    foreach ($order->items as $item) {
                        $existingActive = \App\Models\Production::where('purchase_order_item_id', $item->id)
                            ->whereIn('status', ['pending', 'in_progress', 'completed'])
                            ->exists();
                            
                        if (!$existingActive) {
                            $spkDoc = $order->documents()->where('type', 'spk')->first();
                            $spkNumber = $spkDoc ? $spkDoc->document_number : $order->po_number;
                            $productName = strtolower($item->product->name);
                            $routeType = (str_contains($productName, 'drawcord') || str_contains($productName, 'tip')) ? 'Tipped Route' : 'Standard Route';
                            
                            $production = \App\Models\Production::create([
                                'purchase_order_item_id' => $item->id,
                                'spk_number' => $spkNumber,
                                'target_qty' => $item->qty,
                                'target_qty_kg' => $item->qty_kg,
                                'route_type' => $routeType,
                                'status' => 'pending',
                            ]);
                            $production->generateRouteSteps();
                        }
                    }
                }
            }

            $order->update(['status' => $newStatus]);

            \App\Models\ActivityLog::log(
                'force_status_update_po',
                "Super Admin merubah paksa status PO #{$order->po_number} dari '{$oldStatus}' menjadi '{$newStatus}'",
                'PurchaseOrder',
                $order->id,
                ['status' => $oldStatus],
                ['status' => $newStatus]
            );
        });

        return back()->with('success', 'Status PO Utama berhasil diubah paksa (God Mode).');
    }

    public function updateDocumentContent(\App\Models\Document $document, Request $request)
    {
        $validated = $request->validate([
            'content' => 'required|array',
        ]);
        
        $document->update([
            'content' => array_merge($document->content ?? [], $validated['content'])
        ]);
        
        return back()->with('success', 'Dokumen berhasil diperbarui.');
    }
}
