<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

class MaterialStock extends Model
{
    protected $fillable = [
        'material_id',
        'color',
        'style',
        'qty',
        'unit',
    ];

    public function material()
    {
        return $this->belongsTo(Material::class)->withTrashed();
    }

    /**
     * Get distinct color values used across all stocks.
     */
    public static function uniqueColors(): Collection
    {
        return static::whereNotNull('color')
            ->where('color', '!=', '')
            ->whereHas('material', function($q) {
                $q->where('category', '!=', 'alat_kirim');
            })
            ->distinct()
            ->orderBy('color')
            ->pluck('color');
    }

    /**
     * Get distinct style values used across all stocks.
     */
    public static function uniqueStyles(): Collection
    {
        return static::whereNotNull('style')
            ->where('style', '!=', '')
            ->where('style', '!=', '-')
            ->whereHas('material', function($q) {
                $q->where('category', '!=', 'alat_kirim');
            })
            ->distinct()
            ->orderBy('style')
            ->pluck('style');
    }

    /**
     * Get stock map grouped by material_id => color => {qty, unit}.
     * Used for frontend stock availability checks.
     */
    public static function stockMap(): Collection
    {
        return static::select('material_id', 'color', 'qty', 'unit')
            ->get()
            ->groupBy('material_id')
            ->map(function ($items) {
                return $items->mapWithKeys(function ($item) {
                    return [$item->color => [
                        'qty' => (float) $item->qty,
                        'unit' => $item->unit,
                    ]];
                });
            });
    }
}