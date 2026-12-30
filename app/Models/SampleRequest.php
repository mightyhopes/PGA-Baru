<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SampleRequest extends Model
{
    protected $fillable = [
        'sample_number',
        'rejected_sample_numbers',
        'dyeing_color_code',
        'buyer_id',
        'buyer_request_date',
        'product_name',
        'material',
        'color',
        'color_standard',
        'style',
        'size',
        'tip_end',
        'status',
        'reject_count',
        'rejection_reason',
        'rejection_history',
        'created_by',
    ];

    protected $casts = [
        'rejected_sample_numbers' => 'array',
        'rejection_history' => 'array',
    ];

    public function buyer()
    {
        return $this->belongsTo(Buyer::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
