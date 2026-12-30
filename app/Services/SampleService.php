<?php

namespace App\Services;

use App\Models\SampleRequest;
use App\Models\User;
use App\Notifications\SampleRequestNotification;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

class SampleService
{
    /**
     * Generate sample number on dispatch based on CURRENT date (shipping date)
     */
    public function generateSampleNumberOnDispatch(SampleRequest $sample): string
    {
        $today = Carbon::today();
        $datePrefix = $today->format('ymd'); // e.g. 260629
        $fullPrefix = 'PGA-' . $datePrefix . '-';

        return DB::transaction(function () use ($today, $fullPrefix) {
            // Find the highest sequence number for samples shipped today (using sample_number prefix)
            $latestSample = SampleRequest::whereNotNull('sample_number')
                ->where('sample_number', 'like', $fullPrefix . '%')
                ->lockForUpdate()
                ->orderBy('sample_number', 'desc')
                ->first();

            if (!$latestSample) {
                // First sample to be shipped today
                return $fullPrefix . '001';
            }

            // Extract the sequence part and increment
            $lastSequence = (int) substr($latestSample->sample_number, -3);
            $nextSequence = str_pad($lastSequence + 1, 3, '0', STR_PAD_LEFT);

            return $fullPrefix . $nextSequence;
        });
    }

    /**
     * Create sample requests for multiple items and variants
     */
    public function createSampleRequests(array $data, int $userId): void
    {
        $productionUsers = User::where('role', 'produksi')->get();

        foreach ($data['items'] as $item) {
            $sizeValue = $item['size_value'] ?? null;
            $sizeUnit = $item['size_unit'] ?? 'cm';
            $size = $sizeValue ? "{$sizeValue} {$sizeUnit}" : null;
            
            foreach ($item['variants'] as $variant) {
                $sampleData = [
                    'buyer_id' => $data['buyer_id'],
                    'buyer_request_date' => $data['buyer_request_date'] ?? null,
                    'product_name' => $item['product_name'],
                    'material' => $item['material'] ?? null,
                    'size' => $size,
                    'tip_end' => $item['tip_end'] ?? null,
                    'color' => $variant['color'] ?? null,
                    'color_standard' => $variant['color_standard'] ?? null,
                    'style' => $variant['style'] ?? null,
                    'created_by' => $userId,
                    'status' => 'pending',
                    'reject_count' => 0,
                    'sample_number' => null, // Generated on dispatch (shipped)
                ];

                $sample = SampleRequest::create($sampleData);

                // Notify production admin(s)
                Notification::send($productionUsers, new SampleRequestNotification($sample, 'new'));
            }
        }
    }
}
