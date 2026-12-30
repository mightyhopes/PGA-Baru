<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseOrderItemSize extends Model
{
    use HasFactory;

    protected $fillable = [
        'purchase_order_item_id',
        'size',
        'qty',
        'price_per_unit',
        'total_price',
    ];

    protected $casts = [
        'qty' => 'decimal:2',
        'price_per_unit' => 'decimal:4',
        'total_price' => 'decimal:4',
    ];

    public function item()
    {
        return $this->belongsTo(PurchaseOrderItem::class, 'purchase_order_item_id');
    }
}
