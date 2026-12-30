<?php

namespace App\Http\Controllers\PurchaseOrder;

use App\Http\Controllers\Controller;
use App\Models\OutgoingOrder;
use App\Models\OutgoingOrderItem;
use App\Models\Material;
use App\Models\Supplier;
use Illuminate\Http\Request;
use App\Models\MaterialReceipt;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Throwable;

class OutgoingOrderController extends Controller
{
    public function index(Request $request)
    {
        $query = OutgoingOrder::with(['supplier', 'items.material', 'creator'])
            ->latest();

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhereHas('supplier', function($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->input('payment_status'));
        }

        if ($request->filled('start_date')) {
            $query->whereDate('order_date', '>=', $request->input('start_date'));
        }
        
        if ($request->filled('end_date')) {
            $query->whereDate('order_date', '<=', $request->input('end_date'));
        }

        $orders = $query->paginate(10)->withQueryString();

        // Calculate total amount dynamically for display
        $orders->getCollection()->transform(function($order) {
            $total = $order->items->sum('total_price');
            if ($order->has_ppn) {
                $total = $total * 1.11;
            }
            $order->total_amount = $total;
            return $order;
        });

        return Inertia::render('PurchaseOrders/OutgoingOrders/Index', [
            'orders' => $orders,
            'filters' => [
                'search' => $request->input('search'),
                'payment_status' => $request->input('payment_status'),
                'start_date' => $request->input('start_date'),
                'end_date' => $request->input('end_date'),
            ]
        ]);
    }

    public function create()
    {
        $defaultOrderNumber = OutgoingOrder::generateOrderNumber();
        $suppliers = Supplier::where('type', 'supplier')->orderBy('name')->get();
        $materialSuggestions = Material::where('is_active', true)->orderBy('name')->pluck('name');
        $materials = Material::where('is_active', true)->orderBy('name')->get();

        return Inertia::render('PurchaseOrders/OutgoingOrders/Create', [
            'defaultOrderNumber' => $defaultOrderNumber,
            'suppliers' => $suppliers,
            'materialSuggestions' => $materialSuggestions,
            'materials' => $materials,
        ]);
    }

    private function determineCategory(string $name): string
    {
        $nameLower = strtolower($name);
        foreach (['benang', 'spandex', 'latex', 'cotton', 'yarn'] as $kw) {
            if (str_contains($nameLower, $kw)) {
                return 'benang';
            }
        }
        return 'alat_kirim';
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'order_date' => ['required', 'date'],
            'term_of_payment' => ['nullable', 'string', 'max:255'],
            'currency' => ['required', 'string', 'in:IDR,USD'],
            'has_ppn' => ['boolean'],
            'note' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.material_name' => ['required', 'string', 'max:255'],
            'items.*.style' => ['nullable', 'string', 'max:255'],
            'items.*.type_variant' => ['nullable', 'string', 'max:255'],
            'items.*.color_variant' => ['nullable', 'string', 'max:255'],
            'items.*.size' => ['nullable', 'string', 'max:255'],
            'items.*.size_unit' => ['nullable', 'string', 'max:255'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.price_per_unit' => ['required', 'numeric', 'min:0'],
            'items.*.unit' => ['required', 'string', 'max:50'],
        ]);

        try {
            DB::transaction(function() use ($validated, $request) {
                $orderNumber = OutgoingOrder::generateOrderNumber();

                $order = OutgoingOrder::create([
                    'order_number' => $orderNumber,
                    'supplier_id' => $validated['supplier_id'],
                    'order_date' => $validated['order_date'],
                    'term_of_payment' => $validated['term_of_payment'],
                    'currency' => $validated['currency'] ?? 'IDR',
                    'has_ppn' => $validated['has_ppn'] ?? false,
                    'note' => $validated['note'],
                    'created_by' => $request->user()->id ?? auth()->id() ?? 1,
                    'status' => 'draft',
                    'payment_status' => 'unpaid',
                ]);

                foreach ($validated['items'] as $item) {
                    $materialName = trim($item['material_name']);
                    $material = Material::where('name', $materialName)->first();
                    if (!$material) {
                        $material = Material::create([
                            'name' => $materialName,
                            'category' => $this->determineCategory($materialName),
                            'is_active' => true,
                        ]);
                    }

                    OutgoingOrderItem::create([
                        'outgoing_order_id' => $order->id,
                        'material_id' => $material->id,
                        'style' => $item['style'] ?? null,
                        'type_variant' => $item['type_variant'] ?? null,
                        'color_variant' => $item['color_variant'] ?? null,
                        'size' => $item['size'] ?? null,
                        'size_unit' => $item['size_unit'] ?? null,
                        'qty' => $item['qty'],
                        'price_per_unit' => $item['price_per_unit'],
                        'total_price' => $item['qty'] * $item['price_per_unit'],
                        'unit' => $item['unit'],
                    ]);
                }
            });

            return redirect()
                ->route('po.outgoing-orders.index')
                ->with('success', 'PO Keluar berhasil dibuat.');
        } catch (Throwable $error) {
            return back()
                ->withErrors(['message' => $error->getMessage()])
                ->withInput();
        }
    }

    public function show(OutgoingOrder $outgoingOrder)
    {
        $outgoingOrder->load(['supplier', 'items.material', 'creator', 'receipts.material']);
        
        $total = $outgoingOrder->items->sum('total_price');
        $tax = $outgoingOrder->has_ppn ? $total * 0.11 : 0.0;
        $grandTotal = $total + $tax;

        $outgoingOrder->total_amount = $total;
        $outgoingOrder->tax_amount = $tax;
        $outgoingOrder->grand_total = $grandTotal;

        return Inertia::render('PurchaseOrders/OutgoingOrders/Show', [
            'order' => $outgoingOrder,
        ]);
    }

    public function approve(OutgoingOrder $outgoingOrder)
    {
        if (!in_array(auth()->user()->role, ['super_admin', 'admin_po', 'atasan'])) {
            abort(403, 'Anda tidak memiliki akses untuk menyetujui PO.');
        }

        if ($outgoingOrder->status !== 'draft') {
            return back()->withErrors(['message' => 'Hanya PO berstatus Draft yang bisa disetujui.']);
        }

        $outgoingOrder->update(['status' => 'approved']);

        return back()->with('success', 'PO Keluar berhasil disetujui dan siap diterima gudang.');
    }

    public function edit(OutgoingOrder $outgoingOrder)
    {
        $outgoingOrder->load(['items.material']);
        
        // Populate material_name dynamically for frontend state binding
        $outgoingOrder->items->transform(function($item) {
            $item->material_name = $item->material ? $item->material->name : '';
            return $item;
        });

        $suppliers = Supplier::where('type', 'supplier')->orderBy('name')->get();
        $materialSuggestions = Material::where('is_active', true)->orderBy('name')->pluck('name');
        $materials = Material::where('is_active', true)->orderBy('name')->get();

        return Inertia::render('PurchaseOrders/OutgoingOrders/Edit', [
            'order' => $outgoingOrder,
            'suppliers' => $suppliers,
            'materialSuggestions' => $materialSuggestions,
            'materials' => $materials,
        ]);
    }

    public function update(Request $request, OutgoingOrder $outgoingOrder)
    {
        $validated = $request->validate([
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'order_date' => ['required', 'date'],
            'term_of_payment' => ['nullable', 'string', 'max:255'],
            'currency' => ['required', 'string', 'in:IDR,USD'],
            'has_ppn' => ['boolean'],
            'note' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.material_name' => ['required', 'string', 'max:255'],
            'items.*.style' => ['nullable', 'string', 'max:255'],
            'items.*.type_variant' => ['nullable', 'string', 'max:255'],
            'items.*.color_variant' => ['nullable', 'string', 'max:255'],
            'items.*.size' => ['nullable', 'string', 'max:255'],
            'items.*.size_unit' => ['nullable', 'string', 'max:255'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.price_per_unit' => ['required', 'numeric', 'min:0'],
            'items.*.unit' => ['required', 'string', 'max:50'],
        ]);

        try {
            DB::transaction(function() use ($validated, $outgoingOrder) {
                $outgoingOrder->update([
                    'supplier_id' => $validated['supplier_id'],
                    'order_date' => $validated['order_date'],
                    'term_of_payment' => $validated['term_of_payment'],
                    'currency' => $validated['currency'] ?? 'IDR',
                    'has_ppn' => $validated['has_ppn'] ?? false,
                    'note' => $validated['note'],
                ]);

                // Delete existing items and recreate
                $outgoingOrder->items()->delete();

                foreach ($validated['items'] as $item) {
                    $materialName = trim($item['material_name']);
                    $material = Material::where('name', $materialName)->first();
                    if (!$material) {
                        $material = Material::create([
                            'name' => $materialName,
                            'category' => $this->determineCategory($materialName),
                            'is_active' => true,
                        ]);
                    }

                    OutgoingOrderItem::create([
                        'outgoing_order_id' => $outgoingOrder->id,
                        'material_id' => $material->id,
                        'style' => $item['style'] ?? null,
                        'type_variant' => $item['type_variant'] ?? null,
                        'color_variant' => $item['color_variant'] ?? null,
                        'size' => $item['size'] ?? null,
                        'size_unit' => $item['size_unit'] ?? null,
                        'qty' => $item['qty'],
                        'price_per_unit' => $item['price_per_unit'],
                        'total_price' => $item['qty'] * $item['price_per_unit'],
                        'unit' => $item['unit'],
                    ]);
                }
            });

            return redirect()
                ->route('po.outgoing-orders.index')
                ->with('success', 'PO Keluar berhasil diperbarui.');
        } catch (Throwable $error) {
            return back()
                ->withErrors(['message' => $error->getMessage()])
                ->withInput();
        }
    }

    public function destroy(OutgoingOrder $outgoingOrder)
    {
        try {
            $outgoingOrder->delete();
            return redirect()
                ->route('po.outgoing-orders.index')
                ->with('success', 'PO Keluar berhasil dihapus.');
        } catch (Throwable $error) {
            return back()->withErrors(['message' => $error->getMessage()]);
        }
    }

    public function pay(Request $request, OutgoingOrder $outgoingOrder)
    {
        if (!in_array($request->user()->role, ['super_admin', 'finance', 'atasan', 'admin_po'])) {
            abort(403, 'Unauthorized action.');
        }

        if ($outgoingOrder->payment_status === 'paid') {
            return back()->withErrors(['message' => 'PO Keluar ini sudah dilunasi.']);
        }

        $totalAmount = $outgoingOrder->items->sum('total_price');
        if ($outgoingOrder->has_ppn) {
            $totalAmount = $totalAmount * 1.11;
        }

        DB::transaction(function() use ($outgoingOrder, $totalAmount, $request) {
            $outgoingOrder->update([
                'payment_status' => 'paid',
                'paid_at' => now(),
            ]);

            // Create Kas Out transaction
            \App\Models\FinanceTransaction::create([
                'transaction_number' => \App\Models\FinanceTransaction::generateTransactionNumber(),
                'type' => 'out',
                'amount' => $totalAmount,
                'transaction_date' => now(),
                'category' => 'operational',
                'reference_type' => OutgoingOrder::class,
                'reference_id' => $outgoingOrder->id,
                'description' => "Pembayaran PO Keluar: {$outgoingOrder->order_number} Supplier: {$outgoingOrder->supplier->name}",
                'created_by' => $request->user()->id ?? auth()->id() ?? 1,
            ]);
        });

        return back()->with('success', "PO Keluar {$outgoingOrder->order_number} berhasil ditandai LUNAS.");
    }

    public function unpay(Request $request, OutgoingOrder $outgoingOrder)
    {
        if ($request->user()->role !== 'super_admin') {
            abort(403, 'Unauthorized action. Only super_admin can unpay.');
        }

        if ($outgoingOrder->payment_status !== 'paid') {
            return back()->withErrors(['message' => 'PO Keluar ini belum dilunasi.']);
        }

        DB::transaction(function() use ($outgoingOrder) {
            $outgoingOrder->update([
                'payment_status' => 'unpaid',
                'paid_at' => null,
            ]);

            // Remove the associated FinanceTransaction
            \App\Models\FinanceTransaction::where('reference_type', OutgoingOrder::class)
                ->where('reference_id', $outgoingOrder->id)
                ->delete();
        });

        return back()->with('success', "Status LUNAS untuk PO Keluar {$outgoingOrder->order_number} berhasil dibatalkan.");
    }

    public function getDetails($orderNumber)
    {
        $order = OutgoingOrder::with(['items.material'])
            ->where('order_number', $orderNumber)
            ->first();

        if (!$order) {
            return response()->json(['message' => 'PO Keluar tidak ditemukan.'], 404);
        }

        return response()->json($order);
    }

    public function createReturn(MaterialReceipt $receipt)
    {
        $receipt->load(['material']);
        
        $originalPo = OutgoingOrder::where('order_number', $receipt->receipt_number)->firstOrFail();
        
        $outgoingService = app(\App\Services\OutgoingOrderService::class);
        $returnPoNumber = $outgoingService->generateReturnNumber($originalPo->order_number);

        return Inertia::render('PurchaseOrders/OutgoingOrders/CreateReturn', [
            'receipt' => $receipt,
            'originalPo' => $originalPo,
            'returnPoNumber' => $returnPoNumber,
        ]);
    }

    public function storeReturn(Request $request, MaterialReceipt $receipt)
    {
        $request->validate([
            'qty_returned' => ['required', 'numeric', 'min:0.01'],
            'note' => ['nullable', 'string'],
        ]);

        $originalPo = OutgoingOrder::with('items')->where('order_number', $receipt->receipt_number)->firstOrFail();
        $originalPoItem = $originalPo->items->where('material_id', $receipt->material_id)->first();
        
        $qtyReturned = (float) $request->input('qty_returned');
        $maxReturn = (float) $receipt->qty - (float) $receipt->qty_rejected;

        if ($qtyReturned > $maxReturn) {
            return back()->withErrors(['qty_returned' => "Qty retur melebihi batas maksimal ($maxReturn)."]);
        }

        try {
            DB::transaction(function () use ($receipt, $originalPo, $originalPoItem, $qtyReturned, $request) {
                // Update material receipt qty_rejected
                $receipt->qty_rejected = (float) $receipt->qty_rejected + $qtyReturned;
                $receipt->save();

                // Generate new PO Keluar as sub-order
                $outgoingService = app(\App\Services\OutgoingOrderService::class);
                $returnPoNumber = $outgoingService->generateReturnNumber($originalPo->order_number);

                $subOrder = OutgoingOrder::create([
                    'parent_id' => $originalPo->id,
                    'reject_receipt_item_id' => $receipt->id, // Note: storing MaterialReceipt ID here
                    'order_number' => $returnPoNumber,
                    'supplier_id' => $originalPo->supplier_id,
                    'order_date' => now()->format('Y-m-d'),
                    'term_of_payment' => $originalPo->term_of_payment,
                    'currency' => $originalPo->currency,
                    'has_ppn' => $originalPo->has_ppn,
                    'status' => 'approved', // Auto approve since it's a return
                    'payment_status' => 'unpaid',
                    'note' => $request->input('note'),
                    'created_by' => auth()->id(),
                ]);

                // Create the item
                OutgoingOrderItem::create([
                    'outgoing_order_id' => $subOrder->id,
                    'material_id' => $receipt->material_id,
                    'type_variant' => $originalPoItem ? $originalPoItem->type_variant : '-',
                    'color_variant' => $receipt->color,
                    'size' => $originalPoItem ? $originalPoItem->size : null,
                    'size_unit' => $originalPoItem ? $originalPoItem->size_unit : null,
                    'qty' => $qtyReturned,
                    'price_per_unit' => $originalPoItem ? $originalPoItem->price_per_unit : 0,
                    'total_price' => $originalPoItem ? ($originalPoItem->price_per_unit * $qtyReturned) : 0,
                    'unit' => $receipt->unit,
                ]);

                // Reduce stock since it's returned
                $stockService = app(\App\Services\StockService::class);
                $stockService->reduceStock(
                    materialId: (int) $receipt->material_id,
                    color: $receipt->color,
                    qty: $qtyReturned,
                    unit: $receipt->unit,
                    movementType: 'adjustment',
                    referenceType: OutgoingOrder::class,
                    referenceId: $subOrder->id,
                    description: "Retur barang (Sub-PO: {$returnPoNumber}) dari penerimaan {$receipt->receipt_number}",
                    userId: auth()->id(),
                    style: $receipt->style
                );

                // Recalculate original PO fulfillment status
                $outgoingService->recalculateReceivedQty($originalPo);
                $outgoingService->syncFulfillmentStatus($originalPo);
            });

            return redirect()->route('po.outgoing-orders.show', $originalPo->id)
                ->with('success', 'Retur PO Keluar berhasil dibuat.');
        } catch (\Exception $e) {
            return back()->withErrors(['message' => 'Gagal membuat retur: ' . $e->getMessage()]);
        }
    }
}
