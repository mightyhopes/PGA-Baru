<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StockMovement extends Model
{
    protected $fillable = [
        'material_id',
        'color',
        'style',
        'movement_type',
        'qty',
        'unit',
        'stock_before',
        'stock_after',
        'reference_type',
        'reference_id',
        'description',
        'created_by',
    ];

    public function material()
    {
        return $this->belongsTo(Material::class)->withTrashed();
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function reference()
    {
        return $this->morphTo();
    }
}