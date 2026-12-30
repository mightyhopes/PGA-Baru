<?php

namespace App\Services;

use App\Models\PurchaseOrder;
use App\Models\Production;
use Illuminate\Support\Facades\DB;

class ApprovalService
{
    /**
     * Approve a PO: lock all documents, set status to approved.
     */
    public function approve(PurchaseOrder $po, int $approverId): void
    {
        if ($po->status !== 'submitted') {
            throw new \RuntimeException('Hanya PO dengan status "submitted" yang bisa di-approve.');
        }

        DB::transaction(function () use ($po, $approverId) {
            $po->update([
                'status' => 'approved',
                'approved_by' => $approverId,
                'approved_at' => now(),
                'revision_note' => null,
            ]);

            // Lock all documents
            $po->documents()->update(['status' => 'locked']);

            // Auto-generate Production entries
            foreach ($po->items as $item) {
                $spkDoc = $po->documents()->where('type', 'spk')->first();
                $spkNumber = $spkDoc ? $spkDoc->document_number : $po->po_number;
                
                // Determine route type based on product name/category (simplification)
                $productName = strtolower($item->product->name);
                $routeType = (str_contains($productName, 'drawcord') || str_contains($productName, 'tip')) ? 'Tipped Route' : 'Standard Route';

                $production = Production::create([
                    'purchase_order_item_id' => $item->id,
                    'spk_number' => $spkNumber,
                    'target_qty' => $item->qty,
                    'target_qty_kg' => $item->qty_kg,
                    'route_type' => $routeType,
                    'status' => 'pending',
                ]);
                
                $production->generateRouteSteps();
            }

            $usersToNotify = \App\Models\User::whereIn('role', ['admin_gudang', 'produksi', 'admin_po'])->get();
            if ($po->creator && !$usersToNotify->contains('id', $po->creator->id)) {
                $usersToNotify->push($po->creator);
            }
            \Illuminate\Support\Facades\Notification::send($usersToNotify, new \App\Notifications\SpkApprovedNotification($po));

            $financeUsers = \App\Models\User::whereIn('role', ['finance', 'super_admin'])->get();
            \Illuminate\Support\Facades\Notification::send($financeUsers, new \App\Notifications\FinanceApprovalNeededNotification($po, 'proforma_invoice'));
        });

        // Audit Log
        \App\Models\ActivityLog::log(
            'approve',
            "APPROVE PO #{$po->po_number}. SPK dan produksi telah di-generate.",
            'PurchaseOrder',
            $po->id,
        );
    }

    /**
     * Reject a PO: return to revision status with a note.
     */
    public function reject(PurchaseOrder $po, string $revisionNote, int $approverId): void
    {
        $user = \App\Models\User::find($approverId);
        $isSuperAdmin = $user && $user->role === 'super_admin';

        if (!$isSuperAdmin && $po->status !== 'submitted') {
            throw new \RuntimeException('Hanya PO dengan status "submitted" yang bisa di-reject.');
        }

        DB::transaction(function () use ($po, $revisionNote, $approverId) {
            $po->update([
                'status' => 'revision',
                'revision_note' => $revisionNote,
                'approved_by' => $approverId,
            ]);

            // Reset documents to draft
            $po->documents()->update(['status' => 'draft']);
        });

        // Audit Log
        \App\Models\ActivityLog::log(
            'reject',
            "REJECT PO #{$po->po_number}. Alasan: {$revisionNote}",
            'PurchaseOrder',
            $po->id,
        );
    }
}
