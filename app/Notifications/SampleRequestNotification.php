<?php

namespace App\Notifications;

use App\Models\SampleRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class SampleRequestNotification extends Notification
{
    use Queueable;

    public $sample;
    public $type; // 'new', 'start_process', or 'revised'

    /**
     * Create a new notification instance.
     */
    public function __construct(SampleRequest $sample, string $type = 'new')
    {
        $this->sample = $sample;
        $this->type = $type;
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
        $numStr = $this->sample->sample_number ? " #{$this->sample->sample_number}" : "";

        if ($this->type === 'revised') {
            $title = 'Revisi Request Sampel';
            $message = "Sampel{$numStr} ({$this->sample->product_name}) ditolak/direvisi. Harap mulai proses revisi sampel.";
        } elseif ($this->type === 'start_process') {
            $title = 'Mulai Proses Sampel';
            $message = "Status sampel{$numStr} ({$this->sample->product_name}) diubah menjadi Sedang Proses. Silakan mulai proses pengerjaan.";
        } else {
            $title = 'Request Sampel Baru';
            $message = "Permintaan sampel baru{$numStr} ({$this->sample->product_name}) telah dibuat. Harap mulai proses sampel.";
        }

        return [
            'type' => 'sample_request',
            'title' => $title,
            'message' => $message,
            'sample_id' => $this->sample->id,
            'url' => route('samples.index'),
        ];
    }
}
