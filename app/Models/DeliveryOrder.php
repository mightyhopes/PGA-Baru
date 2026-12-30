<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DeliveryOrder extends Model
{
    protected $fillable = [
        'buyer_id',
        'do_sequence',
        'purchase_order_id',
        'do_number',
        'delivery_date',
        'driver_name',
        'license_plate',
        'package_qty',
        'note',
        'created_by',
        'status',
        'revision_note',
        'invoice_number',
        'approver_name',
        'exchange_rate',
        'packing_list_approver',
        'payment_status',
        'paid_at',
        'invoice_approved_by_finance',
        'invoice_approved_at',
        'packing_list_approved_by_finance',
        'packing_list_approved_at',
    ];

    protected $casts = [
        'delivery_date' => 'date',
        'paid_at' => 'datetime',
        'invoice_approved_by_finance' => 'boolean',
        'invoice_approved_at' => 'datetime',
        'packing_list_approved_by_finance' => 'boolean',
        'packing_list_approved_at' => 'datetime',
    ];

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(Buyer::class)->withTrashed();
    }

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(DeliveryOrderItem::class);
    }

    /**
     * Get all unique Purchase Orders associated with this Delivery Order's items.
     */
    public function getPurchaseOrdersAttribute()
    {
        $poIds = $this->items->pluck('purchaseOrderItem.purchase_order_id')->unique()->filter();
        return PurchaseOrder::whereIn('id', $poIds)->get();
    }

    /**
     * Generate a unique global DO sequence bulanan: YYMMXXX
     */
    public static function generateDoSequence(): string
    {
        $year = now()->format('y');
        $month = now()->format('m');
        $yearPrefix = $year;
        $currentPrefix = "{$year}{$month}";

        $lastDo = self::where('do_sequence', 'like', "{$yearPrefix}%")
            ->orderBy('do_sequence', 'desc')
            ->first();

        $lastSeq = ($lastDo && strlen($lastDo->do_sequence) === 7) ? (int) substr($lastDo->do_sequence, 4) : 0;

        do {
            $lastSeq++;
            $nextSeq = str_pad($lastSeq, 3, '0', STR_PAD_LEFT);
            $candidate = "{$currentPrefix}{$nextSeq}";
            $exists = self::where('do_sequence', $candidate)->exists();
        } while ($exists);

        return $candidate;
    }

    /**
     * Generate invoice number format: 0001/PGA/VI/2026
     * Resets sequence every year.
     */
    public static function generateInvoiceNumber(): string
    {
        $year = now()->format('Y');
        $romanMonths = [
            1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV', 5 => 'V', 6 => 'VI',
            7 => 'VII', 8 => 'VIII', 9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII'
        ];
        $romanMonth = $romanMonths[(int) now()->format('n')];

        // Find the last invoice number for this year
        $lastDo = self::whereNotNull('invoice_number')
            ->where('invoice_number', 'like', "%/PGA/%/{$year}")
            ->orderBy('id', 'desc')
            ->first();

        $lastSeq = 0;
        if ($lastDo && preg_match('/^(\d{4})\/PGA\//', $lastDo->invoice_number, $matches)) {
            $lastSeq = (int) $matches[1];
        }

        do {
            $lastSeq++;
            $nextSeq = str_pad($lastSeq, 4, '0', STR_PAD_LEFT);
            $candidate = "{$nextSeq}/PGA/{$romanMonth}/{$year}";
            $exists = self::where('invoice_number', $candidate)->exists();
        } while ($exists);

        return $candidate;
    }
}
