<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use Inertia\Inertia;

class SpkController extends Controller
{
    public function index()
    {
        $query = PurchaseOrder::with(['buyer', 'creator', 'items.product', 'materials.material', 'documents' => function ($q) {
                $q->where('type', 'spk');
            }])
            ->whereIn('status', ['approved', 'in_production']);

        if (request('search')) {
            $search = request('search');
            $query->where(function($q) use ($search) {
                $q->where('po_number', 'like', "%{$search}%")
                  ->orWhereHas('documents', function($docQuery) use ($search) {
                      $docQuery->where('type', 'spk')->where('document_number', 'like', "%{$search}%");
                  });
            });
        }

        if (request('status')) {
            $query->where('status', request('status'));
        }

        $orders = $query->latest()
            ->paginate(5)
            ->onEachSide(1)
            ->withQueryString();

        return Inertia::render('Warehouse/SpkList', [
            'orders' => $orders,
            'filters' => request()->only(['search', 'status'])
        ]);
    }
}
