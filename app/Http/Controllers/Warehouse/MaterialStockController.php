<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\MaterialStock;
use Inertia\Inertia;

class MaterialStockController extends Controller
{
    public function index()
    {
        $stocks = MaterialStock::with(['material'])
            ->orderByDesc('updated_at')
            ->get();

        $stocks->transform(function ($stock) {
            $category = 'beli_jadi'; // fallback

            if ($stock->material && $stock->material->category === 'alat_kirim' && !str_contains(strtolower($stock->material->name), 'tip end')) {
                $category = 'logistik';
            } else if (strtoupper($stock->color) === 'RAW WHITE' || strtoupper($stock->color) === 'RAW BLACK') {
                $category = 'raw_material';
            } else {
                $latestIn = \App\Models\StockMovement::where('material_id', $stock->material_id)
                    ->where('color', $stock->color)
                    ->where('style', $stock->style)
                    ->whereIn('movement_type', ['receipt', 'dyeing_in', 'production_in'])
                    ->latest()
                    ->first();

                if ($latestIn) {
                    if ($latestIn->movement_type === 'dyeing_in') {
                        $category = 'terima_celup';
                    } elseif ($latestIn->movement_type === 'receipt') {
                        $category = 'beli_jadi';
                    } elseif ($latestIn->movement_type === 'production_in') {
                        $category = 'produksi';
                        
                        $productName = null;
                        
                        if ($latestIn->reference_type === \App\Models\Production::class) {
                            $production = \App\Models\Production::with('purchaseOrderItem.product')->find($latestIn->reference_id);
                            if ($production && $production->purchaseOrderItem && $production->purchaseOrderItem->product) {
                                $productName = $production->purchaseOrderItem->product->name;
                            }
                        } elseif ($latestIn->reference_type === \App\Models\ProductionStep::class) {
                            $step = \App\Models\ProductionStep::with('production.purchaseOrderItem.product')->find($latestIn->reference_id);
                            if ($step && $step->production && $step->production->purchaseOrderItem && $step->production->purchaseOrderItem->product) {
                                $productName = $step->production->purchaseOrderItem->product->name;
                            }
                        } elseif ($latestIn->reference_type === \App\Models\PurchaseOrder::class) {
                            $po = \App\Models\PurchaseOrder::with('items.product')->find($latestIn->reference_id);
                            if ($po) {
                                // Find PO Item that matches color
                                $poItem = $po->items->first(function($item) use ($stock) {
                                    return strtoupper($item->color) === strtoupper($stock->color);
                                }) ?: $po->items->first();
                                
                                if ($poItem && $poItem->product) {
                                    $productName = $poItem->product->name;
                                }
                            }
                        } else {
                            // Fallback if reference_type is null/not set (for old database entries)
                            $production = \App\Models\Production::with('purchaseOrderItem.product')->find($latestIn->reference_id);
                            if ($production && $production->purchaseOrderItem && $production->purchaseOrderItem->product) {
                                $productName = $production->purchaseOrderItem->product->name;
                            }
                        }
                        
                        if ($productName) {
                            if ($stock->material) {
                                $clonedMaterial = clone $stock->material;
                                $clonedMaterial->name = $productName;
                                $clonedMaterial->category = 'Barang Jadi';
                                $stock->setRelation('material', $clonedMaterial);
                            }
                        }
                    }
                }
            }

            $stock->source_category = $category;
            return $stock;
        });

        return Inertia::render('Warehouse/Stocks/Index', [
            'stocks' => $stocks,
        ]);
    }
}