<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DyeingOrderItem extends Model
{
    protected $fillable = [
        'dyeing_order_id',
        'material_id',
        'original_color',
        'target_color',
        'target_color_code',
        'target_style',
        'qty_sent',
        'price_per_kg',
        'total_price',
        'unit',
    ];

    protected $casts = [
        'qty_sent' => 'decimal:2',
    ];

    public function order()
    {
        return $this->belongsTo(DyeingOrder::class, 'dyeing_order_id');
    }

    public function material()
    {
        return $this->belongsTo(Material::class)->withTrashed();
    }

    public function receiptItems()
    {
        return $this->hasMany(DyeingReceiptItem::class);
    }
}
