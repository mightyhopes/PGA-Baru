<?php

namespace App\Services;

use App\Models\OutgoingOrder;
use App\Models\MaterialReceipt;
use Illuminate\Support\Facades\DB;

class OutgoingOrderService
{
    /**
     * Generate a unique sequential return PO number: e.g. PFT-2607001-R1
     */
    public function generateReturnNumber(string $parentOrderNumber): string
    {
        // Strip any existing -R suffix
        $baseNumber = preg_replace('/-R\d*$/', '', $parentOrderNumber);
        
        $rCount = OutgoingOrder::where('order_number', 'like', $baseNumber . '-R%')
            ->lockForUpdate()
            ->count();
            
        $suffix = $rCount > 0 ? '-R' . ($rCount + 1) : '-R';
        return $baseNumber . $suffix;
    }

    /**
     * Recalculate received_qty for each item of a PO based on material_receipts.
     */
    public function recalculateReceivedQty(OutgoingOrder $order): void
    {
        $order->load('items');
        
        foreach ($order->items as $item) {
            // Calculate total qty received from material_receipts
            $totalReceived = MaterialReceipt::where('receipt_number', $order->order_number)
                ->where('material_id', $item->material_id)
                ->sum('qty');
            
            // Subtract any qty that was rejected (returned) in this PO's receipts
            $totalRejected = MaterialReceipt::where('receipt_number', $order->order_number)
                ->where('material_id', $item->material_id)
                ->sum('qty_rejected');
                
            // Total net received
            $netReceived = max(0, $totalReceived - $totalRejected);
            
            $item->update(['received_qty' => $netReceived]);
        }
    }

    /**
     * Determine and update the status of the Outgoing Order based on fulfillment.
     */
    public function syncFulfillmentStatus(OutgoingOrder $primaryOrder): void
    {
        // Get the parent order to ensure we sync the entire tree if needed
        $parentOrder = $primaryOrder->parent_id 
            ? OutgoingOrder::find($primaryOrder->parent_id) 
            : $primaryOrder;

        if (!$parentOrder) {
            return;
        }

        // Get all related orders (parent + sub orders)
        $subOrders = OutgoingOrder::where('parent_id', $parentOrder->id)->get();
        $allOrders = collect([$parentOrder])->concat($subOrders);

        foreach ($allOrders as $order) {
            // Ignore draft or cancelled orders
            if (in_array($order->status, ['draft', 'cancelled'])) {
                continue;
            }

            $order->load('items');
            $allFulfilled = true;
            $anyReceived = false;

            foreach ($order->items as $item) {
                // Since received_qty is denormalized and already recalculates net receipts
                $received = (float) $item->received_qty;
                $ordered = (float) $item->qty;

                if ($received > 0) {
                    $anyReceived = true;
                }

                if (round($received, 2) < round($ordered, 2)) {
                    $allFulfilled = false;
                }
            }

            if ($allFulfilled && $anyReceived) {
                $newStatus = 'completed';
            } elseif ($anyReceived) {
                $newStatus = 'partial';
            } else {
                $newStatus = 'approved';
            }

            if ($order->status !== $newStatus) {
                $order->update(['status' => $newStatus]);
            }
        }
    }
}
