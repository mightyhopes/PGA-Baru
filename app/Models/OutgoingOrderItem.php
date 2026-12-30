<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OutgoingOrderItem extends Model
{
    protected $fillable = [
        'outgoing_order_id',
        'material_id',
        'style',
        'type_variant',
        'color_variant',
        'size',
        'size_unit',
        'qty',
        'received_qty',
        'price_per_unit',
        'total_price',
        'unit',
    ];

    protected $casts = [
        'qty' => 'decimal:2',
        'price_per_unit' => 'decimal:2',
        'total_price' => 'decimal:2',
    ];

    public function order()
    {
        return $this->belongsTo(OutgoingOrder::class, 'outgoing_order_id');
    }

    public function material()
    {
        return $this->belongsTo(Material::class)->withTrashed();
    }
}
