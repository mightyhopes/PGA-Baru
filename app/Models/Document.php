<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    protected $fillable = [
        'purchase_order_id',
        'type',
        'document_number',
        'content',
        'status',
    ];

    protected $casts = [
        'content' => 'array',
    ];

    public function purchaseOrder()
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function isLocked(): bool
    {
        return $this->status === 'locked';
    }
}
