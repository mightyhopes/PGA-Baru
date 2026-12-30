<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialReceipt extends Model
{
    protected $fillable = [
        'receipt_number',
        'received_type',
        'supplier_id',
        'material_id',
        'color',
        'style',
        'qty',
        'unit',
        'receipt_date',
        'note',
        'created_by',
    ];

    protected $casts = [
        'receipt_date' => 'date',
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class)->withTrashed();
    }

    public function material()
    {
        return $this->belongsTo(Material::class)->withTrashed();
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}