<?php

namespace App\Notifications;

use App\Models\Production;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ProductionToleranceExceededNotification extends Notification
{
    use Queueable;

    public $production;
    public $materialName;
    public $missingQty;
    public $unit;

    public function __construct(Production $production, string $materialName, float $missingQty, string $unit)
    {
        $this->production = $production;
        $this->materialName = $materialName;
        $this->missingQty = $missingQty;
        $this->unit = $unit;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $productName = $this->production->purchaseOrderItem->product->name ?? 'Produk';
        return [
            'type' => 'production_tolerance_exceeded',
            'title' => "⚠️ Toleransi Penyusutan Dilampaui: SPK {$this->production->spk_number}",
            'message' => "Produksi SPK {$this->production->spk_number} ({$productName}) telah dijalankan meskipun melebihi batas toleransi penyusutan untuk bahan {$this->materialName} (Kurang {$this->missingQty} {$this->unit}).",
            'production_id' => $this->production->id,
            'url' => route('production.show', $this->production->id),
        ];
    }
}
