<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionStep extends Model
{
    protected $fillable = [
        'production_id',
        'step_name',
        'step_order',
        'lot_number',
        'status',
        'input_qty',
        'output_qty',
        'loss_qty',
        'reject_qty',
        'reject_reason',
        'unit',
        'loss_reason',
        'notes',
        'processed_by',
        'processed_at',
    ];

    protected $casts = [
        'input_qty' => 'decimal:2',
        'output_qty' => 'decimal:2',
        'loss_qty' => 'decimal:2',
        'reject_qty' => 'decimal:2',
        'processed_at' => 'datetime',
    ];

    protected static function booted()
    {
        static::saving(function ($step) {
            if ($step->input_qty !== null && $step->output_qty !== null) {
                $step->loss_qty = $step->input_qty - $step->output_qty;
            }
            
            // Auto update status if not pending and qty is filled
            if ($step->status === 'pending' && $step->input_qty !== null) {
                $step->status = 'in_progress';
            }
            if ($step->status === 'in_progress' && $step->output_qty !== null) {
                $step->status = 'completed';
            }
        });
    }

    public function production(): BelongsTo
    {
        return $this->belongsTo(Production::class);
    }

    public function processedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'processed_by');
    }

    public function stepMaterials()
    {
        return $this->hasMany(ProductionStepMaterial::class);
    }
}
