<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class FinanceApprovalNeededNotification extends Notification
{
    use Queueable;

    public $model;
    public $type; // 'proforma_invoice' or 'invoice_packing_list'

    /**
     * Create a new notification instance.
     */
    public function __construct($model, string $type)
    {
        $this->model = $model;
        $this->type = $type;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        if ($this->type === 'proforma_invoice') {
            return [
                'type' => 'finance_approval_needed',
                'title' => 'Proforma Invoice Menunggu ACC',
                'message' => "Proforma Invoice untuk PO #{$this->model->po_number} menunggu persetujuan finansial Anda.",
                'po_number' => $this->model->po_number,
                'order_id' => $this->model->id,
                'url' => route('po.orders.show', $this->model->id),
            ];
        }

        return [
            'type' => 'finance_approval_needed',
            'title' => 'Invoice & Packing List Menunggu ACC',
            'message' => "Invoice & Packing List untuk Surat Jalan #{$this->model->do_number} menunggu persetujuan finansial Anda.",
            'do_number' => $this->model->do_number,
            'delivery_order_id' => $this->model->id,
            'url' => route('po.delivery-orders.show', $this->model->id),
        ];
    }
}
