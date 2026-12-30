<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production;
use App\Models\ProductionStep;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Notifications\ProductionOverrideRequestNotification;

class ProductionController extends Controller
{
    public function dashboard()
    {
        $activeProductions = Production::whereIn('status', ['pending', 'in_progress'])->count();
        
        $stepsSummary = ProductionStep::whereIn('status', ['in_progress'])
            ->selectRaw('step_name, count(*) as count')
            ->groupBy('step_name')
            ->get();

        $completedToday = Production::where('status', 'completed')
            ->whereDate('updated_at', today())
            ->count();

        // Get recent issues (loss_reason not null)
        $recentIssues = ProductionStep::with('production.purchaseOrderItem.product')
            ->whereNotNull('loss_reason')
            ->where('loss_reason', '!=', '')
            ->latest('updated_at')
            ->take(5)
            ->get();

        // Get recent rejects (reject_qty > 0)
        $recentRejects = ProductionStep::with('production.purchaseOrderItem.product')
            ->whereNotNull('reject_qty')
            ->where('reject_qty', '>', 0)
            ->latest('updated_at')
            ->take(5)
            ->get();

        $activeSpks = Production::with(['purchaseOrderItem.product', 'steps' => function($q) {
            $q->orderBy('step_order');
        }])
        ->whereIn('status', ['pending', 'in_progress'])
        ->latest()
        ->take(10)
        ->get();

        return Inertia::render('Production/Dashboard', [
            'activeProductions' => $activeProductions,
            'completedToday' => $completedToday,
            'stepsSummary' => $stepsSummary,
            'recentIssues' => $recentIssues,
            'recentRejects' => $recentRejects,
            'activeSpks' => $activeSpks,
        ]);
    }

    public function index(Request $request)
    {
        $search = $request->input('search');
        $status = $request->input('status', 'active');

        $baseQuery = Production::query();

        if ($search) {
            $baseQuery->where(function ($q) use ($search) {
                $q->where('spk_number', 'like', "%{$search}%")
                    ->orWhereHas('purchaseOrderItem.product', function ($sub) use ($search) {
                        $sub->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if ($status === 'active') {
            $baseQuery->whereIn('status', ['pending', 'in_progress']);
        } elseif ($status !== 'all') {
            $baseQuery->where('status', $status);
        }

        $perPage = auth()->user()->role === 'admin_gudang' ? 5 : 10;
        
        $spkPaginated = Production::whereIn('id', $baseQuery->select('id'))
            ->select('spk_number', \Illuminate\Support\Facades\DB::raw('MAX(created_at) as max_created_at'))
            ->groupBy('spk_number')
            ->orderByDesc('max_created_at')
            ->paginate($perPage)
            ->withQueryString();

        $spkNumbers = collect($spkPaginated->items())->pluck('spk_number')->toArray();

        $productionsBySpk = Production::whereIn('spk_number', $spkNumbers)
            ->with([
                'purchaseOrderItem.product',
                'purchaseOrderItem.purchaseOrder.buyer',
                'purchaseOrderItem.purchaseOrder.documents' => function ($q) {
                    $q->where('type', 'spk');
                },
                'steps' => function ($q) {
                    $q->orderBy('step_order');
                }
            ])
            ->get()
            ->groupBy('spk_number');

        $items = collect($spkPaginated->items())->map(function ($item) use ($productionsBySpk) {
            $spk = $item->spk_number;
            $itemsInSpk = $productionsBySpk->get($spk, collect());
            
            $statuses = $itemsInSpk->pluck('status')->unique()->toArray();
            if (in_array('in_progress', $statuses)) {
                $overallStatus = 'in_progress';
            } elseif (count($statuses) === 1 && $statuses[0] === 'completed') {
                $overallStatus = 'completed';
            } elseif (in_array('pending', $statuses)) {
                $overallStatus = 'pending';
            } else {
                $overallStatus = $statuses[0] ?? 'pending';
            }

            return [
                'spk_number' => $spk,
                'status' => $overallStatus,
                'items' => $itemsInSpk,
                'created_at' => $item->max_created_at,
            ];
        });

        $spkPaginated->setCollection($items);

        return Inertia::render('Production/Index', [
            'productions' => $spkPaginated,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function show(Production $production)
    {
        $production->load([
            'purchaseOrderItem.product', 
            'purchaseOrderItem.materials.material',
            'purchaseOrderItem.sizes',
            'purchaseOrderItem.purchaseOrder.buyer',
            'purchaseOrderItem.purchaseOrder.documents' => function ($query) {
                $query->where('type', 'spk');
            },
            'purchaseOrderItem.purchaseOrder.deliveryOrders',
            'steps.processedBy',
            'steps.stepMaterials.material'
        ]);

        $allProductions = Production::where('spk_number', $production->spk_number)
            ->with([
                'purchaseOrderItem.product', 
                'purchaseOrderItem.materials.material',
                'purchaseOrderItem.sizes',
                'purchaseOrderItem.purchaseOrder.buyer',
                'purchaseOrderItem.purchaseOrder.documents' => function ($query) {
                    $query->where('type', 'spk');
                },
                'purchaseOrderItem.purchaseOrder.deliveryOrders',
                'steps.processedBy',
                'steps.stepMaterials.material'
            ])
            ->get();

        $stockService = app(\App\Services\StockService::class);
        foreach ($allProductions as $p) {
            $pItem = $p->purchaseOrderItem;
            $pPo = $pItem?->purchaseOrder;
            $pStyle = $pItem?->style ?: '-';
            if ($pItem && $pItem->materials) {
                foreach ($pItem->materials as $material) {
                    $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
                    $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($pItem->color ?? ''));

                    $checkColor = $needsDyeing ? $pItem->color : $material->color;
                    $checkStyle = $isRawColor ? ($needsDyeing ? $pStyle : '-') : $pStyle;

                    $stockInfo = $stockService->getAvailableStock($material->material_id, $checkColor, $checkStyle, $pPo?->id);
                    
                    $material->stock_physical = $stockInfo['physical'];
                    $material->stock_available = $stockInfo['available'];
                }
            }
        }

        // Apply same to the single production object passed
        $purchaseItem = $production->purchaseOrderItem;
        $po = $purchaseItem?->purchaseOrder;
        $style = $purchaseItem?->style ?: '-';
        if ($purchaseItem && $purchaseItem->materials) {
            foreach ($purchaseItem->materials as $material) {
                $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
                $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($purchaseItem->color ?? ''));

                $checkColor = $needsDyeing ? $purchaseItem->color : $material->color;
                $checkStyle = $isRawColor ? ($needsDyeing ? $style : '-') : $style;

                $stockInfo = $stockService->getAvailableStock($material->material_id, $checkColor, $checkStyle, $po?->id);
                
                $material->stock_physical = $stockInfo['physical'];
                $material->stock_available = $stockInfo['available'];
            }
        }

        return Inertia::render('Production/Show', [
            'production' => $production,
            'allProductions' => $allProductions,
        ]);
    }

    public function start(Request $request, Production $production)
    {
        // Hanya Admin Gudang atau Super Admin yang dapat melakukan pengeluaran bahan
        if (!in_array(auth()->user()->role, ['admin_gudang', 'super_admin'])) {
            abort(403, 'Hanya Admin Gudang yang dapat mengeluarkan bahan baku.');
        }

        if (!in_array($production->status, ['pending', 'in_progress'])) {
            $msg = 'Produksi sudah selesai atau dibatalkan.';
            return back()->withErrors(['error' => $msg])->with('error', $msg);
        }

        $purchaseItem = $production->purchaseOrderItem;
        if (!$purchaseItem) {
            $msg = 'Item PO tidak ditemukan.';
            return back()->withErrors(['error' => $msg])->with('error', $msg);
        }

        $po = $purchaseItem->purchaseOrder;
        if (!$po) {
            $msg = 'Purchase Order tidak ditemukan.';
            return back()->withErrors(['error' => $msg])->with('error', $msg);
        }

        if (!$po->pi_approved_by_finance) {
            $msg = 'Bahan baku tidak dapat dikeluarkan karena Proforma Invoice (PI) belum di-ACC oleh Finance.';
            return back()->withErrors(['error' => $msg])->with('error', $msg);
        }

        $style = $purchaseItem->style ?: '-';
        $materials = $purchaseItem->materials;

        $stockService = app(\App\Services\StockService::class);

        $conflicts = [];
        $issueQuantities = [];
        $physicalShortages = [];
        $toleranceExceeded = [];

        // Parse input materials
        $requestedMaterials = $request->input('materials', []);
        $normalizedInput = [];
        foreach ($requestedMaterials as $k => $v) {
            if (is_array($v) && isset($v['id'])) {
                $normalizedInput[$v['id']] = (float)($v['qty'] ?? 0);
            } else {
                $normalizedInput[$k] = (float)$v;
            }
        }

        foreach ($materials as $material) {
            $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
            $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($purchaseItem->color ?? ''));

            $checkColor = $needsDyeing ? $purchaseItem->color : $material->color;
            $checkStyle = $isRawColor ? ($needsDyeing ? $style : '-') : $style;

            $remaining = max(0.0, (float)$material->qty_needed - (float)$material->qty_issued);
            $qtyToIssue = empty($requestedMaterials) ? $remaining : ($normalizedInput[$material->id] ?? 0.0);

            if ($qtyToIssue <= 0) {
                continue;
            }

            $stockInfo = $stockService->getAvailableStock($material->material_id, $checkColor, $checkStyle, $po->id);
            $physical = $stockInfo['physical'];
            $available = $stockInfo['available'];

            if ($qtyToIssue > $physical) {
                $msg = "Stok fisik {$material->material->name} ({$checkColor}) di gudang tidak mencukupi. Diminta: {$qtyToIssue} kg, Fisik: {$physical} kg.";
                return back()->withErrors(['error' => $msg])->with('error', $msg);
            }

            // Tolerance check: if total issued will be less than needed AND it's marked as the final issue
            $isFinalIssue = (bool)$request->input('is_final_issue', false);
            $totalIssued = (float)$material->qty_issued + $qtyToIssue;
            if ($isFinalIssue && $totalIssued < (float)$material->qty_needed) {
                $shortage = (float)$material->qty_needed - $totalIssued;

                // Determine shrinkage tolerance percentage
                $tolerancePercent = 0.03; // Default 3% fallback
                $matName = strtolower($material->material->name ?? '');
                $matSpec = strtolower($material->material->specification ?? '');
                $matCat = strtolower($material->material->category ?? '');

                if ($matCat === 'cotton' || str_contains($matName, 'cotton') || str_contains($matSpec, 'cotton') || str_contains($matName, 'katun') || str_contains($matSpec, 'katun')) {
                    $tolerancePercent = 0.10; // Cotton: 10%
                } elseif ($matCat === 'polyester' || $matCat === 'pe' || str_contains($matName, 'polyester') || str_contains($matSpec, 'polyester') || str_contains($matName, 'pe') || str_contains($matSpec, 'pe')) {
                    $tolerancePercent = 0.03; // PE & Polyester: 3%
                }

                $allowedTolerance = max((float)$material->qty_needed, 3.0) * $tolerancePercent;

                if ($shortage > $allowedTolerance) {
                    $overrideTolerance = (bool)$request->input('override_tolerance', false);
                    $exceededItem = [
                        'material_id' => $material->material_id,
                        'name' => $material->material->name ?? 'Material Tidak Diketahui',
                        'color' => $checkColor,
                        'style' => $checkStyle,
                        'needed' => (float)$material->qty_needed,
                        'physical' => $physical,
                        'missing' => $shortage,
                        'allowed_tolerance' => $allowedTolerance,
                        'unit' => $material->unit ?? 'kg',
                    ];

                    if ($overrideTolerance) {
                        $toleranceExceeded[] = $exceededItem;
                    } else {
                        $physicalShortages[] = $exceededItem;
                    }
                }
            }

            // Check booking conflict for the amount being issued
            if ($qtyToIssue > $available && $stockInfo['reserved'] > 0) {
                if ($production->booking_override !== 'approved') {
                    // Find booking POs
                    $itemReservedQuery = \App\Models\PurchaseOrderMaterial::where('material_id', $material->material_id)
                        ->where('color', $checkColor)
                        ->whereHas('item', function ($q) use ($checkStyle) {
                            $isDefault = ($checkStyle === '-' || empty($checkStyle));
                            if ($isDefault) {
                                $q->where(function ($sub) {
                                    $sub->where('style', '-')
                                        ->orWhereNull('style')
                                        ->orWhere('style', '');
                                });
                            } else {
                                $q->where('style', $checkStyle);
                            }
                            $q->whereHas('production', function ($qp) {
                                $qp->whereIn('status', ['pending', 'in_progress']);
                            });
                        })
                        ->whereRaw('qty_needed > qty_issued');

                    if ($po->approved_at) {
                        $itemReservedQuery->whereHas('purchaseOrder', function ($q) use ($po) {
                            $q->whereIn('status', ['approved', 'in_production'])
                              ->where(function ($sub) use ($po) {
                                  $sub->where('approved_at', '<', $po->approved_at)
                                      ->orWhere(function ($sub2) use ($po) {
                                          $sub2->where('approved_at', '=', $po->approved_at)
                                               ->where('id', '<', $po->id);
                                      });
                              });
                        });
                    } else {
                        $itemReservedQuery->where('purchase_order_id', '!=', $po->id)
                            ->whereHas('purchaseOrder', function ($q) {
                                $q->whereIn('status', ['approved', 'in_production']);
                            });
                    }

                    $itemBookings = $itemReservedQuery->with('purchaseOrder')
                        ->get()
                        ->map(function ($om) {
                            return [
                                'po_number' => $om->purchaseOrder->po_number ?? 'PO Lain',
                                'qty' => (float)($om->qty_needed - $om->qty_issued),
                                'unit' => $om->unit ?? 'kg',
                            ];
                        })
                        ->values()
                        ->toArray();

                    $conflicts[] = [
                        'material_id' => $material->material_id,
                        'name' => $material->material->name ?? 'Material Tidak Diketahui',
                        'color' => $checkColor,
                        'style' => $checkStyle,
                        'needed' => $qtyToIssue,
                        'physical' => $physical,
                        'available' => $available,
                        'unit' => $material->unit ?? 'kg',
                        'booking_pos' => collect($itemBookings)->pluck('po_number')->unique()->values()->toArray(),
                        'booking_details' => $itemBookings,
                    ];
                }
            }

            $issueQuantities[$material->id] = $qtyToIssue;
        }

        // Return tolerance shortage modal data if exceeds tolerance and not overridden
        if (!empty($physicalShortages)) {
            $msg = "Stok fisik di gudang kurang dari kebutuhan dan telah melebihi batas toleransi penyusutan.";
            return back()->with('error', $msg)->with('tolerance_shortage', [
                'message' => $msg,
                'shortages' => $physicalShortages,
            ]);
        }

        // Return conflict flash if there is any booking conflict and not overridden
        if (!empty($conflicts)) {
            $canOverride = in_array(auth()->user()->role, ['atasan', 'super_admin', 'admin_po']);
            $override = $request->input('override_booking', false);

            if (!$override) {
                $bookingPos = [];
                foreach ($conflicts as $conf) {
                    if (!empty($conf['booking_pos'])) {
                        $bookingPos = array_merge($bookingPos, $conf['booking_pos']);
                    }
                }
                $bookingPos = array_values(array_unique($bookingPos));
                $bookingPosStr = !empty($bookingPos) ? implode(', ', $bookingPos) : 'PO lain';
                
                $msg = 'Stok telah di-booking oleh ' . $bookingPosStr . '.';

                return back()->with('error', $msg)->with('conflict', [
                    'message' => $msg,
                    'conflicts' => $conflicts,
                    'booking_pos' => $bookingPos,
                    'reserved_by' => !empty($bookingPos) ? $bookingPos[0] : 'PO lain',
                    'can_override' => $canOverride,
                ]);
            }

            if (!$canOverride) {
                $msg = 'Hanya Atasan atau Super Admin yang dapat melakukan ambil alih stok.';
                return back()->withErrors(['error' => $msg])->with('error', $msg);
            }
        }

        if (empty($issueQuantities)) {
            $msg = 'Tidak ada bahan baku yang dipilih atau diisi untuk dikeluarkan.';
            return back()->withErrors(['error' => $msg])->with('error', $msg);
        }

        // 3. Perform stock reduction and start production
        \Illuminate\Support\Facades\DB::transaction(function () use ($materials, $purchaseItem, $style, $production, $po, $stockService, $issueQuantities) {
            foreach ($materials as $material) {
                $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
                $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($purchaseItem->color ?? ''));

                $checkColor = $needsDyeing ? $purchaseItem->color : $material->color;
                $checkStyle = $isRawColor ? ($needsDyeing ? $style : '-') : $style;

                $qtyToReduce = $issueQuantities[$material->id] ?? 0.0;

                if ($qtyToReduce > 0) {
                    $stockService->reduceStock(
                        $material->material_id,
                        $checkColor,
                        $qtyToReduce,
                        $material->unit ?? 'kg',
                        'production_out',
                        \App\Models\PurchaseOrderMaterial::class,
                        $material->id,
                        "Keluar untuk produksi SPK: {$production->spk_number}",
                        auth()->id(),
                        $checkStyle
                    );

                    $material->increment('qty_issued', $qtyToReduce);
                }
            }

            $isFirstIssue = ($production->material_issued_at === null);

            $updateData = [
                'status' => 'in_progress',
            ];
            if ($isFirstIssue) {
                $updateData['material_issued_at'] = now();
                $updateData['material_issued_by'] = auth()->id();
            }
            $production->update($updateData);

            if ($isFirstIssue) {
                // Update/Reset Step 1 (Spinning) input_qty and status to in_progress to receive the new batch
                $step1 = $production->steps()->where('step_order', 1)->where('lot_number', 1)->first();
                if ($step1) {
                    $totalIssued = $purchaseItem ? $purchaseItem->materials()->sum('qty_issued') : 0;
                    $step1->update([
                        'input_qty' => $totalIssued,
                        'status' => 'in_progress',
                        'output_qty' => null,
                        'loss_qty' => null,
                    ]);

                    if ($purchaseItem) {
                        foreach ($purchaseItem->materials as $poMat) {
                            $stepMat = $step1->stepMaterials()->where('material_id', $poMat->material_id)->first();
                            if ($stepMat) {
                                $stepMat->update([
                                    'input_qty' => $poMat->qty_issued,
                                    'output_qty' => 0.0,
                                    'loss' => 0.0,
                                ]);
                            } else {
                                $step1->stepMaterials()->create([
                                    'material_id' => $poMat->material_id,
                                    'color' => $poMat->color,
                                    'input_qty' => $poMat->qty_issued,
                                    'unit' => $poMat->unit ?? 'kg',
                                ]);
                            }
                        }
                    }
                }
            } else {
                // Create a completely new lot of steps
                $nextLotNumber = $production->steps()->max('lot_number') + 1;
                $stepTemplates = $production->steps()->where('lot_number', 1)->orderBy('step_order')->get();
                $totalIssuedThisLot = array_sum($issueQuantities);

                foreach ($stepTemplates as $tpl) {
                    $newStep = $production->steps()->create([
                        'step_name' => $tpl->step_name,
                        'step_order' => $tpl->step_order,
                        'lot_number' => $nextLotNumber,
                        'status' => $tpl->step_order === 1 ? 'in_progress' : 'pending',
                        'input_qty' => $tpl->step_order === 1 ? $totalIssuedThisLot : null,
                        'unit' => $tpl->unit,
                    ]);

                    if ($tpl->step_order === 1 && $purchaseItem) {
                        foreach ($purchaseItem->materials as $poMat) {
                            $qtyToIssue = $issueQuantities[$poMat->id] ?? 0.0;
                            if ($qtyToIssue > 0) {
                                $newStep->stepMaterials()->create([
                                    'material_id' => $poMat->material_id,
                                    'color' => $poMat->color,
                                    'input_qty' => $qtyToIssue,
                                    'output_qty' => 0.0,
                                    'loss' => 0.0,
                                    'unit' => $poMat->unit ?? 'kg',
                                ]);
                            }
                        }
                    }
                }
            }

            if ($po->status === 'approved') {
                $po->update(['status' => 'in_production']);
            }
        });

        // If tolerance was exceeded and overridden, log and notify supervisors
        if (!empty($toleranceExceeded)) {
            $supervisors = \App\Models\User::whereIn('role', ['atasan', 'super_admin'])->get();
            foreach ($toleranceExceeded as $exceeded) {
                \App\Models\ActivityLog::log(
                    'tolerance_override',
                    "Produksi SPK {$production->spk_number} dimulai dengan toleransi penyusutan terlampaui untuk bahan {$exceeded['name']} (Kurang {$exceeded['missing']} {$exceeded['unit']}).",
                    'Production',
                    $production->id
                );

                \Illuminate\Support\Facades\Notification::send(
                    $supervisors,
                    new \App\Notifications\ProductionToleranceExceededNotification(
                        $production,
                        $exceeded['name'],
                        $exceeded['missing'],
                        $exceeded['unit']
                    )
                );
            }
        }

        return back()->with('success', 'Bahan baku berhasil dikeluarkan dari gudang secara parsial.');
    }

    public function cancelIssueMaterial(Production $production)
    {
        if (!in_array(auth()->user()->role, ['admin_gudang', 'super_admin'])) {
            abort(403, 'Hanya Admin Gudang yang dapat membatalkan pengeluaran bahan.');
        }

        if (!$production->material_issued_at) {
            return back()->withErrors(['error' => 'Bahan belum dikeluarkan.']);
        }

        $firstStep = $production->steps()->where('lot_number', 1)->orderBy('step_order')->first();
        // Allow cancel if first step is in_progress but output_qty is still null
        if ($firstStep && $firstStep->output_qty !== null) {
            return back()->withErrors(['error' => 'Tidak dapat membatalkan pengeluaran bahan karena progress produksi sudah diisi.']);
        }

        \Illuminate\Support\Facades\DB::transaction(function () use ($production, $firstStep) {
            $purchaseItem = $production->purchaseOrderItem;
            $style = $purchaseItem->style ?: '-';
            $materials = $purchaseItem->materials;
            
            $stockService = app(\App\Services\StockService::class);
            
            foreach ($materials as $material) {
                $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
                $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($purchaseItem->color ?? ''));

                $checkColor = $needsDyeing ? $purchaseItem->color : $material->color;
                $checkStyle = $isRawColor ? ($needsDyeing ? $style : '-') : $style;

                $qtyToReturn = (float)$material->qty_issued;

                if ($qtyToReturn > 0) {
                    $stockService->addStock(
                        $material->material_id,
                        $checkColor,
                        $qtyToReturn,
                        $material->unit ?? 'kg',
                        'production_return',
                        \App\Models\PurchaseOrderMaterial::class,
                        $material->id,
                        "Retur batal produksi SPK: {$production->spk_number}",
                        auth()->id(),
                        $checkStyle
                    );

                    $material->update(['qty_issued' => 0.0]);
                }
            }

            $production->update([
                'status' => 'pending',
                'material_issued_at' => null,
                'material_issued_by' => null,
                'booking_override' => null,
            ]);

            // Delete all steps for lot_number > 1
            $production->steps()->where('lot_number', '>', 1)->delete();

            // Reset all Lot 1 steps to pending
            $lot1Steps = $production->steps()->where('lot_number', 1)->get();
            foreach ($lot1Steps as $s) {
                $s->update([
                    'status' => 'pending',
                    'input_qty' => null,
                    'output_qty' => null,
                    'loss_qty' => null,
                    'loss_reason' => null,
                    'notes' => null,
                    'processed_by' => null,
                    'processed_at' => null,
                ]);
                $s->stepMaterials()->delete();
            }
        });

        return back()->with('success', 'Pengeluaran bahan berhasil dibatalkan dan seluruh stok dikembalikan ke gudang.');
    }

    public function requestOverride(Production $production)
    {
        $production->update(['booking_override' => 'requested']);
        
        // Kirim notifikasi ke Atasan, Admin PO, dan Super Admin
        $users = \App\Models\User::whereIn('role', ['atasan', 'admin_po', 'super_admin'])->get();
        \Illuminate\Support\Facades\Notification::send(
            $users, 
            new ProductionOverrideRequestNotification($production)
        );

        return back()->with('success', 'Permintaan ambil alih stok telah dikirim ke Atasan / Admin PO.');
    }

    public function approveOverride(Production $production)
    {
        if (!in_array(auth()->user()->role, ['super_admin', 'atasan', 'admin_po'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk menyetujui ambil alih stok.');
        }

        $production->update(['booking_override' => 'approved']);
        return back()->with('success', 'Permintaan ambil alih stok berhasil disetujui.');
    }

    public function rejectOverride(Production $production)
    {
        if (!in_array(auth()->user()->role, ['super_admin', 'atasan', 'admin_po'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk menolak ambil alih stok.');
        }

        $production->update(['booking_override' => null]);
        return back()->with('success', 'Permintaan ambil alih stok ditolak.');
    }
}
