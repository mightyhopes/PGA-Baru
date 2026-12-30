<?php

namespace App\Http\Controllers\Delivery;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use App\Models\DeliveryOrder;
use App\Models\DeliveryOrderItem;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Models\User;
use App\Notifications\DeliveryOrderNotification;
use Illuminate\Support\Facades\Notification;

class DeliveryOrderController extends Controller
{
    public function index(Request $request)
    {
        // Subquery untuk mendapatkan tanggal selesai packing terbaru agar PO yang baru siap kirim muncul paling atas
        $latestPackingSubquery = \App\Models\ProductionStep::select('processed_at')
            ->join('productions', 'productions.id', '=', 'production_steps.production_id')
            ->join('purchase_order_items', 'purchase_order_items.id', '=', 'productions.purchase_order_item_id')
            ->whereColumn('purchase_order_items.purchase_order_id', 'purchase_orders.id')
            ->where('production_steps.step_name', 'Packing')
            ->where('production_steps.status', 'completed')
            ->orderByDesc('production_steps.processed_at')
            ->limit(1);

        // PO yang masih bisa dikirim (belum semua packed qty terkirim)
        $orders = PurchaseOrder::with(['buyer', 'items.product', 'items.deliveryOrderItems', 'items.production.steps'])
            ->whereIn('delivery_status', ['pending', 'partial'])
            ->whereHas('items.production.steps', function($q) {
                $q->where('step_name', 'Packing')
                  ->where('status', 'completed');
            })
            ->orderByDesc($latestPackingSubquery)
            ->orderBy('created_at', 'desc')
            ->get();

        // Map remaining qty based on packing output
        $orders->transform(function ($po) {
            $totalPacked = 0;
            $deliveredQty = 0;
            $totalQtyKg = 0;
            $totalRemaining = 0;
            
            foreach ($po->items as $item) {
                $deliveredQty += $item->deliveryOrderItems->sum('delivered_qty');
                $totalQtyKg += $item->qty_kg ?? 0;
                
                $itemPacked = 0;
                if ($item->production) {
                    $itemPacked = $item->production->steps
                        ->where('step_name', 'Packing')
                        ->where('status', 'completed')
                        ->sum('output_qty');
                }
                $totalPacked += $itemPacked;

                $itemDelivered = $item->deliveryOrderItems->sum('delivered_qty');
                $itemDeliveredBuyer = $item->deliveryOrderItems->sum('delivered_qty_buyer');
                $remainingBuyer = $item->qty > 0 ? max(0.0, (float)$item->qty - $itemDeliveredBuyer) : 0.0;
                
                if ($item->is_delivery_completed) {
                    $itemRemaining = 0.0;
                } elseif ($item->qty > 0 && $remainingBuyer <= 0) {
                    $itemRemaining = 0.0;
                } else {
                    $availableWeight = max(0.0, (float)$itemPacked - $itemDelivered);
                    if ($item->unit && strtoupper($item->unit) !== 'KG' && $item->qty > 0) {
                        $estimatedWeight = ($remainingBuyer / (float)$item->qty) * (float)$item->qty_kg;
                        $itemRemaining = min($availableWeight, $estimatedWeight);
                    } else {
                        $itemRemaining = $availableWeight;
                    }
                }
                $totalRemaining += $itemRemaining;
            }
            
            $po->total_qty_buyer = $po->items->sum('qty'); // Yds/Pcs (buyer unit)
            $po->buyer_unit = $po->items->first()?->unit ?? '-';
            $po->total_qty_kg = $totalQtyKg; // Kg (konversi pabrik)
            $po->packed_qty = $totalPacked; // Hasil packing (Kg)
            $po->delivered_qty = $deliveredQty; // Sudah masuk SJ (Kg)
            $po->remaining_qty = $totalRemaining; // Sisa siap SJ (Kg)
            return $po;
        });

        // Filter & Paginate Surat Jalan
        $query = DeliveryOrder::with(['buyer', 'purchaseOrder.buyer', 'items.purchaseOrderItem.product', 'items.purchaseOrderItem.purchaseOrder']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('do_number', 'like', "%{$search}%")
                  ->orWhereHas('buyer', function($q) use ($search) {
                      $q->where('company', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('purchaseOrder.buyer', function($q) use ($search) {
                      $q->where('company', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('purchaseOrder', function($q) use ($search) {
                      $q->where('po_number', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('status', $request->input('status'));
        }

        $deliveryOrders = $query->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        // Calculate counts across all delivery orders
        $doCountsRaw = DB::table('delivery_orders')
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $defaultCounts = [
            'pending_approval' => 0,
            'needs_revision' => 0,
            'approved' => 0,
            'sedang_dikirim' => 0,
            'selesai' => 0,
        ];
        $doCounts = array_merge($defaultCounts, $doCountsRaw);
        $doCounts['all'] = DB::table('delivery_orders')->count();

        // Arsip PO yang sudah selesai dikirim
        $completedOrders = PurchaseOrder::with(['buyer'])
            ->where('delivery_status', 'completed')
            ->orderBy('updated_at', 'desc')
            ->limit(10)
            ->get();

        return Inertia::render('DeliveryOrders/Index', [
            'orders' => $orders,
            'deliveryOrders' => $deliveryOrders,
            'completedOrders' => $completedOrders,
            'doCounts' => $doCounts,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function buyerQueue(\App\Models\Buyer $buyer)
    {
        // Subquery untuk mendapatkan tanggal selesai packing terbaru agar PO yang baru siap kirim muncul paling atas
        $latestPackingSubquery = \App\Models\ProductionStep::select('processed_at')
            ->join('productions', 'productions.id', '=', 'production_steps.production_id')
            ->join('purchase_order_items', 'purchase_order_items.id', '=', 'productions.purchase_order_item_id')
            ->whereColumn('purchase_order_items.purchase_order_id', 'purchase_orders.id')
            ->where('production_steps.step_name', 'Packing')
            ->where('production_steps.status', 'completed')
            ->orderByDesc('production_steps.processed_at')
            ->limit(1);

        // Fetch active POs for the buyer that have completed packing steps
        $orders = PurchaseOrder::with(['buyer', 'items.product', 'items.deliveryOrderItems', 'items.production.steps'])
            ->where('buyer_id', $buyer->id)
            ->whereIn('delivery_status', ['pending', 'partial'])
            ->whereHas('items.production.steps', function($q) {
                $q->where('step_name', 'Packing')
                  ->where('status', 'completed');
            })
            ->orderByDesc($latestPackingSubquery)
            ->orderBy('created_at', 'desc')
            ->get();

        // Calculate remaining ready-to-ship quantities for each PO
        $orders->transform(function ($po) {
            $totalPacked = 0;
            $deliveredQty = 0;
            $totalQtyKg = 0;
            $totalRemaining = 0;
            
            foreach ($po->items as $item) {
                $deliveredQty += $item->deliveryOrderItems->sum('delivered_qty');
                $totalQtyKg += $item->qty_kg ?? 0;
                
                $itemPacked = 0;
                if ($item->production) {
                    $itemPacked = $item->production->steps
                        ->where('step_name', 'Packing')
                        ->where('status', 'completed')
                        ->sum('output_qty');
                }
                $totalPacked += $itemPacked;

                $itemDelivered = $item->deliveryOrderItems->sum('delivered_qty');
                $itemDeliveredBuyer = $item->deliveryOrderItems->sum('delivered_qty_buyer');
                $remainingBuyer = $item->qty > 0 ? max(0.0, (float)$item->qty - $itemDeliveredBuyer) : 0.0;
                
                if ($item->is_delivery_completed) {
                    $itemRemaining = 0.0;
                } elseif ($item->qty > 0 && $remainingBuyer <= 0) {
                    $itemRemaining = 0.0;
                } else {
                    $availableWeight = max(0.0, (float)$itemPacked - $itemDelivered);
                    if ($item->unit && strtoupper($item->unit) !== 'KG' && $item->qty > 0) {
                        $estimatedWeight = ($remainingBuyer / (float)$item->qty) * (float)$item->qty_kg;
                        $itemRemaining = min($availableWeight, $estimatedWeight);
                    } else {
                        $itemRemaining = $availableWeight;
                    }
                }
                $totalRemaining += $itemRemaining;
            }
            
            $po->total_qty_buyer = $po->items->sum('qty');
            $po->buyer_unit = $po->items->first()?->unit ?? '-';
            $po->total_qty_kg = $totalQtyKg;
            $po->packed_qty = $totalPacked;
            $po->delivered_qty = $deliveredQty;
            $po->remaining_qty = $totalRemaining;
            return $po;
        });

        // Only display POs with remaining stock to ship
        $orders = $orders->filter(function($po) {
            return $po->remaining_qty > 0;
        })->values();

        return Inertia::render('DeliveryOrders/BuyerQueueDetail', [
            'buyer' => $buyer,
            'orders' => $orders,
        ]);
    }

    public function create(PurchaseOrder $purchaseOrder)
    {
        $purchaseOrder->load(['buyer', 'items.product', 'items.deliveryOrderItems', 'deliveryOrders', 'items.production.steps']);

        $buyerId = $purchaseOrder->buyer_id;

        // Fetch all other pending/partial POs for the same buyer
        $otherPOs = PurchaseOrder::with(['buyer', 'items.product', 'items.deliveryOrderItems', 'items.production.steps'])
            ->where('buyer_id', $buyerId)
            ->where('id', '!=', $purchaseOrder->id)
            ->whereIn('delivery_status', ['pending', 'partial'])
            ->where('status', 'approved')
            ->whereHas('items.production.steps', function($q) {
                $q->where('step_name', 'Packing')
                  ->where('status', 'completed');
            })
            ->get();

        // Prepare items array containing the primary PO items first
        $items = collect();

        // 1. Add primary PO items
        foreach ($purchaseOrder->items as $item) {
            $delivered = $item->deliveryOrderItems->sum('delivered_qty');
            $deliveredBuyer = $item->deliveryOrderItems->sum('delivered_qty_buyer');
            $packedQty = 0;
            $isPackingCompleted = false;
            
            if ($item->production) {
                $packingSteps = $item->production->steps->where('step_name', 'Packing');
                $isPackingCompleted = $packingSteps->isNotEmpty() && $packingSteps->every(fn($s) => $s->status === 'completed');
                $packedQty = $packingSteps->where('status', 'completed')->sum('output_qty');
            }

            $items->push([
                'id' => $item->id,
                'purchase_order_id' => $item->purchase_order_id,
                'po_number' => $purchaseOrder->po_number,
                'product_name' => $item->product->name ?? '-',
                'description' => $item->description,
                'style' => $item->style,
                'qty' => $item->qty, // Target PO (Yds/Pcs)
                'qty_kg' => $item->qty_kg, // Konversi Kg
                'packed_qty' => $packedQty, // Hasil Pabrik (Kg)
                'unit' => $item->unit, // Satuan buyer (Yds/Pcs)
                'delivered_qty' => $delivered,
                'delivered_qty_buyer' => $deliveredBuyer,
                'remaining_qty' => ($item->is_delivery_completed || ($item->qty > 0 && $deliveredBuyer >= $item->qty)) ? 0 : (function() use ($item, $delivered, $deliveredBuyer, $packedQty) {
                    $remainingBuyer = max(0.0, (float)$item->qty - $deliveredBuyer);
                    $availableWeight = max(0.0, (float)$packedQty - $delivered);
                    if ($item->unit && strtoupper($item->unit) !== 'KG' && $item->qty > 0) {
                        $estimatedWeight = ($remainingBuyer / (float)$item->qty) * (float)$item->qty_kg;
                        return min($availableWeight, $estimatedWeight);
                    }
                    return $availableWeight;
                })(),
                'remaining_qty_buyer' => $item->is_delivery_completed ? 0 : max(0, $item->qty - $deliveredBuyer),
                'is_final' => false,
                'is_packing_completed' => $isPackingCompleted,
                'to_deliver' => 0, // for form input
                'to_deliver_buyer' => 0,
                'package_qty' => '',
            ]);
        }

        // 2. Add other PO items
        foreach ($otherPOs as $otherPo) {
            foreach ($otherPo->items as $item) {
                $delivered = $item->deliveryOrderItems->sum('delivered_qty');
                $deliveredBuyer = $item->deliveryOrderItems->sum('delivered_qty_buyer');
                $packedQty = 0;
                $isPackingCompleted = false;
                
                if ($item->production) {
                    $packingSteps = $item->production->steps->where('step_name', 'Packing');
                    $isPackingCompleted = $packingSteps->isNotEmpty() && $packingSteps->every(fn($s) => $s->status === 'completed');
                    $packedQty = $packingSteps->where('status', 'completed')->sum('output_qty');
                }

                $items->push([
                    'id' => $item->id,
                    'purchase_order_id' => $item->purchase_order_id,
                    'po_number' => $otherPo->po_number,
                    'product_name' => $item->product->name ?? '-',
                    'description' => $item->description,
                    'style' => $item->style,
                    'qty' => $item->qty,
                    'qty_kg' => $item->qty_kg,
                    'packed_qty' => $packedQty,
                    'unit' => $item->unit,
                    'delivered_qty' => $delivered,
                    'delivered_qty_buyer' => $deliveredBuyer,
                    'remaining_qty' => ($item->is_delivery_completed || ($item->qty > 0 && $deliveredBuyer >= $item->qty)) ? 0 : (function() use ($item, $delivered, $deliveredBuyer, $packedQty) {
                        $remainingBuyer = max(0.0, (float)$item->qty - $deliveredBuyer);
                        $availableWeight = max(0.0, (float)$packedQty - $delivered);
                        if ($item->unit && strtoupper($item->unit) !== 'KG' && $item->qty > 0) {
                            $estimatedWeight = ($remainingBuyer / (float)$item->qty) * (float)$item->qty_kg;
                            return min($availableWeight, $estimatedWeight);
                        }
                        return $availableWeight;
                    })(),
                    'remaining_qty_buyer' => $item->is_delivery_completed ? 0 : max(0, $item->qty - $deliveredBuyer),
                    'is_final' => false,
                    'is_packing_completed' => $isPackingCompleted,
                    'to_deliver' => 0,
                    'to_deliver_buyer' => 0,
                    'package_qty' => '',
                ]);
            }
        }

        // In consolidation mode, sort all items by PO number (smallest to largest)
        if (request()->query('consolidation') === 'true') {
            $items = $items->sortBy('po_number')->values();
        }

        return Inertia::render('DeliveryOrders/Create', [
            'order' => $purchaseOrder,
            'items' => $items,
            'previousDeliveries' => $purchaseOrder->deliveryOrders,
        ]);
    }

    public function store(Request $request, PurchaseOrder $purchaseOrder)
    {
        $validated = $request->validate([
            'delivery_date' => 'required|date',
            'driver_name' => 'nullable|string|max:255',
            'license_plate' => 'nullable|string|max:255',
            'note' => 'nullable|string',
            'items' => 'required|array',
            'items.*.id' => 'required|exists:purchase_order_items,id',
            'items.*.to_deliver' => 'nullable|numeric|min:0',
            'items.*.to_deliver_buyer' => 'nullable|numeric|min:0',
            'items.*.is_final' => 'nullable|boolean',
            'items.*.package_qty' => 'nullable|integer|min:0',
        ]);

        // Server-side validation: check to_deliver doesn't exceed remaining
        $poItemIds = collect($validated['items'])->pluck('id');
        $poItems = \App\Models\PurchaseOrderItem::with(['deliveryOrderItems', 'production.steps', 'purchaseOrder'])
            ->whereIn('id', $poItemIds)
            ->get();

        foreach ($validated['items'] as $itemData) {
            $toDeliver = (float) ($itemData['to_deliver'] ?? 0);
            $toDeliverBuyer = (float) ($itemData['to_deliver_buyer'] ?? 0);
            if ($toDeliver <= 0 && $toDeliverBuyer <= 0) continue;
            
            $poItem = $poItems->firstWhere('id', $itemData['id']);
            if (!$poItem) continue;
            
            // Validate buyer match
            if ($poItem->purchaseOrder->buyer_id !== $purchaseOrder->buyer_id) {
                return back()->withErrors([
                    "items" => "Item {$poItem->product->name} tidak milik buyer yang sama."
                ]);
            }
            
            // Validate Kg remaining
            if ($toDeliver > 0) {
                $delivered = $poItem->deliveryOrderItems->sum('delivered_qty');
                $packedQty = 0;
                if ($poItem->production) {
                    $packedQty = $poItem->production->steps
                        ->where('step_name', 'Packing')
                        ->where('status', 'completed')
                        ->sum('output_qty');
                }
                $deliveredBuyer = $poItem->deliveryOrderItems->sum('delivered_qty_buyer');
                $remaining = ($poItem->qty > 0 && $deliveredBuyer >= $poItem->qty) ? 0 : max(0, min($packedQty, $poItem->qty_kg) - $delivered);
                
                if ($toDeliver > $remaining) {
                    return back()->withErrors([
                        "items" => "Qty kirim (Kg) untuk item {$poItem->product->name} (PO: {$poItem->purchaseOrder->po_number}) melebihi sisa yang tersedia ({$remaining} Kg)."
                    ]);
                }
            }

            // Validate Buyer Unit remaining
            if ($toDeliverBuyer > 0) {
                $deliveredBuyer = $poItem->deliveryOrderItems->sum('delivered_qty_buyer');
                $remainingBuyer = max(0, $poItem->qty - $deliveredBuyer);
                
                if ($toDeliverBuyer > $remainingBuyer) {
                    return back()->withErrors([
                        "items" => "Qty kirim ({$poItem->unit}) untuk item {$poItem->product->name} (PO: {$poItem->purchaseOrder->po_number}) melebihi sisa yang tersedia ({$remainingBuyer} {$poItem->unit})."
                    ]);
                }
            }
        }

        DB::transaction(function () use ($validated, $purchaseOrder, $poItems, $request) {
            // Generate global sequential do sequence: YYMMXXX
            $doSequence = DeliveryOrder::generateDoSequence();
            $doNumber = "SJ-PGA-{$doSequence}";

            $totalPackageQty = collect($validated['items'])->sum(function($item) {
                return (int) ($item['package_qty'] ?? 0);
            });

            $invoiceNumber = DeliveryOrder::generateInvoiceNumber();

            $deliveryOrder = DeliveryOrder::create([
                'buyer_id' => $purchaseOrder->buyer_id,
                'do_sequence' => $doSequence,
                'purchase_order_id' => $purchaseOrder->id, // primary/main PO
                'do_number' => $doNumber,
                'invoice_number' => $invoiceNumber,
                'delivery_date' => $validated['delivery_date'],
                'driver_name' => $validated['driver_name'],
                'license_plate' => $validated['license_plate'],
                'package_qty' => $totalPackageQty,
                'note' => $validated['note'],
                'created_by' => $request->user()->name ?? 'System',
            ]);

            $poIds = collect();

            foreach ($validated['items'] as $itemData) {
                $toDeliver = (float) ($itemData['to_deliver'] ?? 0);
                $toDeliverBuyer = (float) ($itemData['to_deliver_buyer'] ?? 0);
                if ($toDeliver > 0 || $toDeliverBuyer > 0) {
                    $itemModel = $poItems->firstWhere('id', $itemData['id']);
                    $poIds->push($itemModel->purchase_order_id);

                    DeliveryOrderItem::create([
                        'delivery_order_id' => $deliveryOrder->id,
                        'purchase_order_item_id' => $itemData['id'],
                        'delivered_qty' => $toDeliver,
                        'delivered_qty_buyer' => $toDeliverBuyer,
                        'is_final' => !empty($itemData['is_final']),
                        'package_qty' => isset($itemData['package_qty']) ? (int) $itemData['package_qty'] : null,
                    ]);
                }
            }

            // Update delivery status for all POs that had items delivered in this DO
            foreach ($poIds->unique() as $poId) {
                $po = PurchaseOrder::find($poId);
                if ($po) {
                    $this->updateDeliveryStatus($po);
                }
            }
            
            // Send notification to Admin PO
            $adminPoUsers = User::whereIn('role', ['admin_po', 'super_admin'])->where('is_active', true)->get();
            Notification::send($adminPoUsers, new DeliveryOrderNotification($deliveryOrder, 'created'));

            $financeUsers = User::whereIn('role', ['finance', 'super_admin'])->where('is_active', true)->get();
            Notification::send($financeUsers, new \App\Notifications\FinanceApprovalNeededNotification($deliveryOrder, 'invoice_packing_list'));
        });

        return redirect()->route('po.delivery-orders.index')
            ->with('success', 'Surat Jalan berhasil dibuat dan sedang menunggu ACC Admin PO.');
    }

    public function show(DeliveryOrder $deliveryOrder)
    {
        $deliveryOrder->load([
            'buyer',
            'purchaseOrder.buyer', 
            'purchaseOrder.items.product',
            'purchaseOrder.items.deliveryOrderItems',
            'purchaseOrder.items.production.steps',
            'items.purchaseOrderItem.product',
            'items.purchaseOrderItem.purchaseOrder',
            'items.purchaseOrderItem.sizes'
        ]);

        return Inertia::render('DeliveryOrders/Show', [
            'deliveryOrder' => $deliveryOrder,
        ]);
    }

    public function edit(DeliveryOrder $deliveryOrder)
    {
        $isSuperAdmin = auth()->user()->role === 'super_admin';
        if (!$isSuperAdmin && $deliveryOrder->status !== 'needs_revision') {
            abort(403, 'Hanya Surat Jalan dengan status revisi yang bisa diperbaiki.');
        }

        $deliveryOrder->load([
            'buyer', 
            'items.purchaseOrderItem.product', 
            'items.purchaseOrderItem.production.steps',
            'items.purchaseOrderItem.purchaseOrder',
            'items.purchaseOrderItem.sizes'
        ]);

        $buyerId = $deliveryOrder->buyer_id;

        // Fetch all pending POs of the same buyer to allow adding other items during edit
        $pendingPOs = PurchaseOrder::with(['buyer', 'items.product', 'items.deliveryOrderItems', 'items.production.steps'])
            ->where('buyer_id', $buyerId)
            ->whereIn('delivery_status', ['pending', 'partial'])
            ->where('status', 'approved')
            ->whereHas('items.production.steps', function($q) {
                $q->where('step_name', 'Packing')
                  ->where('status', 'completed');
            })
            ->get();

        $items = collect();
        $doItems = $deliveryOrder->items;

        // 1. Put current items from this DO
        foreach ($doItems as $doItem) {
            $item = $doItem->purchaseOrderItem;
            $deliveredInThisDO = $doItem->delivered_qty;
            $deliveredBuyerInThisDO = $doItem->delivered_qty_buyer;
            
            // Total delivered across all DOs
            $totalDelivered = $item->deliveryOrderItems->sum('delivered_qty');
            $totalDeliveredBuyer = $item->deliveryOrderItems->sum('delivered_qty_buyer');
            
            $packedQty = 0;
            $isPackingCompleted = false;
            
            if ($item->production) {
                $packingSteps = $item->production->steps->where('step_name', 'Packing');
                $isPackingCompleted = $packingSteps->isNotEmpty() && $packingSteps->every(fn($s) => $s->status === 'completed');
                $packedQty = $packingSteps->where('status', 'completed')->sum('output_qty');
            }
            
            $otherDeliveredBuyer = $totalDeliveredBuyer - $deliveredBuyerInThisDO;
            $remainingAvailableForThisDO = ($item->qty > 0 && $otherDeliveredBuyer >= $item->qty) ? 0 : max(0, min($packedQty, $item->qty_kg) - ($totalDelivered - $deliveredInThisDO));
            $remainingBuyerAvailableForThisDO = max(0, $item->qty - $otherDeliveredBuyer);

            $items->push([
                'id' => $item->id,
                'purchase_order_id' => $item->purchase_order_id,
                'po_number' => $item->purchaseOrder->po_number,
                'product_name' => $item->product->name ?? '-',
                'description' => $item->description,
                'color' => $item->color,
                'style' => $item->style,
                'qty' => $item->qty,
                'qty_kg' => $item->qty_kg,
                'packed_qty' => $packedQty,
                'unit' => $item->unit,
                'delivered_qty' => $totalDelivered,
                'delivered_qty_buyer' => $totalDeliveredBuyer,
                'remaining_qty' => $remainingAvailableForThisDO,
                'remaining_qty_buyer' => $remainingBuyerAvailableForThisDO,
                'is_packing_completed' => $isPackingCompleted,
                'to_deliver' => $deliveredInThisDO,
                'to_deliver_buyer' => $deliveredBuyerInThisDO,
                'is_final' => (bool) $doItem->is_final,
                'package_qty' => $doItem->package_qty ?? 0,
            ]);
        }

        // 2. Put other available items from same buyer's POs
        foreach ($pendingPOs as $po) {
            foreach ($po->items as $item) {
                if ($items->contains('id', $item->id)) {
                    continue;
                }

                $totalDelivered = $item->deliveryOrderItems->sum('delivered_qty');
                $totalDeliveredBuyer = $item->deliveryOrderItems->sum('delivered_qty_buyer');
                $packedQty = 0;
                $isPackingCompleted = false;
                
                if ($item->production) {
                    $packingSteps = $item->production->steps->where('step_name', 'Packing');
                    $isPackingCompleted = $packingSteps->isNotEmpty() && $packingSteps->every(fn($s) => $s->status === 'completed');
                    $packedQty = $packingSteps->where('status', 'completed')->sum('output_qty');
                }

                $items->push([
                    'id' => $item->id,
                    'purchase_order_id' => $item->purchase_order_id,
                    'po_number' => $po->po_number,
                    'product_name' => $item->product->name ?? '-',
                    'description' => $item->description,
                    'color' => $item->color,
                    'style' => $item->style,
                    'qty' => $item->qty,
                    'qty_kg' => $item->qty_kg,
                    'packed_qty' => $packedQty,
                    'unit' => $item->unit,
                    'delivered_qty' => $totalDelivered,
                    'delivered_qty_buyer' => $totalDeliveredBuyer,
                    'remaining_qty' => ($item->is_delivery_completed || ($item->qty > 0 && $totalDeliveredBuyer >= $item->qty)) ? 0 : (function() use ($item, $totalDelivered, $totalDeliveredBuyer, $packedQty) {
                        $remainingBuyer = max(0.0, (float)$item->qty - $totalDeliveredBuyer);
                        $availableWeight = max(0.0, (float)$packedQty - $totalDelivered);
                        if ($item->unit && strtoupper($item->unit) !== 'KG' && $item->qty > 0) {
                            $estimatedWeight = ($remainingBuyer / (float)$item->qty) * (float)$item->qty_kg;
                            return min($availableWeight, $estimatedWeight);
                        }
                        return $availableWeight;
                    })(),
                    'remaining_qty_buyer' => $item->is_delivery_completed ? 0 : max(0, $item->qty - $totalDeliveredBuyer),
                    'is_packing_completed' => $isPackingCompleted,
                    'to_deliver' => 0,
                    'to_deliver_buyer' => 0,
                    'is_final' => false,
                    'package_qty' => '',
                ]);
            }
        }

        return Inertia::render('DeliveryOrders/Edit', [
            'deliveryOrder' => $deliveryOrder,
            'items' => $items,
        ]);
    }

    public function update(Request $request, DeliveryOrder $deliveryOrder)
    {
        $isSuperAdmin = auth()->user()->role === 'super_admin';
        if (!$isSuperAdmin && $deliveryOrder->status !== 'needs_revision') {
            abort(403, 'Hanya Surat Jalan dengan status revisi yang bisa diperbaiki.');
        }

        $validated = $request->validate([
            'delivery_date' => 'required|date',
            'driver_name' => 'nullable|string|max:255',
            'license_plate' => 'nullable|string|max:255',
            'note' => 'nullable|string',
            'items' => 'required|array',
            'items.*.id' => 'required|exists:purchase_order_items,id',
            'items.*.to_deliver' => 'nullable|numeric|min:0',
            'items.*.to_deliver_buyer' => 'nullable|numeric|min:0',
            'items.*.is_final' => 'nullable|boolean',
            'items.*.package_qty' => 'nullable|integer|min:0',
        ]);

        DB::transaction(function () use ($validated, $deliveryOrder, $request) {
            $totalPackageQty = collect($validated['items'])->sum(function($item) {
                return (int) ($item['package_qty'] ?? 0);
            });

            $deliveryOrder->update([
                'delivery_date' => $validated['delivery_date'],
                'driver_name' => $validated['driver_name'],
                'license_plate' => $validated['license_plate'],
                'package_qty' => $totalPackageQty,
                'note' => $validated['note'],
                'status' => 'pending_approval',
                'revision_note' => null,
            ]);

            // Track old and new PO IDs involved in this Delivery Order
            $oldPoIds = $deliveryOrder->items()
                ->with('purchaseOrderItem')
                ->get()
                ->pluck('purchaseOrderItem.purchase_order_id')
                ->unique();
                
            $newPoIds = collect();

            foreach ($validated['items'] as $itemData) {
                $toDeliver = (float) ($itemData['to_deliver'] ?? 0);
                $toDeliverBuyer = (float) ($itemData['to_deliver_buyer'] ?? 0);
                if ($toDeliver > 0 || $toDeliverBuyer > 0) {
                    $poItem = \App\Models\PurchaseOrderItem::find($itemData['id']);
                    if ($poItem) {
                        $newPoIds->push($poItem->purchase_order_id);
                    }

                    DeliveryOrderItem::updateOrCreate(
                        [
                            'delivery_order_id' => $deliveryOrder->id,
                            'purchase_order_item_id' => $itemData['id']
                        ],
                        [
                            'delivered_qty' => $toDeliver,
                            'delivered_qty_buyer' => $toDeliverBuyer,
                            'is_final' => !empty($itemData['is_final']),
                            'package_qty' => isset($itemData['package_qty']) ? (int) $itemData['package_qty'] : null,
                        ]
                    );
                } else {
                    DeliveryOrderItem::where('delivery_order_id', $deliveryOrder->id)
                        ->where('purchase_order_item_id', $itemData['id'])
                        ->delete();
                }
            }

            // Sync delivery status for all affected POs
            $allPoIds = $oldPoIds->concat($newPoIds)->unique();
            foreach ($allPoIds as $poId) {
                $po = PurchaseOrder::find($poId);
                if ($po) {
                    $this->updateDeliveryStatus($po);
                }
            }
        });

        return redirect()->route('po.delivery-orders.index')
            ->with('success', 'Surat Jalan berhasil diperbaiki dan dikirim kembali untuk di-ACC Admin PO.');
    }

    public function print(DeliveryOrder $deliveryOrder)
    {
        if (!in_array($deliveryOrder->status, ['approved', 'sedang_dikirim', 'selesai'])) {
            abort(403, 'Surat Jalan belum disetujui, tidak bisa dicetak.');
        }

        $deliveryOrder->load([
            'buyer', 
            'items.purchaseOrderItem.product', 
            'items.purchaseOrderItem.purchaseOrder',
            'items.purchaseOrderItem.sizes'
        ]);

        return Inertia::render('DeliveryOrders/Print', [
            'deliveryOrder' => $deliveryOrder,
        ]);
    }

    public function printLabels(DeliveryOrder $deliveryOrder)
    {
        if (!in_array($deliveryOrder->status, ['approved', 'sedang_dikirim', 'selesai'])) {
            abort(403, 'Surat Jalan belum disetujui, tidak bisa dicetak.');
        }

        $deliveryOrder->load([
            'buyer', 
            'items.purchaseOrderItem.product', 
            'items.purchaseOrderItem.purchaseOrder',
            'items.purchaseOrderItem.sizes'
        ]);

        return Inertia::render('DeliveryOrders/PrintLabels', [
            'deliveryOrder' => $deliveryOrder,
        ]);
    }

    public function approve(Request $request, DeliveryOrder $deliveryOrder)
    {
        $deliveryOrder->update([
            'status' => 'approved',
            'revision_note' => null
        ]);

        // Send notification to Admin Gudang
        $adminGudangUsers = User::whereIn('role', ['admin_gudang', 'super_admin'])->where('is_active', true)->get();
        Notification::send($adminGudangUsers, new DeliveryOrderNotification($deliveryOrder, 'approved'));

        return back()->with('success', 'Surat Jalan berhasil disetujui.');
    }

    public function reject(Request $request, DeliveryOrder $deliveryOrder)
    {
        $validated = $request->validate([
            'revision_note' => 'required|string'
        ]);

        $deliveryOrder->update([
            'status' => 'needs_revision',
            'revision_note' => $validated['revision_note']
        ]);

        // Send notification to Admin Gudang
        $adminGudangUsers = User::whereIn('role', ['admin_gudang', 'super_admin'])->where('is_active', true)->get();
        Notification::send($adminGudangUsers, new DeliveryOrderNotification($deliveryOrder, 'revised', $validated['revision_note']));

        return back()->with('success', 'Surat Jalan dikembalikan ke gudang untuk direvisi.');
    }

    public function dispatchOrder(Request $request, DeliveryOrder $deliveryOrder)
    {
        if (!$deliveryOrder->invoice_approved_by_finance || !$deliveryOrder->packing_list_approved_by_finance) {
            $msg = 'Barang tidak dapat dikirim karena Invoice dan Packing List belum disetujui (di-ACC) oleh Finance.';
            return back()->withErrors(['error' => $msg])->with('error', $msg);
        }

        $deliveryOrder->update([
            'status' => 'sedang_dikirim'
        ]);

        return back()->with('success', 'Status Surat Jalan diubah menjadi Sedang Dikirim.');
    }

    public function completeOrder(Request $request, DeliveryOrder $deliveryOrder)
    {
        $deliveryOrder->update([
            'status' => 'selesai'
        ]);

        // Update all PO statuses involved in this DO
        $poIds = $deliveryOrder->items()
            ->with('purchaseOrderItem')
            ->get()
            ->pluck('purchaseOrderItem.purchase_order_id')
            ->unique();

        foreach ($poIds as $poId) {
            $po = PurchaseOrder::find($poId);
            if ($po) {
                $this->updateDeliveryStatus($po);
            }
        }

        return back()->with('success', 'Status Surat Jalan diubah menjadi Selesai.');
    }

    public function forceStatus(Request $request, DeliveryOrder $deliveryOrder)
    {
        if (auth()->user()->role !== 'super_admin') {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validate([
            'status' => 'required|string|in:pending_approval,needs_revision,approved,sedang_dikirim,selesai'
        ]);

        $oldStatus = $deliveryOrder->status;
        $newStatus = $validated['status'];

        $revisionNote = $deliveryOrder->revision_note;
        if (in_array($newStatus, ['approved', 'sedang_dikirim', 'selesai'])) {
            $revisionNote = null;
        }

        $deliveryOrder->update([
            'status' => $newStatus,
            'revision_note' => $revisionNote,
        ]);

        if ($newStatus !== $oldStatus) {
            $adminGudangUsers = User::whereIn('role', ['admin_gudang', 'super_admin'])->where('is_active', true)->get();
            if ($newStatus === 'approved') {
                Notification::send($adminGudangUsers, new DeliveryOrderNotification($deliveryOrder, 'approved'));
            } elseif ($newStatus === 'needs_revision') {
                Notification::send($adminGudangUsers, new DeliveryOrderNotification($deliveryOrder, 'revised', $revisionNote ?? 'Revisi paksa oleh Super Admin'));
            }
        }

        \App\Models\ActivityLog::log(
            'force_status_update',
            "Super Admin merubah paksa status Surat Jalan {$deliveryOrder->do_number} dari '{$oldStatus}' menjadi '{$newStatus}'",
            'DeliveryOrder',
            $deliveryOrder->id,
            ['status' => $oldStatus],
            ['status' => $newStatus]
        );

        // Trigger PO status update for all involved POs
        $poIds = $deliveryOrder->items()
            ->with('purchaseOrderItem')
            ->get()
            ->pluck('purchaseOrderItem.purchase_order_id')
            ->unique();

        foreach ($poIds as $poId) {
            $po = PurchaseOrder::find($poId);
            if ($po) {
                $this->updateDeliveryStatus($po);
            }
        }

        return back()->with('success', 'Status Surat Jalan berhasil diubah paksa oleh Super Admin.');
    }

    public function destroy(DeliveryOrder $deliveryOrder)
    {
        $isSuperAdmin = auth()->user()->role === 'super_admin';
        if (!$isSuperAdmin && !in_array($deliveryOrder->status, ['pending_approval'])) {
            abort(403, 'Hanya Surat Jalan dengan status Menunggu ACC yang bisa dibatalkan.');
        }

        $poIds = $deliveryOrder->items()
            ->with('purchaseOrderItem')
            ->get()
            ->pluck('purchaseOrderItem.purchase_order_id')
            ->unique();

        DB::transaction(function () use ($deliveryOrder, $poIds) {
            $deliveryOrder->items()->delete();
            $deliveryOrder->delete();
            
            foreach ($poIds as $poId) {
                $po = PurchaseOrder::find($poId);
                if ($po) {
                    $this->updateDeliveryStatus($po);
                }
            }
        });

        return redirect()->route('po.delivery-orders.index')
            ->with('success', 'Surat Jalan berhasil dibatalkan/dihapus.');
    }

    /**
     * Recalculate PO delivery_status based on packed vs delivered (Kg vs Kg).
     */
    private function updateDeliveryStatus(PurchaseOrder $purchaseOrder)
    {
        $purchaseOrder->load('items.deliveryOrderItems.deliveryOrder', 'items.production.steps');
        
        $isFullyDelivered = true;
        $hasAnyDelivery = false;
        $hasAnyPacking = false;
        $stockService = app(\App\Services\StockService::class);

        foreach ($purchaseOrder->items as $item) {
            $delivered = $item->deliveryOrderItems->filter(function ($doi) {
                return $doi->deliveryOrder && $doi->deliveryOrder->status === 'selesai';
            })->sum('delivered_qty');
            
            $packedQty = 0;
            if ($item->production) {
                $packingSteps = $item->production->steps->where('step_name', 'Packing');
                $packedQty = $packingSteps->where('status', 'completed')->sum('output_qty');
                if ($packingSteps->where('status', 'completed')->isNotEmpty()) {
                    $hasAnyPacking = true;
                }
            }

            if ($delivered > 0) {
                $hasAnyDelivery = true;
            }

            // Sync is_delivery_completed based on manual 'is_final' checkbox in completed delivery order items
            $isFinalChecked = $item->deliveryOrderItems->filter(function ($doi) {
                return $doi->deliveryOrder && $doi->deliveryOrder->status === 'selesai';
            })->contains('is_final', true);
            
            // An item is fully delivered if we've delivered the full packed qty, OR we've met the buyer's order qty, OR manually finalized
            $isItemDelivered = false;
            if ($isFinalChecked || $item->is_delivery_completed) {
                $isItemDelivered = true;
            }
            if ($packedQty > 0 && $delivered >= $packedQty) {
                $isItemDelivered = true;
            }
            if ($item->qty_kg > 0 && $delivered >= $item->qty_kg) {
                $isItemDelivered = true;
            }
            $deliveredBuyer = $item->deliveryOrderItems->filter(function ($doi) {
                return $doi->deliveryOrder && $doi->deliveryOrder->status === 'selesai';
            })->sum('delivered_qty_buyer');
            if ($item->qty > 0 && $deliveredBuyer >= $item->qty) {
                $isItemDelivered = true;
            }
            if ($packedQty == 0) {
                if ($item->qty_kg > 0 && $delivered >= $item->qty_kg) {
                    $isItemDelivered = true;
                }
                if ($item->qty > 0 && $deliveredBuyer >= $item->qty) {
                    $isItemDelivered = true;
                }
            }

            // Sync purchase order item is_delivery_completed state
            if ($isItemDelivered && !$item->is_delivery_completed) {
                $item->is_delivery_completed = true;
                $item->save();
            } elseif (!$isItemDelivered && $item->is_delivery_completed) {
                $item->is_delivery_completed = false;
                $item->save();
            }

            if (!$isItemDelivered) {
                $isFullyDelivered = false;
            }
        }

        $oldDeliveryStatus = $purchaseOrder->delivery_status;

        if ($hasAnyPacking && $isFullyDelivered && $hasAnyDelivery) {
            $purchaseOrder->delivery_status = 'completed';
        } elseif ($hasAnyDelivery) {
            $purchaseOrder->delivery_status = 'partial';
        } else {
            $purchaseOrder->delivery_status = 'pending';
        }

        $purchaseOrder->save();

        // Handle finished goods leftover warehousing on PO completion transitions
        if ($purchaseOrder->delivery_status === 'completed' && $oldDeliveryStatus !== 'completed') {
            foreach ($purchaseOrder->items as $item) {
                $totalPacked = 0;
                if ($item->production) {
                    $totalPacked = $item->production->steps->where('step_name', 'Packing')->where('status', 'completed')->sum('output_qty');
                }
                
                $totalDelivered = $item->deliveryOrderItems->filter(function ($doi) {
                    return $doi->deliveryOrder && $doi->deliveryOrder->status === 'selesai';
                })->sum('delivered_qty');

                $overproductionAdded = max(0.0, (float)$totalPacked - (float)$item->qty_kg);
                $leftoverToAdd = max(0.0, ((float)$totalPacked - (float)$totalDelivered) - $overproductionAdded);

                if ($leftoverToAdd > 0) {
                    $material = $item->materials()->first();
                    if ($material) {
                        $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
                        $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($item->color ?? ''));

                        $checkColor = $needsDyeing ? $item->color : $material->color;
                        $checkStyle = $isRawColor ? ($needsDyeing ? ($item->style ?: '-') : '-') : ($item->style ?: '-');

                        $stockService->addStock(
                            $material->material_id,
                            $checkColor,
                            $leftoverToAdd,
                            $material->unit ?? 'kg',
                            'production_in',
                            \App\Models\PurchaseOrder::class,
                            $purchaseOrder->id,
                            "Sisa barang jadi tidak terkirim PO: {$purchaseOrder->po_number}",
                            auth()->id(),
                            $checkStyle
                        );
                    }
                }
            }
        } elseif ($purchaseOrder->delivery_status !== 'completed' && $oldDeliveryStatus === 'completed') {
            // Revert leftover finished goods stock movements
            $leftoverMovements = \App\Models\StockMovement::where('reference_type', \App\Models\PurchaseOrder::class)
                ->where('reference_id', $purchaseOrder->id)
                ->where('movement_type', 'production_in')
                ->where('description', 'like', 'Sisa barang jadi tidak terkirim PO%')
                ->get();

            foreach ($leftoverMovements as $mov) {
                try {
                    $stockService->reduceStock(
                        $mov->material_id,
                        $mov->color,
                        $mov->qty,
                        $mov->unit,
                        'production_return',
                        \App\Models\PurchaseOrder::class,
                        $purchaseOrder->id,
                        "Rollback sisa barang jadi tidak terkirim PO: {$purchaseOrder->po_number}",
                        auth()->id(),
                        $mov->style
                    );
                } catch (\Exception $e) {
                    // Suppress
                }
                $mov->delete();
            }
        }
    }
    public function updateInvoiceDetails(Request $request, DeliveryOrder $deliveryOrder)
    {
        $validated = $request->validate([
            'approver_name' => 'nullable|string|max:255',
            'exchange_rate' => 'nullable|numeric',
            'packing_list_approver' => 'nullable|string|max:255',
        ]);

        $deliveryOrder->update([
            'approver_name' => $validated['approver_name'],
            'exchange_rate' => $validated['exchange_rate'],
            'packing_list_approver' => $validated['packing_list_approver'],
        ]);

        return redirect()->back();
    }
}

