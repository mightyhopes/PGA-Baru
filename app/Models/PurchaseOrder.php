<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class PurchaseOrder extends Model
{
    protected $fillable = [
        'po_number',
        'po_sequence',
        'buyer_id',
        'order_date',
        'delivery_date',
        'status',
        'total_amount',
        'currency',
        'is_ppn',
        'note',
        'delivery_to',
        'revision_note',
        'created_by',
        'approved_by',
        'submitted_at',
        'approved_at',
        'revision_request_reason',
        'revision_requested_at',
        'pi_payment_status',
        'pi_paid_at',
        'pi_approved_by_finance',
        'pi_approved_at',
    ];

    protected $casts = [
        'order_date' => 'date',
        'delivery_date' => 'date',
        'total_amount' => 'decimal:4',
        'is_ppn' => 'boolean',
        'submitted_at' => 'datetime',
        'approved_at' => 'datetime',
        'revision_requested_at' => 'datetime',
        'pi_paid_at' => 'datetime',
        'pi_approved_by_finance' => 'boolean',
        'pi_approved_at' => 'datetime',
    ];

    /* ─── Relationships ─── */

    public function buyer()
    {
        return $this->belongsTo(Buyer::class)->withTrashed();
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function deliveryOrders()
    {
        return $this->hasMany(DeliveryOrder::class);
    }

    public function materials()
    {
        return $this->hasMany(PurchaseOrderMaterial::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class);
    }

    public function dyeingOrders()
    {
        return $this->hasMany(DyeingOrder::class);
    }

    /* ─── Helpers ─── */

    public function isEditable(?User $user = null): bool
    {
        if ($user && $user->role === 'super_admin') return true;
        return in_array($this->status, ['draft', 'submitted', 'revision']);
    }

    public function isDeletable(?User $user = null): bool
    {
        if ($user && $user->role === 'super_admin') return true;
        return in_array($this->status, ['draft', 'submitted']);
    }
}
