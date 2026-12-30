<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Production extends Model
{
    protected $fillable = [
        'purchase_order_item_id',
        'spk_number',
        'target_qty',
        'target_qty_kg',
        'route_type',
        'status',
        'material_issued_at',
        'material_issued_by',
        'booking_override',
    ];

    protected $casts = [
        'target_qty' => 'decimal:2',
        'target_qty_kg' => 'decimal:2',
        'material_issued_at' => 'datetime',
    ];

    public function purchaseOrderItem(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrderItem::class);
    }

    public function steps(): HasMany
    {
        return $this->hasMany(ProductionStep::class)->orderBy('lot_number')->orderBy('step_order');
    }

    public function issuedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'material_issued_by');
    }

    public function generateRouteSteps()
    {
        $steps = [];
        
        // Ambil nama produk dari relasi
        $productName = strtolower($this->purchaseOrderItem->product->name ?? '');

        // Logika cerdas: Tentukan apakah produk butuh Tip End / Potong.
        // Jika nama produk mengandung unsur drawcord atau tip, maka butuh dipotong.
        $needsTipping = str_contains($productName, 'drawcord') || 
                        str_contains($productName, 'tip') || 
                        str_contains($productName, 'plastik') || 
                        str_contains($productName, 'besi');

        if ($needsTipping) {
            // Rute 1: Butuh Potong / Tip End (Biasanya Drawcord)
            $steps = [
                ['name' => 'Spinning', 'order' => 1],
                ['name' => 'Rajut/Mesin', 'order' => 2],
                ['name' => 'Potong (Tip End)', 'order' => 3],
                ['name' => 'Packing', 'order' => 4],
            ];
        } else {
            // Rute 2: Produksi Langsung (Elastic, Webbing, Herringbone)
            $steps = [
                ['name' => 'Spinning', 'order' => 1],
                ['name' => 'Rajut/Mesin', 'order' => 2],
                ['name' => 'Packing', 'order' => 3],
            ];
        }

        foreach ($steps as $index => $step) {
            $isFirstStep = ($index === 0);
            $this->steps()->create([
                'step_name' => $step['name'],
                'step_order' => $step['order'],
                'status' => 'pending',
                'input_qty' => null, // Will be filled when production is started
                'unit' => $this->purchaseOrderItem->unit ?? 'kg',
            ]);
        }
    }
}
