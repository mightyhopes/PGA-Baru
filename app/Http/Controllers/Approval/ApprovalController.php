<?php

namespace App\Http\Controllers\Approval;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use App\Models\OutgoingOrder;
use App\Services\ApprovalService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ApprovalController extends Controller
{
    public function index(Request $request)
    {
        $type = $request->input('type', 'buyer');
        $search = $request->input('search');
        $status = $request->input('status');

        $buyerCount = PurchaseOrder::whereIn('status', ['submitted', 'revision_requested'])->count();
        $supplierCount = OutgoingOrder::where('status', 'draft')->count();

        if ($type === 'supplier') {
            $query = OutgoingOrder::with(['supplier', 'creator', 'items'])
                ->where('status', 'draft');

            if ($search) {
                $query->where(function($q) use ($search) {
                    $q->where('order_number', 'like', "%{$search}%")
                      ->orWhereHas('supplier', function($sq) use ($search) {
                          $sq->where('name', 'like', "%{$search}%");
                      })
                      ->orWhereHas('creator', function($cq) use ($search) {
                          $cq->where('name', 'like', "%{$search}%");
                      });
                });
            }

            $orders = $query->latest()
                ->paginate(20)
                ->withQueryString();

            $orders->getCollection()->transform(function($order) {
                $total = $order->items->sum('total_price');
                $tax = $order->has_ppn ? $total * 0.11 : 0.0;
                $order->total_amount = $total + $tax;
                return $order;
            });
        } else {
            $query = PurchaseOrder::with(['buyer', 'creator', 'items'])
                ->whereIn('status', ['submitted', 'revision_requested']);

            if ($search) {
                $query->where(function($q) use ($search) {
                    $q->where('po_number', 'like', "%{$search}%")
                      ->orWhereHas('buyer', function($q) use ($search) {
                          $q->where('name', 'like', "%{$search}%");
                      })
                      ->orWhereHas('creator', function($q) use ($search) {
                          $q->where('name', 'like', "%{$search}%");
                      });
                });
            }

            if ($status) {
                $query->where('status', $status);
            }

            $orders = $query->orderByRaw("FIELD(status, 'revision_requested', 'submitted')")
                ->latest('submitted_at')
                ->paginate(20)
                ->withQueryString();
        }

        return Inertia::render('Approvals/Index', [
            'orders' => $orders,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'type' => $type,
            ],
            'counts' => [
                'buyer' => $buyerCount,
                'supplier' => $supplierCount,
            ]
        ]);
    }

    public function show(PurchaseOrder $order)
    {
        return Inertia::render('Approvals/Show', [
            'order' => $order->load([
                'buyer', 'creator', 'approver',
                'items.product', 'materials.material',
                'documents',
            ]),
        ]);
    }

    public function approve(PurchaseOrder $order, ApprovalService $approvalService)
    {
        try {
            $approvalService->approve($order, auth()->id());

            return redirect()
                ->route('approvals.index')
                ->with('success', 'PO berhasil disetujui. Semua dokumen telah dikunci.');
        } catch (\RuntimeException $e) {
            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }

    public function reject(Request $request, PurchaseOrder $order, ApprovalService $approvalService)
    {
        $request->validate([
            'revision_note' => ['required', 'string', 'min:5'],
        ], [
            'revision_note.required' => 'Catatan revisi harus diisi.',
            'revision_note.min' => 'Catatan revisi minimal 5 karakter.',
        ]);

        try {
            $approvalService->reject($order, $request->revision_note, auth()->id());

            return redirect()
                ->route('approvals.index')
                ->with('success', 'PO dikembalikan ke Admin PO untuk direvisi.');
        } catch (\RuntimeException $e) {
            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }

    public function grantRevisionRequest(PurchaseOrder $order)
    {
        if ($order->status !== 'revision_requested') {
            return back()->withErrors(['error' => 'Status PO bukan permintaan revisi.']);
        }

        \Illuminate\Support\Facades\DB::transaction(function () use ($order) {
            $order->update([
                'status' => 'revision',
                'revision_note' => 'Permintaan revisi disetujui: ' . $order->revision_request_reason,
                'revision_request_reason' => null,
                'revision_requested_at' => null,
            ]);

            // Batalkan/hapus produksi yang pending agar di-generate ulang nanti
            \App\Models\Production::whereIn('purchase_order_item_id', $order->items()->pluck('id'))
                ->where('status', 'pending')
                ->delete();

            // Reset dokumen ke draft
            $order->documents()->update(['status' => 'draft']);
        });

        // Audit Log
        \App\Models\ActivityLog::log(
            'reject',
            "IZINKAN REVISI PO #{$order->po_number}. Data Produksi (pending) di-reset.",
            'PurchaseOrder',
            $order->id,
        );

        return redirect()
            ->route('approvals.index')
            ->with('success', 'Permintaan revisi disetujui. Admin PO sekarang dapat mengedit PO kembali.');
    }

    public function rejectRevisionRequest(PurchaseOrder $order)
    {
        if ($order->status !== 'revision_requested') {
            return back()->withErrors(['error' => 'Status PO bukan permintaan revisi.']);
        }

        $order->update([
            'status' => 'approved',
            'revision_request_reason' => null,
            'revision_requested_at' => null,
        ]);

        return redirect()
            ->route('approvals.index')
            ->with('success', 'Permintaan revisi ditolak. PO tetap disetujui.');
    }
}
