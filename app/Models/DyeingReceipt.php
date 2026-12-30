<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DyeingReceipt extends Model
{
    protected $fillable = [
        'dyeing_order_id',
        'received_date',
        'note',
        'created_by',
    ];

    protected $casts = [
        'received_date' => 'date',
    ];

    public function dyeingOrder()
    {
        return $this->belongsTo(DyeingOrder::class);
    }

    /**
     * Receipt items (detail rows).
     */
    public function items()
    {
        return $this->hasMany(DyeingReceiptItem::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}