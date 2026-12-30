<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Material;
use App\Models\MaterialReceipt;
use App\Models\Supplier;
use App\Services\StockService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class MaterialReceiptController extends Controller
{
    public function index()
    {
        return Inertia::render('Warehouse/MaterialReceipts/Index', [
            'receipts' => MaterialReceipt::with(['supplier', 'material', 'creator'])
                ->latest()
                ->paginate(20),
        ]);
    }

    public function outgoingOrdersIndex(Request $request)
    {
        $query = \App\Models\OutgoingOrder::with(['supplier', 'items.material', 'creator'])
            ->whereIn('status', ['approved', 'partial', 'completed'])
            ->latest();

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhereHas('supplier', function($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('items.material', function($mq) use ($search) {
                      $mq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('status', $request->input('status'));
        }

        $orders = $query->paginate(15)->withQueryString();

        $orders->getCollection()->transform(function($order) {
            $totalOrdered = 0;
            $totalReceived = 0;

            foreach ($order->items as $item) {
                $ordered = (float) $item->qty;
                $received = (float) ($item->received_qty ?? 0);
                $remaining = max(0, $ordered - $received);

                $item->ordered_qty = $ordered;
                $item->net_received_qty = $received;
                $item->remaining_qty = $remaining;

                $totalOrdered += $ordered;
                $totalReceived += $received;
            }

            $order->total_ordered_qty = round($totalOrdered, 2);
            $order->total_received_qty = round($totalReceived, 2);
            $order->total_remaining_qty = round(max(0, $totalOrdered - $totalReceived), 2);
            $order->progress_pct = $totalOrdered > 0 ? min(100, round(($totalReceived / $totalOrdered) * 100, 1)) : 0;

            return $order;
        });

        $summary = [
            'total_active' => \App\Models\OutgoingOrder::whereIn('status', ['approved', 'partial'])->count(),
            'approved_count' => \App\Models\OutgoingOrder::where('status', 'approved')->count(),
            'partial_count' => \App\Models\OutgoingOrder::where('status', 'partial')->count(),
            'completed_count' => \App\Models\OutgoingOrder::where('status', 'completed')->count(),
        ];

        return Inertia::render('Warehouse/OutgoingOrders/Index', [
            'orders' => $orders,
            'summary' => $summary,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function create()
    {
        // Fetch unique colors already entered in stocks to use as autocomplete suggestions
        $uniqueColors = \App\Models\MaterialStock::uniqueColors();
        $uniqueStyles = \App\Models\MaterialStock::uniqueStyles();

        // Fetch active POs for scenario B
        $activePos = \App\Models\PurchaseOrder::whereIn('status', ['approved', 'in_production'])
            ->orderBy('po_number')
            ->pluck('po_number');

        $activeOutgoingPos = \App\Models\OutgoingOrder::whereIn('status', ['approved', 'partial'])
            ->orderBy('order_number')
            ->pluck('order_number');

        return Inertia::render('Warehouse/MaterialReceipts/Create', [
            'materials' => Material::where('is_active', true)->orderBy('name')->get(),
            'uniqueColors' => $uniqueColors,
            'uniqueStyles' => $uniqueStyles,
            'suppliers' => Supplier::orderBy('name')->get(),
            'defaultNumber' => '',
            'activePos' => $activePos,
            'activeOutgoingPos' => $activeOutgoingPos,
        ]);
    }

    public function createPoKeluar()
    {
        $activeOutgoingPos = \App\Models\OutgoingOrder::whereIn('status', ['approved', 'partial'])
            ->orderBy('order_number')
            ->pluck('order_number');

        return Inertia::render('Warehouse/MaterialReceipts/CreatePoKeluar', [
            'activeOutgoingPos' => $activeOutgoingPos,
            'materials' => Material::where('is_active', true)->orderBy('name')->get(),
            'suppliers' => Supplier::orderBy('name')->get(),
        ]);
    }

    public function store(Request $request, StockService $stockService)
    {
        $validated = $request->validate([
            'receipt_number' => [
                'nullable', 
                'string', 
                'max:255',
                function ($attribute, $value, $fail) use ($request) {
                    if (!$value && in_array($request->input('received_type'), ['stock_celup', 'po_keluar'])) {
                        $fail('Nomor PO wajib diisi.');
                    }
                    if ($value && $request->input('received_type') === 'stock_celup') {
                        $exists = \App\Models\PurchaseOrder::where('po_number', $value)
                            ->whereIn('status', ['approved', 'in_production'])
                            ->exists();
                        if (!$exists) {
                            $fail('Nomor PO tidak valid atau belum disetujui.');
                        }
                    } else if ($value && $request->input('received_type') === 'po_keluar') {
                        $exists = \App\Models\OutgoingOrder::where('order_number', $value)
                            ->whereIn('status', ['approved', 'partial'])
                            ->exists();
                        if (!$exists) {
                            $fail('Nomor PO Keluar tidak valid atau belum disetujui (atau sudah selesai).');
                        }
                    }
                }
            ],
            'surat_jalan' => ['required', 'string', 'max:255'],
            'received_type' => ['required', 'string', 'in:raw_white,raw_black,stock_celup,po_keluar,logistik'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'receipt_date' => [
                'required',
                'date',
                'before_or_equal:today',
                function ($attribute, $value, $fail) use ($request) {
                    if ($request->input('received_type') === 'stock_celup') {
                        $po = \App\Models\PurchaseOrder::where('po_number', $request->input('receipt_number'))->first();
                        if ($po && $value < \Carbon\Carbon::parse($po->order_date)->format('Y-m-d')) {
                            $fail('Tanggal masuk tidak boleh lebih awal dari tanggal order PO (' . \Carbon\Carbon::parse($po->order_date)->format('d/m/Y') . ').');
                        }
                    } else if ($request->input('received_type') === 'po_keluar') {
                        $po = \App\Models\OutgoingOrder::where('order_number', $request->input('receipt_number'))->first();
                        if ($po && $value < \Carbon\Carbon::parse($po->order_date)->format('Y-m-d')) {
                            $fail('Tanggal masuk tidak boleh lebih awal dari tanggal order PO Keluar (' . \Carbon\Carbon::parse($po->order_date)->format('d/m/Y') . ').');
                        }
                    }
                }
            ],
            'note' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.material_id' => ['required', 'exists:materials,id'],
            'items.*.color' => ['required', 'string', 'max:255'],
            'items.*.style' => ['nullable', 'string', 'max:255'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.unit' => ['required', 'string', 'max:20'],
        ], [
            'receipt_date.before_or_equal' => 'Tanggal masuk tidak boleh melebihi hari ini.'
        ]);

        // Enforce RAW WHITE/RAW BLACK color and default style on backend for raw material receipts
        if ($validated['received_type'] === 'raw_white' || $validated['received_type'] === 'raw_black') {
            foreach ($validated['items'] as $index => $item) {
                $itemColor = strtoupper($item['color'] ?? '');
                if ($itemColor === 'RAW BLACK') {
                    $validated['items'][$index]['color'] = 'RAW BLACK';
                } else {
                    $validated['items'][$index]['color'] = 'RAW WHITE';
                }
                $validated['items'][$index]['style'] = '-';
            }
        }

        // Generate PFT-MANUAL if receipt_number is empty
        $currentReceiptNumber = $validated['receipt_number'];
        if (!$currentReceiptNumber) {
            $latestManual = \App\Models\MaterialReceipt::where('receipt_number', 'like', 'PFT-MANUAL-%')->orderBy('id', 'desc')->first();
            if ($latestManual) {
                $lastNum = (int) substr($latestManual->receipt_number, 11);
                $newNum = str_pad($lastNum + 1, 3, '0', STR_PAD_LEFT);
            } else {
                $newNum = '001';
            }
            $currentReceiptNumber = 'PFT-MANUAL-' . $newNum;
        }

        DB::transaction(function () use ($validated, $stockService, $currentReceiptNumber) {
            $isPoKeluar = false;
            foreach ($validated['items'] as $index => $item) {

                $itemReceivedType = $validated['received_type'];
                if ($itemReceivedType === 'raw_white' || $itemReceivedType === 'raw_black') {
                    $itemReceivedType = (strtoupper($item['color']) === 'RAW BLACK') ? 'raw_black' : 'raw_white';
                } else if ($itemReceivedType === 'po_keluar') {
                    $isPoKeluar = true;
                    // Determine material category
                    $material = \App\Models\Material::find($item['material_id']);
                    $isLogistic = $material && $material->category === 'alat_kirim' && !str_contains(strtolower($material->name), 'tip end');

                    if ($isLogistic) {
                        $itemReceivedType = 'logistik';
                    } else if (strtoupper($item['color']) === 'RAW BLACK') {
                        $itemReceivedType = 'raw_black';
                    } else {
                        $itemReceivedType = 'raw_white';
                    }

                    // Check limits
                    $po = \App\Models\OutgoingOrder::with('items')->where('order_number', $currentReceiptNumber)->first();
                    if ($po) {
                        $poItem = $po->items->where('material_id', $item['material_id'])->first();
                        if ($poItem) {
                            $qtyReceived = (float) $item['qty'];
                            $ordered = (float) $poItem->qty;
                            $previouslyReceived = (float) $poItem->received_qty;
                            $remaining = max(0, $ordered - $previouslyReceived);

                            if (round($qtyReceived, 2) > round($remaining, 2)) {
                                throw new \RuntimeException("Total terima ($qtyReceived) melebihi sisa PO ($remaining) untuk material {$material->name}");
                            }
                        }
                    }
                }

                $receipt = MaterialReceipt::create([
                    'receipt_number' => $currentReceiptNumber,
                    'surat_jalan' => $validated['surat_jalan'] ?? null,
                    'received_type' => $itemReceivedType,
                    'supplier_id' => $validated['supplier_id'],
                    'material_id' => $item['material_id'],
                    'color' => $item['color'],
                    'style' => $item['style'] ?? '-',
                    'qty' => $item['qty'],
                    'unit' => $item['unit'] ?? 'kg',
                    'receipt_date' => $validated['receipt_date'],
                    'note' => $validated['note'],
                    'created_by' => auth()->id(),
                ]);

                $stockService->addStock(
                    materialId: (int) $receipt->material_id,
                    color: $receipt->color,
                    qty: (float) $receipt->qty,
                    unit: $receipt->unit,
                    movementType: 'receipt',
                    referenceType: MaterialReceipt::class,
                    referenceId: $receipt->id,
                    description: 'Bahan masuk: ' . $receipt->receipt_number,
                    userId: auth()->id(),
                    style: $receipt->style
                );
            }

            if ($isPoKeluar) {
                $po = \App\Models\OutgoingOrder::where('order_number', $currentReceiptNumber)->first();
                if ($po) {
                    $outgoingService = app(\App\Services\OutgoingOrderService::class);
                    $outgoingService->recalculateReceivedQty($po);
                    $outgoingService->syncFulfillmentStatus($po);
                }
            }
        });

        return redirect()
            ->route('warehouse.material-receipts.index')
            ->with('success', 'Bahan masuk berhasil disimpan dan stok otomatis bertambah.');
    }

    public function edit(MaterialReceipt $materialReceipt)
    {
        // Fetch unique colors already entered in stocks to use as autocomplete suggestions
        $uniqueColors = \App\Models\MaterialStock::uniqueColors();
        $uniqueStyles = \App\Models\MaterialStock::uniqueStyles();

        return Inertia::render('Warehouse/MaterialReceipts/Edit', [
            'receipt' => $materialReceipt->load(['material', 'supplier']),
            'materials' => Material::where('is_active', true)->orderBy('name')->get(),
            'uniqueColors' => $uniqueColors,
            'uniqueStyles' => $uniqueStyles,
            'suppliers' => Supplier::orderBy('name')->get(),
        ]);
    }

    public function update(Request $request, MaterialReceipt $materialReceipt, StockService $stockService)
    {
        $validated = $request->validate([
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'material_id' => ['required', 'exists:materials,id'],
            'color' => ['required', 'string', 'max:255'],
            'style' => ['nullable', 'string', 'max:255'],
            'qty' => ['required', 'numeric', 'min:0.01'],
            'unit' => ['required', 'string', 'max:20'],
            'receipt_date' => [
                'required',
                'date',
                'before_or_equal:today',
                function ($attribute, $value, $fail) use ($materialReceipt) {
                    if ($materialReceipt->received_type === 'stock_celup') {
                        $po = \App\Models\PurchaseOrder::where('po_number', $materialReceipt->receipt_number)->first();
                        if ($po && $value < \Carbon\Carbon::parse($po->order_date)->format('Y-m-d')) {
                            $fail('Tanggal masuk tidak boleh lebih awal dari tanggal order PO (' . \Carbon\Carbon::parse($po->order_date)->format('d/m/Y') . ').');
                        }
                    }
                }
            ],
            'note' => ['nullable', 'string'],
            'surat_jalan' => ['required', 'string', 'max:255'],
        ], [
            'receipt_date.before_or_equal' => 'Tanggal masuk tidak boleh melebihi hari ini.'
        ]);

        if ($materialReceipt->received_type === 'raw_white') {
            $validated['color'] = 'RAW WHITE';
            $validated['style'] = '-';
        } elseif ($materialReceipt->received_type === 'raw_black') {
            $validated['color'] = 'RAW BLACK';
            $validated['style'] = '-';
        }

        try {
            DB::transaction(function () use ($validated, $materialReceipt, $stockService) {
                $oldMaterialId = (int) $materialReceipt->material_id;
                $oldColor = $materialReceipt->color;
                $oldStyle = $materialReceipt->style;
                $oldQty = (float) $materialReceipt->qty;

                $newMaterialId = (int) $validated['material_id'];
                $newColor = $validated['color'];
                $newStyle = $validated['style'] ?? '-';
                $newQty = (float) $validated['qty'];

                if ($materialReceipt->received_type === 'po_keluar') {
                    $po = \App\Models\OutgoingOrder::with('items')->where('order_number', $materialReceipt->receipt_number)->first();
                    if ($po) {
                        $poItem = $po->items->where('material_id', $newMaterialId)->first();
                        if ($poItem) {
                            $ordered = (float) $poItem->qty;
                            $previouslyReceived = (float) $poItem->received_qty;
                            $remaining = max(0, $ordered - ($previouslyReceived - $oldQty));
                            if (round($newQty, 2) > round($remaining, 2)) {
                                throw new \RuntimeException("Total terima ($newQty) melebihi sisa PO ($remaining)");
                            }
                        }
                    }
                }

                if ($oldMaterialId === $newMaterialId && $oldColor === $newColor && $oldStyle === $newStyle) {
                    // Jika hanya mengubah qty (atau info lain selain bahan & warna)
                    $diff = $newQty - $oldQty;
                    
                    if ($diff > 0) {
                        $stockService->addStock(
                            materialId: $newMaterialId,
                            color: $newColor,
                            qty: $diff,
                            unit: $validated['unit'],
                            movementType: 'adjustment',
                            referenceType: MaterialReceipt::class,
                            referenceId: $materialReceipt->id,
                            description: 'Penambahan qty masuk (Edit): ' . $materialReceipt->receipt_number,
                            userId: auth()->id(),
                            style: $newStyle
                        );
                    } elseif ($diff < 0) {
                        $stockService->reduceStock(
                            materialId: $newMaterialId,
                            color: $newColor,
                            qty: abs($diff),
                            unit: $validated['unit'],
                            movementType: 'adjustment',
                            referenceType: MaterialReceipt::class,
                            referenceId: $materialReceipt->id,
                            description: 'Pengurangan qty masuk (Edit): ' . $materialReceipt->receipt_number,
                            userId: auth()->id(),
                            style: $newStyle
                        );
                    }
                } else {
                    // Jika bahan/warna diubah total, kembalikan yang lama, tambah yang baru
                    $stockService->reduceStock(
                        materialId: $oldMaterialId,
                        color: $oldColor,
                        qty: $oldQty,
                        unit: $materialReceipt->unit,
                        movementType: 'adjustment',
                        referenceType: MaterialReceipt::class,
                        referenceId: $materialReceipt->id,
                        description: 'Revert bahan masuk (Edit): ' . $materialReceipt->receipt_number,
                        userId: auth()->id(),
                        style: $oldStyle
                    );

                    $stockService->addStock(
                        materialId: $newMaterialId,
                        color: $newColor,
                        qty: $newQty,
                        unit: $validated['unit'],
                        movementType: 'adjustment',
                        referenceType: MaterialReceipt::class,
                        referenceId: $materialReceipt->id,
                        description: 'Bahan masuk baru (Edit): ' . $materialReceipt->receipt_number,
                        userId: auth()->id(),
                        style: $newStyle
                    );
                }

                // Update receipt data
                $materialReceipt->update(array_merge($validated, ['style' => $newStyle]));

                if ($materialReceipt->received_type === 'po_keluar') {
                    $po = \App\Models\OutgoingOrder::where('order_number', $materialReceipt->receipt_number)->first();
                    if ($po) {
                        $outgoingService = app(\App\Services\OutgoingOrderService::class);
                        $outgoingService->recalculateReceivedQty($po);
                        $outgoingService->syncFulfillmentStatus($po);
                    }
                }
            });

            return redirect()
                ->route('warehouse.material-receipts.index')
                ->with('success', 'Data bahan masuk berhasil diperbarui dan stok telah disesuaikan.');
        } catch (\Exception $e) {
            return back()->withErrors(['qty' => 'Gagal mengedit: ' . $e->getMessage()]);
        }
    }

    public function destroy(MaterialReceipt $materialReceipt, StockService $stockService)
    {
        try {
            DB::transaction(function () use ($materialReceipt, $stockService) {
                // Revert stock (reduce)
                $stockService->reduceStock(
                    materialId: (int) $materialReceipt->material_id,
                    color: $materialReceipt->color,
                    qty: (float) $materialReceipt->qty,
                    unit: $materialReceipt->unit,
                    movementType: 'adjustment',
                    referenceType: MaterialReceipt::class,
                    referenceId: $materialReceipt->id,
                    description: 'Penghapusan bahan masuk: ' . $materialReceipt->receipt_number,
                    userId: auth()->id(),
                    style: $materialReceipt->style
                );

                $receiptNumber = $materialReceipt->receipt_number;
                $isPoKeluar = $materialReceipt->received_type === 'po_keluar';

                $materialReceipt->delete();

                if ($isPoKeluar) {
                    $po = \App\Models\OutgoingOrder::where('order_number', $receiptNumber)->first();
                    if ($po) {
                        $outgoingService = app(\App\Services\OutgoingOrderService::class);
                        $outgoingService->recalculateReceivedQty($po);
                        $outgoingService->syncFulfillmentStatus($po);
                    }
                }
            });

            return redirect()
                ->route('warehouse.material-receipts.index')
                ->with('success', 'Data bahan masuk berhasil dihapus dan stok telah dikurangi.');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal menghapus data: ' . $e->getMessage()]);
        }
    }
}