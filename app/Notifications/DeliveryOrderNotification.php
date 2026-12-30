<?php

namespace App\Notifications;

use App\Models\DeliveryOrder;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DeliveryOrderNotification extends Notification
{
    use Queueable;

    public $deliveryOrder;
    public $action;
    public $note;

    public function __construct(DeliveryOrder $deliveryOrder, $action = 'created', $note = null)
    {
        $this->deliveryOrder = $deliveryOrder;
        $this->action = $action;
        $this->note = $note;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $doNumber = $this->deliveryOrder->do_number;
        $poNumber = $this->deliveryOrder->purchaseOrder->po_number ?? '-';
        
        $title = "Surat Jalan {$doNumber}";
        $message = "Surat Jalan untuk PO {$poNumber} telah diperbarui.";
        
        if ($this->action === 'created') {
            $title = "Surat Jalan Baru Menunggu ACC";
            $message = "Surat Jalan {$doNumber} telah dibuat oleh Gudang dan butuh persetujuan Anda.";
        } elseif ($this->action === 'approved') {
            $title = "Surat Jalan Disetujui";
            $message = "Admin PO telah menyetujui Surat Jalan {$doNumber}. Barang siap dikirim.";
        } elseif ($this->action === 'revised') {
            $title = "Surat Jalan Perlu Revisi";
            $message = "Surat Jalan {$doNumber} dikembalikan oleh Admin PO untuk direvisi: {$this->note}";
        }

        return [
            'type' => 'delivery_order',
            'title' => $title,
            'message' => $message,
            'delivery_order_id' => $this->deliveryOrder->id,
            'url' => route('po.delivery-orders.show', $this->deliveryOrder->id),
        ];
    }
}
