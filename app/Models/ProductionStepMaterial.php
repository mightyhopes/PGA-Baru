<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionStepMaterial extends Model
{
    protected $fillable = [
        'production_step_id',
        'material_id',
        'color',
        'input_qty',
        'output_qty',
        'loss',
        'unit',
    ];

    protected $casts = [
        'input_qty' => 'decimal:2',
        'output_qty' => 'decimal:2',
        'loss' => 'decimal:2',
    ];

    public function step(): BelongsTo
    {
        return $this->belongsTo(ProductionStep::class, 'production_step_id');
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }
}
