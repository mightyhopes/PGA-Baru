<?php

namespace App\Services;

use App\Models\MaterialStock;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class StockService
{
    public function addStock(
        int $materialId,
        ?string $color,
        float $qty,
        string $unit = 'kg',
        string $movementType = 'receipt',
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?string $description = null,
        ?int $userId = null,
        ?string $style = '-'
    ): void {
        DB::transaction(function () use (
            $materialId,
            $color,
            $qty,
            $unit,
            $movementType,
            $referenceType,
            $referenceId,
            $description,
            $userId,
            $style
        ) {
            if ($qty <= 0) {
                throw new RuntimeException('Qty harus lebih dari 0.');
            }

            $stock = MaterialStock::firstOrCreate(
                [
                    'material_id' => $materialId,
                    'color' => $color,
                    'style' => $style ?: '-',
                ],
                [
                    'qty' => 0,
                    'unit' => $unit,
                ]
            );

            $stockBefore = (float) $stock->qty;
            $stockAfter = $stockBefore + $qty;

            $stock->update([
                'qty' => $stockAfter,
                'unit' => $unit,
            ]);

            StockMovement::create([
                'material_id' => $materialId,
                'color' => $color,
                'style' => $style ?: '-',
                'movement_type' => $movementType,
                'qty' => $qty,
                'unit' => $unit,
                'stock_before' => $stockBefore,
                'stock_after' => $stockAfter,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'description' => $description,
                'created_by' => $userId,
            ]);
        });
    }

    public function reduceStock(
        int $materialId,
        ?string $color,
        float $qty,
        string $unit = 'kg',
        string $movementType = 'dyeing_out',
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?string $description = null,
        ?int $userId = null,
        ?string $style = '-'
    ): void {
        DB::transaction(function () use (
            $materialId,
            $color,
            $qty,
            $unit,
            $movementType,
            $referenceType,
            $referenceId,
            $description,
            $userId,
            $style
        ) {
            if ($qty <= 0) {
                throw new RuntimeException('Qty harus lebih dari 0.');
            }

            $stock = MaterialStock::where('material_id', $materialId)
                ->where('color', $color)
                ->where('style', $style ?: '-')
                ->lockForUpdate()
                ->first();

            if (!$stock) {
                throw new RuntimeException('Stok material belum tersedia.');
            }

            if ((float) $stock->qty < $qty) {
                throw new RuntimeException('Stok tidak mencukupi.');
            }

            $stockBefore = (float) $stock->qty;
            $stockAfter = $stockBefore - $qty;

            $stock->update([
                'qty' => $stockAfter,
                'unit' => $unit,
            ]);

            StockMovement::create([
                'material_id' => $materialId,
                'color' => $color,
                'style' => $style ?: '-',
                'movement_type' => $movementType,
                'qty' => $qty,
                'unit' => $unit,
                'stock_before' => $stockBefore,
                'stock_after' => $stockAfter,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'description' => $description,
                'created_by' => $userId,
            ]);
        });
    }

    /**
     * Get stock information: physical, reserved, and available stock.
     *
     * @param int $materialId
     * @param string|null $color
     * @param string|null $style
     * @param int|null $excludePoId Exclude this PO's materials from reserved stock calculation (and lower-priority POs)
     * @return array{physical: float, reserved: float, available: float}
     */
    public function getAvailableStock(int $materialId, ?string $color, ?string $style = '-', ?int $excludePoId = null): array
    {
        $style = $style ?: '-';
        $isDefaultStyle = ($style === '-' || empty($style));

        // 1. Physical Stock
        $physicalQuery = MaterialStock::where('material_id', $materialId)
            ->where('color', $color);

        if ($isDefaultStyle) {
            $physicalQuery->where(function ($q) {
                $q->where('style', '-')
                  ->orWhereNull('style')
                  ->orWhere('style', '');
            });
        } else {
            $physicalQuery->where('style', $style);
        }
        $physical = (float) $physicalQuery->sum('qty');

        // 2. Reserved Stock
        $po = $excludePoId ? \App\Models\PurchaseOrder::find($excludePoId) : null;

        $reservedQuery = \App\Models\PurchaseOrderMaterial::where('material_id', $materialId)
            ->where('color', $color)
            ->whereHas('item', function ($q) use ($style, $isDefaultStyle) {
                if ($isDefaultStyle) {
                    $q->where(function ($sub) {
                        $sub->where('style', '-')
                            ->orWhereNull('style')
                            ->orWhere('style', '');
                    });
                } else {
                    $q->where('style', $style);
                }
                $q->whereHas('production', function ($qp) {
                    $qp->whereIn('status', ['pending', 'in_progress']);
                });
            })
            ->whereRaw('qty_needed > qty_issued');

        if ($po) {
            if ($po->approved_at) {
                // POs with status approved or in_production that were approved before current PO
                $reservedQuery->whereHas('purchaseOrder', function ($q) use ($po) {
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
                // If PO is not approved yet, all approved POs have higher priority
                $reservedQuery->where('purchase_order_id', '!=', $po->id)
                    ->whereHas('purchaseOrder', function ($q) {
                        $q->whereIn('status', ['approved', 'in_production']);
                    });
            }
        } else {
            // General query: all approved/in-progress POs reserve stock
            $reservedQuery->whereHas('purchaseOrder', function ($q) {
                $q->whereIn('status', ['approved', 'in_production']);
            });
        }

        $reserved = (float) $reservedQuery->sum(DB::raw('qty_needed - qty_issued'));

        // 3. Available Stock (Free Stock)
        $available = max(0.0, $physical - $reserved);

        return [
            'physical' => $physical,
            'reserved' => $reserved,
            'available' => $available,
        ];
    }
}