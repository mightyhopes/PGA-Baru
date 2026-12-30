<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class FinanceTransaction extends Model
{
    protected $fillable = [
        'transaction_number',
        'type',
        'amount',
        'transaction_date',
        'category',
        'reference_type',
        'reference_id',
        'description',
        'created_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'transaction_date' => 'date',
    ];

    /**
     * Relationship to the user who created this transaction.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Polymorphic relation to referenced document (e.g. DeliveryOrder, DyeingOrder).
     */
    public function reference(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Generate unique sequential transaction number: FT-YYYYMMDDXXXX
     */
    public static function generateTransactionNumber(): string
    {
        $datePrefix = 'FT-' . now()->format('Ymd');
        
        $lastTx = self::where('transaction_number', 'like', "{$datePrefix}%")
            ->orderBy('transaction_number', 'desc')
            ->first();

        $lastSeq = 0;
        if ($lastTx) {
            // Extract the last 4 digits sequence number
            $lastSeq = (int) substr($lastTx->transaction_number, -4);
        }

        $nextSeq = str_pad($lastSeq + 1, 4, '0', STR_PAD_LEFT);
        return $datePrefix . $nextSeq;
    }
}
