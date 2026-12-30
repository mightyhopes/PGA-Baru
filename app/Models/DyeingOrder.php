<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DyeingOrder extends Model
{
    protected $fillable = [
        'parent_id',
        'dyeing_number',
        'supplier_id',
        'purchase_order_id',
        'reject_receipt_item_id',
        'sent_date',
        'term_of_payment',
        'has_ppn',
        'status',
        'note',
        'created_by',
        'payment_status',
        'paid_at',
    ];

    protected $casts = [
        'sent_date' => 'date',
        'paid_at' => 'datetime',
    ];

    public function parent()
    {
        return $this->belongsTo(DyeingOrder::class, 'parent_id');
    }

    public function subOrders()
    {
        return $this->hasMany(DyeingOrder::class, 'parent_id');
    }

    public function supplier()
    {
        return $this->belongsTo(Supplier::class)->withTrashed();
    }

    public function purchaseOrder()
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    /**
     * Items (detail rows) for this dyeing order.
     */
    public function items()
    {
        return $this->hasMany(DyeingOrderItem::class);
    }

    public function receipts()
    {
        return $this->hasMany(DyeingReceipt::class);
    }

    public function rejectedReceiptItem()
    {
        return $this->belongsTo(DyeingReceiptItem::class, 'reject_receipt_item_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}