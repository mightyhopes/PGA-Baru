<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseOrderItem extends Model
{
    protected $fillable = [
        'purchase_order_id',
        'product_id',
        'description',
        'style',
        'size',
        'color',
        'tip_end',
        'qty',
        'qty_kg',
        'is_delivery_completed',
        'unit',
        'price_per_unit',
        'total_price',
    ];

    protected $casts = [
        'qty' => 'decimal:2',
        'qty_kg' => 'decimal:2',
        'is_delivery_completed' => 'boolean',
        'price_per_unit' => 'decimal:4',
        'total_price' => 'decimal:4',
    ];

    public function purchaseOrder()
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    public function materials(): HasMany
    {
        return $this->hasMany(PurchaseOrderMaterial::class);
    }

    public function sizes(): HasMany
    {
        return $this->hasMany(PurchaseOrderItemSize::class);
    }

    public function deliveryOrderItems(): HasMany
    {
        return $this->hasMany(DeliveryOrderItem::class);
    }

    public function production()
    {
        return $this->hasOne(Production::class);
    }
}
