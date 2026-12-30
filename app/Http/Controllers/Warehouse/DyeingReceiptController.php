<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use App\Models\DyeingOrder;
use App\Services\DyeingService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Throwable;

class DyeingReceiptController extends Controller
{
    /**
     * Display a listing of pending dyeing orders to be received.
     */
    public function index()
    {
        return Inertia::render('Warehouse/DyeingReceipts/Index', [
            'orders' => DyeingOrder::with([
                    'supplier',
                    'purchaseOrder',
                    'items.material',
                    'receipts',
                ])
                ->where('status', 'sent')
                ->latest()
                ->paginate(20),
        ]);
    }

    /**
     * Show the form to receive dyeing results (multi-item).
     */
    public function create(DyeingOrder $dyeingOrder)
    {
        if (in_array($dyeingOrder->status, ['completed', 'cancelled', 'draft'])) {
            $msg = $dyeingOrder->status === 'draft' ? 'Order celup ini masih draft dan belum dikirim.' : 'Order celup ini sudah selesai/dibatalkan.';
            return redirect()
                ->route('po.dyeing-orders.show', $dyeingOrder->parent_id ?: $dyeingOrder->id)
                ->with('error', $msg);
        }

        return Inertia::render('Warehouse/DyeingReceipts/Create', [
            'order' => $dyeingOrder->load(['supplier', 'items.material', 'items.receiptItems', 'creator', 'purchaseOrder']),
        ]);
    }

    /**
     * Store the dyeing receipt (multi-item).
     */
    public function store(Request $request, DyeingOrder $dyeingOrder, DyeingService $dyeingService)
    {
        $validated = $request->validate([
            'received_date' => [
                'required',
                'date',
                'before_or_equal:today',
                'after_or_equal:' . \Carbon\Carbon::parse($dyeingOrder->sent_date)->format('Y-m-d'),
            ],
            'note' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            // SEC-1: Validate that item IDs belong to THIS specific dyeing order
            'items.*.dyeing_order_item_id' => [
                'required',
                Rule::exists('dyeing_order_items', 'id')
                    ->where('dyeing_order_id', $dyeingOrder->id),
            ],
            'items.*.qty_received' => ['nullable', 'numeric', 'min:0'],
            'items.*.qty_loss' => ['nullable', 'numeric', 'min:0'],
        ], [
            'received_date.before_or_equal' => 'Tanggal terima tidak boleh melebihi hari ini.',
            'received_date.after_or_equal'  => 'Tanggal terima tidak boleh lebih awal dari tanggal kirim (' . \Carbon\Carbon::parse($dyeingOrder->sent_date)->format('d/m/Y') . ').',
        ]);

        try {
            $dyeingService->receiveDyeingResult($dyeingOrder, $validated);

            return redirect()
                ->route('po.dyeing-orders.show', $dyeingOrder)
                ->with('success', 'Hasil celup berhasil diterima. Stok warna hasil celup bertambah.');
        } catch (Throwable $error) {
            return back()
                ->withErrors(['items' => $error->getMessage()])
                ->withInput();
        }
    }
}