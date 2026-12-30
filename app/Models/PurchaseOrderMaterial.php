<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PurchaseOrderMaterial extends Model
{
    protected $fillable = [
        'purchase_order_id',
        'purchase_order_item_id',
        'material_id',
        'color',
        'qty_needed',
        'qty_issued',
        'unit',
    ];

    protected $casts = [
        'qty_needed' => 'decimal:2',
        'qty_issued' => 'decimal:2',
    ];

    public function purchaseOrder()
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function item()
    {
        return $this->belongsTo(PurchaseOrderItem::class, 'purchase_order_item_id');
    }

    public function material()
    {
        return $this->belongsTo(Material::class)->withTrashed();
    }
}
