<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OutgoingOrder extends Model
{
    protected $fillable = [
        'parent_id',
        'order_number',
        'supplier_id',
        'reject_receipt_item_id',
        'order_date',
        'term_of_payment',
        'currency',
        'has_ppn',
        'status',
        'note',
        'created_by',
        'payment_status',
        'paid_at',
    ];

    protected $casts = [
        'order_date' => 'date',
        'paid_at' => 'datetime',
        'has_ppn' => 'boolean',
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class)->withTrashed();
    }

    public function items()
    {
        return $this->hasMany(OutgoingOrderItem::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public static function generateOrderNumber()
    {
        $prefix = 'PFT-'; // PO Supplier
        $date = now()->format('ym');
        
        $latest = self::where('order_number', 'like', "{$prefix}{$date}%")
            ->orderBy('order_number', 'desc')
            ->first();

        if ($latest) {
            $sequence = (int) substr($latest->order_number, -3);
            $nextSequence = str_pad($sequence + 1, 3, '0', STR_PAD_LEFT);
        } else {
            $nextSequence = '001';
        }

        return "{$prefix}{$date}{$nextSequence}";
    }
    public function parent()
    {
        return $this->belongsTo(OutgoingOrder::class, 'parent_id');
    }

    public function subOrders()
    {
        return $this->hasMany(OutgoingOrder::class, 'parent_id');
    }

    public function receipts()
    {
        return $this->hasMany(MaterialReceipt::class, 'receipt_number', 'order_number');
    }

    public function rejectedReceiptItem()
    {
        return $this->belongsTo(MaterialReceipt::class, 'reject_receipt_item_id');
    }
}
