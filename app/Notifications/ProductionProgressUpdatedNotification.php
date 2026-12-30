<?php

namespace App\Notifications;

use App\Models\Production;
use App\Models\ProductionStep;
use Illuminate\Bus\Queueable;

use Illuminate\Notifications\Notification;

class ProductionProgressUpdatedNotification extends Notification
{
    use Queueable;

    public $production;
    public $step;

    /**
     * Create a new notification instance.
     */
    public function __construct(Production $production, ProductionStep $step)
    {
        $this->production = $production;
        $this->step = $step;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $productName = $this->production->purchaseOrderItem->product->name ?? 'Produk';
        
        $isPacking = strtolower($this->step->step_name) === 'packing';
        
        $title = $isPacking 
            ? "Produksi Selesai: SPK {$this->production->spk_number}" 
            : "Update SPK {$this->production->spk_number}";
            
        $message = $isPacking
            ? "Produksi SPK {$this->production->spk_number} ({$productName}) telah selesai dikerjakan dan sekarang siap di-Packing."
            : "SPK {$this->production->spk_number} ({$productName}) telah memasuki tahap {$this->step->step_name}.";

        return [
            'type' => $isPacking ? 'production_completed' : 'production_progress',
            'title' => $title,
            'message' => $message,
            'production_id' => $this->production->id,
            'url' => route('production.index'), // Provide link to production index or show
        ];
    }
}
