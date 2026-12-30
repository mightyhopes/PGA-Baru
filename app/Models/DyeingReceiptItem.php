<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DyeingReceiptItem extends Model
{
    protected $fillable = [
        'dyeing_receipt_id',
        'dyeing_order_item_id',
        'qty_received',
        'qty_loss',
        'qty_rejected',
    ];

    protected $casts = [
        'qty_received' => 'decimal:2',
        'qty_loss' => 'decimal:2',
        'qty_rejected' => 'decimal:2',
    ];

    public function receipt()
    {
        return $this->belongsTo(DyeingReceipt::class, 'dyeing_receipt_id');
    }

    public function orderItem()
    {
        return $this->belongsTo(DyeingOrderItem::class, 'dyeing_order_item_id');
    }

    public function reprocessOrders()
    {
        return $this->hasMany(DyeingOrder::class, 'reject_receipt_item_id');
    }
}
