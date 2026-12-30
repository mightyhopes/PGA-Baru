<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\DyeingOrder;
use App\Models\MaterialReceipt;
use App\Models\MaterialStock;
use App\Models\StockMovement;
use Inertia\Inertia;

class WarehouseDashboardController extends Controller
{
    public function index()
    {
        $period = request('period', 'all_time');
        $startDate = null;
        $endDate = now();

        if ($period === '7_days') {
            $startDate = now()->subDays(7);
        } elseif ($period === '30_days') {
            $startDate = now()->subDays(30);
        } elseif ($period === 'this_month') {
            $startDate = now()->startOfMonth();
        } elseif ($period === 'custom') {
            $startDate = request('start_date') ? \Carbon\Carbon::parse(request('start_date'))->startOfDay() : null;
            $endDate = request('end_date') ? \Carbon\Carbon::parse(request('end_date'))->endOfDay() : now();
        }

        $trendQuery = \DB::table('stock_movements')
            ->selectRaw('DATE(created_at) as date')
            ->selectRaw('SUM(CASE WHEN movement_type IN ("receipt", "dyeing_in", "production_in", "production_return") THEN qty ELSE 0 END) as qty_in')
            ->selectRaw('SUM(CASE WHEN movement_type IN ("dyeing_out", "loss", "production_out") THEN qty ELSE 0 END) as qty_out');
            
        if ($startDate) {
            $trendQuery->whereBetween('created_at', [$startDate, $endDate]);
        } else {
            $trendQuery->where('created_at', '>=', now()->subDays(7)); // Default trend to 7 days if all_time
        }
        
        $trendData = $trendQuery->groupBy('date')->orderBy('date')->get();

        $compositionData = \DB::table('material_stocks')
            ->join('materials', 'material_stocks.material_id', '=', 'materials.id')
            ->selectRaw('materials.name')
            ->selectRaw('SUM(material_stocks.qty) as total')
            ->whereNull('materials.deleted_at')
            ->groupBy('materials.id', 'materials.name')
            ->orderByDesc('total')
            ->limit(5)
            ->get();

        // Shrinkage calculations
        $shrinkageQuery = \DB::table('dyeing_receipt_items')
            ->join('dyeing_receipts', 'dyeing_receipt_items.dyeing_receipt_id', '=', 'dyeing_receipts.id');
        if ($startDate) {
            $shrinkageQuery->whereBetween('dyeing_receipts.created_at', [$startDate, $endDate]);
        }
        $totalShrinkage = (float) $shrinkageQuery->sum('dyeing_receipt_items.qty_loss');

        $shrinkageByPartnerQuery = \DB::table('dyeing_receipt_items')
            ->join('dyeing_receipts', 'dyeing_receipt_items.dyeing_receipt_id', '=', 'dyeing_receipts.id')
            ->join('dyeing_orders', 'dyeing_receipts.dyeing_order_id', '=', 'dyeing_orders.id')
            ->join('suppliers', 'dyeing_orders.supplier_id', '=', 'suppliers.id')
            ->selectRaw('suppliers.name')
            ->selectRaw('SUM(dyeing_receipt_items.qty_loss) as total_loss')
            ->whereNull('suppliers.deleted_at');
        if ($startDate) {
            $shrinkageByPartnerQuery->whereBetween('dyeing_receipts.created_at', [$startDate, $endDate]);
        }
        $shrinkageByPartner = $shrinkageByPartnerQuery->groupBy('suppliers.id', 'suppliers.name')
            ->having('total_loss', '>', 0)
            ->orderByDesc('total_loss')
            ->get();

        $shrinkageByMaterialQuery = \DB::table('dyeing_receipt_items')
            ->join('dyeing_receipts', 'dyeing_receipt_items.dyeing_receipt_id', '=', 'dyeing_receipts.id')
            ->join('dyeing_order_items', 'dyeing_receipt_items.dyeing_order_item_id', '=', 'dyeing_order_items.id')
            ->join('materials', 'dyeing_order_items.material_id', '=', 'materials.id')
            ->selectRaw('materials.name')
            ->selectRaw('SUM(dyeing_receipt_items.qty_loss) as total_loss')
            ->whereNull('materials.deleted_at');
        if ($startDate) {
            $shrinkageByMaterialQuery->whereBetween('dyeing_receipts.created_at', [$startDate, $endDate]);
        }
        $shrinkageByMaterial = $shrinkageByMaterialQuery->groupBy('materials.id', 'materials.name')
            ->having('total_loss', '>', 0)
            ->orderByDesc('total_loss')
            ->limit(10)
            ->get();

        // Production rejects calculations
        $rejectQuery = \App\Models\ProductionStep::query();
        if ($startDate) {
            $rejectQuery->whereBetween('processed_at', [$startDate, $endDate]);
        }
        $totalRejects = (float) $rejectQuery->sum('reject_qty');

        return Inertia::render('Warehouse/Dashboard', [
            'filters' => [
                'period' => $period,
                'start_date' => request('start_date'),
                'end_date' => request('end_date'),
            ],
            'trendData' => $trendData,
            'compositionData' => $compositionData,
            'summary' => [
                'total_stock_items' => MaterialStock::count(),
                'total_receipts' => $startDate ? MaterialReceipt::whereBetween('created_at', [$startDate, $endDate])->count() : MaterialReceipt::count(),
                'dyeing_sent' => $startDate ? DyeingOrder::where('status', 'sent')->whereBetween('created_at', [$startDate, $endDate])->count() : DyeingOrder::where('status', 'sent')->count(),
                'dyeing_completed' => $startDate ? DyeingOrder::where('status', 'completed')->whereBetween('created_at', [$startDate, $endDate])->count() : DyeingOrder::where('status', 'completed')->count(),
                'total_stock_weight' => (float) MaterialStock::sum('qty'),
                'total_received_weight' => (float) ($startDate ? MaterialReceipt::whereBetween('created_at', [$startDate, $endDate])->sum('qty') : MaterialReceipt::sum('qty')),
                'total_shrinkage' => $totalShrinkage,
                'total_rejects' => $totalRejects,
            ],
            'shrinkageByPartner' => $shrinkageByPartner,
            'shrinkageByMaterial' => $shrinkageByMaterial,
            'allStocks' => MaterialStock::with(['material'])
                ->orderByDesc('qty')
                ->get(),
            'latestMovements' => StockMovement::with(['material'])
                ->latest()
                ->limit(5)
                ->get(),
            'activeDyeingOrders' => DyeingOrder::with(['items.material', 'supplier'])
                ->where('status', 'sent')
                ->latest()
                ->limit(5)
                ->get(),
        ]);
    }
}