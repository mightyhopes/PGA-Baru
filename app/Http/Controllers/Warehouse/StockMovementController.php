<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\StockMovement;
use Inertia\Inertia;

class StockMovementController extends Controller
{
    public function index()
    {
        return Inertia::render('Warehouse/StockMovements/Index', [
            'movements' => StockMovement::with([
                'material', 
                'creator', 
                'reference' => function ($morphTo) {
                    $morphTo->morphWith([
                        \App\Models\MaterialReceipt::class => ['supplier'],
                        \App\Models\DyeingOrder::class => ['supplier'],
                        \App\Models\DyeingReceipt::class => ['dyeingOrder.supplier'],
                    ]);
                }
            ])
                ->latest()
                ->paginate(20),
        ]);
    }
}