<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\PurchaseOrder;
use App\Models\DeliveryOrder;
use App\Models\DyeingOrder;
use App\Models\Production;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Display the generic dashboard portal.
     */
    public function index()
    {
        $user = auth()->user();

        // Redirect admin gudang langsung ke modul gudang tanpa lewat portal
        if ($user && $user->role === 'admin_gudang') {
            return redirect()->route('warehouse.dashboard');
        }

        // Redirect admin PO langsung ke daftar PO tanpa lewat portal
        if ($user && in_array($user->role, ['admin_po'])) {
            return redirect()->route('po.orders.index');
        }

        // Redirect finance langsung ke modul finansial tanpa lewat portal
        if ($user && $user->role === 'finance') {
            return redirect()->route('finance.dashboard');
        }

        // Mengambil statistik riil untuk dashboard
        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();
        $startOfLastMonth = $now->copy()->subMonth()->startOfMonth();
        $endOfLastMonth = $now->copy()->subMonth()->endOfMonth();

        // 1. Total PO Aktif (Sedang Berjalan / Belum Selesai)
        $activePo = PurchaseOrder::whereNotIn('status', ['completed', 'cancelled', 'draft'])->count();
            
        // Menghitung PO baru bulan ini sebagai info tambahan
        $newPoThisMonth = PurchaseOrder::whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)
            ->count();

        // 2. PO Menunggu Persetujuan
        $pendingApproval = PurchaseOrder::where('status', 'pending_approval')->count();

        // 3. Surat Jalan Diterbitkan (Bulan ini)
        $sjThisMonth = DeliveryOrder::whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)
            ->count();
            
        $sjLastMonth = DeliveryOrder::whereBetween('created_at', [$startOfLastMonth, $endOfLastMonth])->count();
        $sjTrend = $sjThisMonth - $sjLastMonth;

        // 4. Order Celup (Makloon) Berjalan
        $activeDyeing = DyeingOrder::where('status', 'sent')->count();

        // 5. SPK Produksi Berjalan
        $activeProduction = Production::where('status', 'in_progress')->count();

        // 6. Total PO Selesai (Bulan ini)
        $completedPoThisMonth = PurchaseOrder::where('status', 'completed')
            ->whereMonth('updated_at', $now->month)
            ->whereYear('updated_at', $now->year)
            ->count();

        $stats = [
            'active_po' => [
                'value' => $activePo,
                'trend_label' => $newPoThisMonth . ' PO baru bln ini',
            ],
            'pending_approval' => [
                'value' => $pendingApproval,
            ],
            'delivery_orders' => [
                'value' => $sjThisMonth,
                'trend' => $sjTrend,
                'trend_label' => ($sjTrend >= 0 ? '+' : '') . $sjTrend . ' dr bln lalu',
            ],
            'active_dyeing' => [
                'value' => $activeDyeing,
            ],
            'active_production' => [
                'value' => $activeProduction,
            ],
            'completed_po' => [
                'value' => $completedPoThisMonth,
            ]
        ];

        return Inertia::render('Dashboard', [
            'stats' => $stats
        ]);
    }
}
