<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DeliveryOrderItem extends Model
{
    protected $fillable = [
        'delivery_order_id',
        'purchase_order_item_id',
        'delivered_qty',
        'delivered_qty_buyer',
        'is_final',
        'package_qty',
    ];

    protected $casts = [
        'delivered_qty' => 'decimal:2',
        'delivered_qty_buyer' => 'decimal:2',
        'is_final' => 'boolean',
        'package_qty' => 'integer',
    ];

    public function deliveryOrder(): BelongsTo
    {
        return $this->belongsTo(DeliveryOrder::class);
    }

    public function purchaseOrderItem(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrderItem::class);
    }
}
