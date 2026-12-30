<?php

namespace App\Notifications;

use App\Models\PurchaseOrder;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class SpkApprovedNotification extends Notification
{
    use Queueable;

    public $order;

    /**
     * Create a new notification instance.
     */
    public function __construct(PurchaseOrder $order)
    {
        $this->order = $order;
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
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->line('The introduction to the notification.')
            ->action('Notification Action', url('/'))
            ->line('Thank you for using our application!');
    }

    public function toArray(object $notifiable): array
    {
        if (in_array($notifiable->role, ['admin_po', 'super_admin', 'atasan']) || $notifiable->id === $this->order->created_by) {
            return [
                'type' => 'spk_approved',
                'title' => 'PO Telah Di-ACC',
                'message' => "PO #{$this->order->po_number} telah disetujui oleh Atasan.",
                'po_number' => $this->order->po_number,
                'order_id' => $this->order->id,
                'url' => route('po.orders.show', $this->order->id),
            ];
        }

        return [
            'type' => 'spk_approved',
            'title' => 'SPK Telah Turun',
            'message' => "SPK untuk PO #{$this->order->po_number} telah disetujui. Silakan persiapkan produksi dan bahan baku.",
            'po_number' => $this->order->po_number,
            'order_id' => $this->order->id,
            'url' => route('po.orders.show', $this->order->id),
        ];
    }
}
