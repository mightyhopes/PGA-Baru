<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\Material;
use App\Services\StockService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

use App\Models\MaterialStock;

class LogisticUsageController extends Controller
{
    public function create(StockService $stockService)
    {
        $materials = MaterialStock::with('material')
            ->whereHas('material', function ($q) {
                $q->where('category', 'alat_kirim');
            })
            ->where('qty', '>', 0)
            ->get()
            ->map(function ($stock) {
                $material = $stock->material;
                return [
                    'id' => $stock->id,
                    'material_id' => $stock->material_id,
                    'name' => $material->name,
                    'specification' => $material->specification,
                    'color' => $stock->color,
                    'style' => $stock->style,
                    'unit' => $stock->unit ?? 'pcs',
                    'stock_physical' => $stock->qty,
                ];
            });

        return Inertia::render('Warehouse/LogisticUsages/Create', [
            'materials' => $materials,
        ]);
    }

    public function store(Request $request, StockService $stockService)
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.stock_id' => ['required', 'exists:material_stocks,id'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.notes' => ['nullable', 'string', 'max:500'],
            'usage_date' => ['required', 'date', 'before_or_equal:today'],
        ]);

        DB::transaction(function () use ($validated, $stockService) {
            foreach ($validated['items'] as $index => $item) {
                $stock = MaterialStock::with('material')->findOrFail($item['stock_id']);
                $material = $stock->material;
                $qty = (float) $item['qty'];

                if ($material->category !== 'alat_kirim') {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        "items.{$index}.stock_id" => "Material {$material->name} bukan merupakan bahan logistik.",
                    ]);
                }

                if ($qty > $stock->qty) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        "items.{$index}.qty" => "Stok fisik {$material->name} tidak mencukupi. Diminta: {$qty}, Tersedia: {$stock->qty}.",
                    ]);
                }

                $desc = "Pemakaian Logistik";
                if (!empty($item['notes'])) {
                    $desc .= ": " . $item['notes'];
                }
                
                if ($validated['usage_date'] !== now()->format('Y-m-d')) {
                    $desc .= " (Tgl: " . $validated['usage_date'] . ")";
                }

                $stockService->reduceStock(
                    materialId: $material->id,
                    color: $stock->color,
                    qty: $qty,
                    unit: $stock->unit ?? 'pcs',
                    movementType: 'adjustment',
                    referenceType: null,
                    referenceId: null,
                    description: $desc,
                    userId: auth()->id(),
                    style: $stock->style
                );
            }
        });

        return redirect()->route('warehouse.operations')->with('success', 'Pemakaian logistik berhasil dicatat.');
    }
}
