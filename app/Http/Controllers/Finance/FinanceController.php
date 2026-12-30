<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Models\FinanceTransaction;
use App\Models\DeliveryOrder;
use App\Models\PurchaseOrder;
use App\Models\DyeingOrder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FinanceController extends Controller
{
    /**
     * Dashboard overview of finance status.
     */
    public function dashboard(Request $request)
    {
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $queryIn = FinanceTransaction::where('type', 'in');
        $queryOut = FinanceTransaction::where('type', 'out');

        if ($startDate) {
            $queryIn->whereDate('transaction_date', '>=', $startDate);
            $queryOut->whereDate('transaction_date', '>=', $startDate);
        }
        if ($endDate) {
            $queryIn->whereDate('transaction_date', '<=', $endDate);
            $queryOut->whereDate('transaction_date', '<=', $endDate);
        }

        $totalIn = (float) $queryIn->sum('amount');
        $totalOut = (float) $queryOut->sum('amount');
        $balance = $totalIn - $totalOut;

        // Cash flow history (last 6 months) - compatible with MySQL & SQLite (for testing)
        $isSqlite = DB::connection()->getDriverName() === 'sqlite';
        $monthFormat = $isSqlite ? "strftime('%Y-%m', transaction_date)" : "DATE_FORMAT(transaction_date, '%Y-%m')";

        $cashFlowRaw = DB::table('finance_transactions')
            ->select(
                DB::raw("$monthFormat as month"),
                DB::raw("SUM(CASE WHEN type = 'in' THEN amount ELSE 0 END) as income"),
                DB::raw("SUM(CASE WHEN type = 'out' THEN amount ELSE 0 END) as expense")
            )
            ->where('transaction_date', '>=', now()->subMonths(5)->startOfMonth())
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // Format dates into readable month names in Indonesian (e.g. "Jul 2026")
        $months = [];
        for ($i = 5; $i >= 0; $i--) {
            $months[now()->subMonths($i)->format('Y-m')] = [
                'label' => now()->subMonths($i)->locale('id-ID')->isoFormat('MMM Y'),
                'income' => 0.0,
                'expense' => 0.0,
            ];
        }

        foreach ($cashFlowRaw as $row) {
            if (isset($months[$row->month])) {
                $months[$row->month]['income'] = (float) $row->income;
                $months[$row->month]['expense'] = (float) $row->expense;
            }
        }

        $cashFlowChart = array_values($months);

        // Expense by category
        $expenseQuery = DB::table('finance_transactions')
            ->select('category', DB::raw('SUM(amount) as total'))
            ->where('type', 'out');
            
        if ($startDate) $expenseQuery->whereDate('transaction_date', '>=', $startDate);
        if ($endDate) $expenseQuery->whereDate('transaction_date', '<=', $endDate);

        $expenseCategories = $expenseQuery->groupBy('category')
            ->get()
            ->map(function($row) {
                return [
                    'category' => $this->getCategoryLabel($row->category),
                    'total' => (float) $row->total,
                ];
            });

        // Income by category
        $incomeQuery = DB::table('finance_transactions')
            ->select('category', DB::raw('SUM(amount) as total'))
            ->where('type', 'in');
            
        if ($startDate) $incomeQuery->whereDate('transaction_date', '>=', $startDate);
        if ($endDate) $incomeQuery->whereDate('transaction_date', '<=', $endDate);

        $incomeCategories = $incomeQuery->groupBy('category')
            ->get()
            ->map(function($row) {
                return [
                    'category' => $this->getCategoryLabel($row->category),
                    'total' => (float) $row->total,
                ];
            });

        $recentTransactions = FinanceTransaction::with('creator')
            ->orderBy('transaction_date', 'desc')
            ->orderBy('id', 'desc')
            ->limit(5)
            ->get();

        return Inertia::render('Finance/Dashboard', [
            'stats' => [
                'total_income' => $totalIn,
                'total_expense' => $totalOut,
                'balance' => $balance,
            ],
            'cashFlowChart' => $cashFlowChart,
            'expenseCategories' => $expenseCategories,
            'incomeCategories' => $incomeCategories,
            'recentTransactions' => $recentTransactions,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ]
        ]);
    }

    /**
     * List all customer invoices (Delivery Orders with invoice numbers).
     */
    public function invoices(Request $request)
    {
        $query = DeliveryOrder::with(['buyer', 'items.purchaseOrderItem.purchaseOrder'])
            ->whereNotNull('invoice_number')
            ->whereIn('status', ['approved', 'sedang_dikirim', 'selesai']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                  ->orWhere('do_number', 'like', "%{$search}%")
                  ->orWhereHas('buyer', function($q) use ($search) {
                      $q->where('company', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->input('payment_status'));
        }

        $invoices = $query->orderBy('created_at', 'desc')->paginate(10)->withQueryString();

        // Calculate dynamically the invoice total amount
        $invoices->getCollection()->transform(function($do) {
            $totalAmount = $do->items->reduce(function($sum, $item) {
                $price = (float) ($item->purchaseOrderItem->price_per_unit ?? 0);
                $qty = (float) (($item->delivered_qty_buyer > 0) ? $item->delivered_qty_buyer : $item->delivered_qty);
                return $sum + ($qty * $price);
            }, 0);

            // Add PPN if PO has PPN
            $po = $do->purchaseOrder;
            if ($po && $po->is_ppn) {
                $totalAmount = $totalAmount * 1.11;
            }

            $do->total_amount = $totalAmount;
            return $do;
        });

        return Inertia::render('Finance/Invoices', [
            'invoices' => $invoices,
            'filters' => $request->only(['search', 'payment_status']),
        ]);
    }

    /**
     * Mark an invoice as Paid.
     */
    public function payInvoice(Request $request, DeliveryOrder $deliveryOrder)
    {
        if ($deliveryOrder->payment_status === 'paid') {
            return back()->withErrors(['message' => 'Invoice ini sudah dilunasi.']);
        }

        // Calculate amount
        $totalAmount = $deliveryOrder->items->reduce(function($sum, $item) {
            $price = (float) ($item->purchaseOrderItem->price_per_unit ?? 0);
            $qty = (float) ($item->delivered_qty_buyer > 0 ? $item->delivered_qty_buyer : $item->delivered_qty);
            return $sum + ($qty * $price);
        }, 0);

        $po = $deliveryOrder->purchaseOrder;
        if ($po && $po->is_ppn) {
            $totalAmount = $totalAmount * 1.11;
        }

        DB::transaction(function() use ($deliveryOrder, $totalAmount, $request) {
            $deliveryOrder->update([
                'payment_status' => 'paid',
                'paid_at' => now(),
            ]);

            // Create Kas In transaction
            FinanceTransaction::create([
                'transaction_number' => FinanceTransaction::generateTransactionNumber(),
                'type' => 'in',
                'amount' => $totalAmount,
                'transaction_date' => now(),
                'category' => 'invoice_payment',
                'reference_type' => DeliveryOrder::class,
                'reference_id' => $deliveryOrder->id,
                'description' => "Pelunasan Invoice {$deliveryOrder->invoice_number} (DO: {$deliveryOrder->do_number}) Buyer: {$deliveryOrder->buyer->company}",
                'created_by' => $request->user()->id ?? auth()->id() ?? 1,
            ]);
        });

        return back()->with('success', "Invoice {$deliveryOrder->invoice_number} berhasil ditandai LUNAS.");
    }

    /**
     * List all Proforma Invoices (based on POs).
     */
    public function proformaInvoices(Request $request)
    {
        $query = PurchaseOrder::with(['buyer', 'items.product'])
            ->where('status', 'approved');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('po_number', 'like', "%{$search}%")
                  ->orWhereHas('buyer', function($q) use ($search) {
                      $q->where('company', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('pi_payment_status')) {
            $query->where('pi_payment_status', $request->input('pi_payment_status'));
        }

        $proformas = $query->orderBy('approved_at', 'desc')->paginate(10)->withQueryString();

        return Inertia::render('Finance/ProformaInvoices', [
            'proformas' => $proformas,
            'filters' => $request->only(['search', 'pi_payment_status']),
        ]);
    }

    /**
     * Update Proforma Invoice payment status.
     */
    public function updateProformaStatus(Request $request, PurchaseOrder $purchaseOrder)
    {
        $validated = $request->validate([
            'pi_payment_status' => 'required|in:unpaid,dp_paid,paid',
            'dp_amount' => 'nullable|numeric|min:0',
        ]);

        $oldStatus = $purchaseOrder->pi_payment_status;
        $newStatus = $validated['pi_payment_status'];

        if ($oldStatus === $newStatus) {
            return back()->with('success', 'Status PI tidak berubah.');
        }

        DB::transaction(function() use ($purchaseOrder, $newStatus, $validated, $request, $oldStatus) {
            $purchaseOrder->update([
                'pi_payment_status' => $newStatus,
                'pi_paid_at' => $newStatus === 'paid' ? now() : $purchaseOrder->pi_paid_at,
            ]);

            // If DP is paid or full PO is paid, log as income
            $amount = 0.0;
            $description = "";
            $category = 'invoice_payment';

            if ($newStatus === 'dp_paid') {
                $amount = (float) ($validated['dp_amount'] ?? ($purchaseOrder->total_amount * 0.3)); // default 30% if empty
                $description = "Pembayaran DP Proforma Invoice PO: {$purchaseOrder->po_number}";
            } elseif ($newStatus === 'paid') {
                // If it was dp_paid before, we log the remaining amount, else full amount
                $alreadyPaid = $oldStatus === 'dp_paid' ? ($purchaseOrder->total_amount * 0.3) : 0;
                $amount = (float) $purchaseOrder->total_amount - $alreadyPaid;
                $description = "Pelunasan Proforma Invoice PO: {$purchaseOrder->po_number}";
            }

            if ($amount > 0) {
                FinanceTransaction::create([
                    'transaction_number' => FinanceTransaction::generateTransactionNumber(),
                    'type' => 'in',
                    'amount' => $amount,
                    'transaction_date' => now(),
                    'category' => $category,
                    'reference_type' => PurchaseOrder::class,
                    'reference_id' => $purchaseOrder->id,
                    'description' => $description,
                    'created_by' => $request->user()->id ?? auth()->id() ?? 1,
                ]);
            }
        });

        return back()->with('success', "Status Pembayaran PI untuk PO {$purchaseOrder->po_number} berhasil diperbarui.");
    }

    /**
     * List all Dyeing Maklon Orders.
     */
    public function dyeingOrders(Request $request)
    {
        $query = DyeingOrder::with(['supplier', 'items.material', 'purchaseOrder']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('dyeing_number', 'like', "%{$search}%")
                  ->orWhereHas('supplier', function($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('purchaseOrder', function($q) use ($search) {
                      $q->where('po_number', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->input('payment_status'));
        }

        $dyeingOrders = $query->orderBy('created_at', 'desc')->paginate(10)->withQueryString();

        // Calculate total price dynamically
        $dyeingOrders->getCollection()->transform(function($do) {
            $total = $do->items->sum('total_price');
            // Add PPN if set
            if ($do->has_ppn) {
                $total = $total * 1.11;
            }
            $do->total_amount = $total;
            return $do;
        });

        return Inertia::render('Finance/DyeingOrders', [
            'dyeingOrders' => $dyeingOrders,
            'filters' => $request->only(['search', 'payment_status']),
        ]);
    }

    /**
     * Mark Dyeing Maklon Order as Paid.
     */
    public function payDyeingOrder(Request $request, DyeingOrder $dyeingOrder)
    {
        if ($dyeingOrder->payment_status === 'paid') {
            return back()->withErrors(['message' => 'Tagihan celup ini sudah dilunasi.']);
        }

        $totalAmount = $dyeingOrder->items->sum('total_price');
        if ($dyeingOrder->has_ppn) {
            $totalAmount = $totalAmount * 1.11;
        }

        DB::transaction(function() use ($dyeingOrder, $totalAmount, $request) {
            $dyeingOrder->update([
                'payment_status' => 'paid',
                'paid_at' => now(),
            ]);

            // Create Kas Out transaction
            FinanceTransaction::create([
                'transaction_number' => FinanceTransaction::generateTransactionNumber(),
                'type' => 'out',
                'amount' => $totalAmount,
                'transaction_date' => now(),
                'category' => 'dyeing_payment',
                'reference_type' => DyeingOrder::class,
                'reference_id' => $dyeingOrder->id,
                'description' => "Pembayaran Tagihan Maklon Celup PO Celup: {$dyeingOrder->dyeing_number} Supplier: {$dyeingOrder->supplier->name}",
                'created_by' => $request->user()->id ?? auth()->id() ?? 1,
            ]);
        });

        return back()->with('success', "Tagihan Celup {$dyeingOrder->dyeing_number} berhasil ditandai LUNAS.");
    }

    /**
     * Show Dyeing Order detail under Finance module.
     */
    public function showDyeingOrder(DyeingOrder $dyeingOrder)
    {
        if ($dyeingOrder->parent_id) {
            return redirect()->route('finance.dyeing-orders.show', $dyeingOrder->parent_id);
        }

        return Inertia::render('Finance/DyeingOrderDetail', [
            'order' => $dyeingOrder->load([
                'supplier',
                'purchaseOrder',
                'items.material',
                'items.receiptItems',
                'receipts.items.orderItem.material',
                'creator',
                'subOrders.items.material',
                'subOrders.receipts.items.orderItem.material',
                'subOrders.supplier',
                'subOrders.creator',
            ]),
        ]);
    }

    /**
     * Ledger / List cash transactions.
     */
    public function transactions(Request $request)
    {
        $query = FinanceTransaction::with(['creator', 'reference']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function($q) use ($search) {
                $q->where('transaction_number', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('category', 'like', "%{$search}%");
            });
        }

        if ($request->filled('type') && $request->input('type') !== 'all') {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('category') && $request->input('category') !== 'all') {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('start_date')) {
            $query->whereDate('transaction_date', '>=', $request->input('start_date'));
        }

        if ($request->filled('end_date')) {
            $query->whereDate('transaction_date', '<=', $request->input('end_date'));
        }

        $transactions = $query->orderBy('transaction_date', 'desc')
            ->orderBy('id', 'desc')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Finance/Transactions', [
            'transactions' => $transactions,
            'filters' => $request->only(['search', 'type', 'category', 'start_date', 'end_date']),
        ]);
    }

    /**
     * Add manual transaction (cash ledger entry).
     */
    public function storeTransaction(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:in,out',
            'amount' => 'required|numeric|min:0.01',
            'transaction_date' => 'required|date',
            'category' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
        ]);

        FinanceTransaction::create([
            'transaction_number' => FinanceTransaction::generateTransactionNumber(),
            'type' => $validated['type'],
            'amount' => $validated['amount'],
            'transaction_date' => $validated['transaction_date'],
            'category' => $validated['category'],
            'description' => $validated['description'],
            'created_by' => $request->user()->id ?? auth()->id() ?? 1,
        ]);

        return back()->with('success', 'Transaksi kas berhasil dicatat.');
    }

    /**
     * Update manual transaction.
     */
    public function updateTransaction(Request $request, FinanceTransaction $transaction)
    {
        // Only allow editing manual transactions (not automatically morph-linked ones)
        if ($transaction->reference_type !== null) {
            return back()->withErrors(['message' => 'Transaksi otomatis dari dokumen bisnis tidak dapat diedit secara manual.']);
        }

        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'transaction_date' => 'required|date',
            'category' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
        ]);

        $transaction->update([
            'amount' => $validated['amount'],
            'transaction_date' => $validated['transaction_date'],
            'category' => $validated['category'],
            'description' => $validated['description'],
        ]);

        return back()->with('success', 'Transaksi kas berhasil diperbarui.');
    }

    /**
     * Delete manual transaction.
     */
    public function destroyTransaction(FinanceTransaction $transaction)
    {
        if ($transaction->reference_type !== null) {
            return back()->withErrors(['message' => 'Transaksi otomatis dari dokumen bisnis tidak dapat dihapus secara manual.']);
        }

        $transaction->delete();

        return back()->with('success', 'Transaksi kas berhasil dihapus.');
    }

    /**
     * Export Cash Flow Ledger to CSV.
     */
    public function exportCsv(Request $request)
    {
        $query = FinanceTransaction::with('creator');

        if ($request->filled('type') && $request->input('type') !== 'all') {
            $query->where('type', $request->input('type'));
        }
        if ($request->filled('category') && $request->input('category') !== 'all') {
            $query->where('category', $request->input('category'));
        }
        if ($request->filled('start_date')) {
            $query->whereDate('transaction_date', '>=', $request->input('start_date'));
        }
        if ($request->filled('end_date')) {
            $query->whereDate('transaction_date', '<=', $request->input('end_date'));
        }

        $transactions = $query->orderBy('transaction_date', 'asc')->get();

        $headers = [
            "Content-type" => "text/csv",
            "Content-Disposition" => "attachment; filename=Laporan_Kas_Flow_" . now()->format('YmdHis') . ".csv",
            "Pragma" => "no-cache",
            "Cache-Control" => "must-revalidate, post-check=0, pre-check=0",
            "Expires" => "0"
        ];

        $callback = function() use ($transactions) {
            $file = fopen('php://output', 'w');
            
            // Add UTF-8 BOM for Excel compatibility
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Header columns
            fputcsv($file, [
                'No. Transaksi', 
                'Tanggal', 
                'Tipe', 
                'Kategori', 
                'Jumlah', 
                'Keterangan', 
                'Dicatat Oleh'
            ]);

            $totalIn = 0;
            $totalOut = 0;

            foreach ($transactions as $tx) {
                $typeText = $tx->type === 'in' ? 'Uang Masuk' : 'Uang Keluar';
                $categoryText = $this->getCategoryLabel($tx->category);
                
                if ($tx->type === 'in') {
                    $totalIn += (float) $tx->amount;
                } else {
                    $totalOut += (float) $tx->amount;
                }

                fputcsv($file, [
                    $tx->transaction_number,
                    $tx->transaction_date->format('Y-m-d'),
                    $typeText,
                    $categoryText,
                    $tx->amount,
                    $tx->description,
                    $tx->creator->name ?? 'System'
                ]);
            }

            // Summary rows
            fputcsv($file, []);
            fputcsv($file, ['Total Uang Masuk', '', '', '', $totalIn, '', '']);
            fputcsv($file, ['Total Uang Keluar', '', '', '', $totalOut, '', '']);
            fputcsv($file, ['Saldo Akhir Bersih', '', '', '', $totalIn - $totalOut, '', '']);

            fclose($file);
        };

        return new StreamedResponse($callback, 200, $headers);
    }

    /**
     * Toggle Proforma Invoice (PI) Finance Approval status.
     */
    public function togglePiApproval(Request $request, PurchaseOrder $purchaseOrder)
    {
        $approved = !$purchaseOrder->pi_approved_by_finance;
        $purchaseOrder->update([
            'pi_approved_by_finance' => $approved,
            'pi_approved_at' => $approved ? now() : null,
        ]);

        $statusStr = $approved ? 'disetujui' : 'batal disetujui';
        return back()->with('success', "Proforma Invoice PO {$purchaseOrder->po_number} berhasil {$statusStr} oleh Finance.");
    }

    /**
     * Toggle Invoice Finance Approval status.
     */
    public function toggleInvoiceApproval(Request $request, DeliveryOrder $deliveryOrder)
    {
        $approved = !$deliveryOrder->invoice_approved_by_finance;
        $deliveryOrder->update([
            'invoice_approved_by_finance' => $approved,
            'invoice_approved_at' => $approved ? now() : null,
        ]);

        $statusStr = $approved ? 'disetujui' : 'batal disetujui';
        return back()->with('success', "Invoice {$deliveryOrder->invoice_number} berhasil {$statusStr} oleh Finance.");
    }

    /**
     * Toggle Packing List Finance Approval status.
     */
    public function togglePackingListApproval(Request $request, DeliveryOrder $deliveryOrder)
    {
        $approved = !$deliveryOrder->packing_list_approved_by_finance;
        $deliveryOrder->update([
            'packing_list_approved_by_finance' => $approved,
            'packing_list_approved_at' => $approved ? now() : null,
        ]);

        $statusStr = $approved ? 'disetujui' : 'batal disetujui';
        return back()->with('success', "Packing List untuk Surat Jalan {$deliveryOrder->do_number} berhasil {$statusStr} oleh Finance.");
    }

    /**
     * Map category code to human-readable label.
     */
    private function getCategoryLabel($cat): string
    {
        $labels = [
            'invoice_payment' => 'Pembayaran Invoice',
            'dyeing_payment' => 'Maklon Jasa Celup',
            'operational' => 'Operasional Kantor',
            'salary' => 'Gaji Karyawan',
            'other' => 'Lain-lain',
        ];

        return $labels[$cat] ?? $cat;
    }
}
