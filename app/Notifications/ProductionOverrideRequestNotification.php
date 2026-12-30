<?php

namespace App\Notifications;

use App\Models\Production;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ProductionOverrideRequestNotification extends Notification
{
    use Queueable;

    public $production;

    public function __construct(Production $production)
    {
        $this->production = $production;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $productName = $this->production->purchaseOrderItem->product->name ?? 'Produk';
        return [
            'type' => 'production_override_request',
            'title' => "Permintaan Ambil Alih Stok: SPK {$this->production->spk_number}",
            'message' => "Operator produksi meminta persetujuan untuk mengambil alih booking stok pada SPK {$this->production->spk_number} ({$productName}).",
            'production_id' => $this->production->id,
            'url' => route('production.show', $this->production->id),
        ];
    }
}
