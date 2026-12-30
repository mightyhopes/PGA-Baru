<?php

use App\Http\Controllers\Approval\ApprovalController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Production\ProductionController;
use App\Http\Controllers\Production\ProductionStepController;
use App\Http\Controllers\MasterData\BuyerController;
use App\Http\Controllers\MasterData\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PurchaseOrder\PurchaseOrderController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\PurchaseOrder\DyeingOrderController;
use App\Http\Controllers\Warehouse\DyeingReceiptController;
use App\Http\Controllers\Warehouse\MaterialReceiptController;
use App\Http\Controllers\Warehouse\LogisticUsageController;
use App\Http\Controllers\Warehouse\MaterialController;
use App\Http\Controllers\Warehouse\MaterialStockController;
use App\Http\Controllers\Warehouse\StockMovementController;
use App\Http\Controllers\Warehouse\SupplierController;
use App\Http\Controllers\Warehouse\WarehouseDashboardController;
use App\Http\Controllers\Finance\FinanceController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Public Route
|--------------------------------------------------------------------------
*/

Route::redirect('/', '/login');

/*
|--------------------------------------------------------------------------
| Dashboard (Portal Utama)
|--------------------------------------------------------------------------
*/

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

/*
|--------------------------------------------------------------------------
| Profile Routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');

    Route::post('/notifications/{id}/mark-as-read', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('notifications.markAsRead');
    Route::post('/notifications/mark-all-as-read', [\App\Http\Controllers\NotificationController::class, 'markAllAsRead'])->name('notifications.markAllAsRead');
});

/*
|--------------------------------------------------------------------------
| User Management Routes (Super Admin)
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified', 'role:super_admin'])
    ->group(function () {
        Route::resource('users', UserController::class);
    });

/*
|--------------------------------------------------------------------------
| Warehouse Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified', 'role:super_admin,admin_gudang,atasan'])
    ->prefix('warehouse')
    ->name('warehouse.')
    ->group(function () {
        Route::get('/dashboard', [WarehouseDashboardController::class, 'index'])->name('dashboard');
        Route::get('/operations', function () {
            return Inertia::render('Warehouse/Operations');
        })->name('operations');

        Route::get('/stocks', [MaterialStockController::class, 'index'])->name('stocks.index');
        Route::get('/stock-movements', [StockMovementController::class, 'index'])->name('stock-movements.index');
        
        Route::get('/spk', [\App\Http\Controllers\Warehouse\SpkController::class, 'index'])->name('spk.index');

        Route::get('/outgoing-orders', [MaterialReceiptController::class, 'outgoingOrdersIndex'])->name('outgoing-orders.index');
        Route::get('material-receipts/po-keluar', [MaterialReceiptController::class, 'createPoKeluar'])->name('material-receipts.create-po-keluar');
        Route::resource('material-receipts', MaterialReceiptController::class)->only(['index', 'create', 'store']);

        Route::get('/dyeing-orders/{dyeingOrder}/receive', [DyeingReceiptController::class, 'create'])->name('dyeing-orders.receive.create');
        Route::post('/dyeing-orders/{dyeingOrder}/receive', [DyeingReceiptController::class, 'store'])->name('dyeing-orders.receive.store');

        Route::middleware(['role:super_admin'])->group(function () {
            Route::resource('material-receipts', MaterialReceiptController::class)->only(['edit', 'update', 'destroy']);
        });

        Route::resource('logistic-usages', LogisticUsageController::class)->only(['create', 'store']);
    });

Route::middleware(['auth', 'verified', 'role:super_admin,admin_gudang,atasan,admin_po'])
    ->prefix('warehouse')
    ->name('warehouse.')
    ->group(function () {
        Route::resource('suppliers', SupplierController::class)->except(['create', 'show', 'edit']);
        Route::resource('materials', MaterialController::class)->except(['create', 'show', 'edit']);
    });

/*
|--------------------------------------------------------------------------
| Purchase Order Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified', 'role:super_admin,admin_po,atasan'])
    ->prefix('purchase-orders')
    ->name('po.')
    ->group(function () {
        Route::resource('orders', PurchaseOrderController::class)->except(['show']);
        Route::post('/orders/autosave', [PurchaseOrderController::class, 'autoSave'])->name('orders.autosave');
        Route::post('/orders/{order}/complete', [PurchaseOrderController::class, 'markCompleted'])->name('orders.complete');
        Route::post('/orders/{order}/cancel', [PurchaseOrderController::class, 'cancel'])->name('orders.cancel');
        Route::post('/orders/{order}/request-revision', [PurchaseOrderController::class, 'requestRevision'])->name('orders.request-revision');
        Route::post('/orders/{order}/force-status', [PurchaseOrderController::class, 'forceStatus'])->name('orders.force-status');
        Route::get('/orders/{order}/material-shortages', [PurchaseOrderController::class, 'materialShortages'])->name('orders.material-shortages');

        Route::resource('outgoing-orders', \App\Http\Controllers\PurchaseOrder\OutgoingOrderController::class)->except(['index', 'show']);

        Route::resource('dyeing-orders', DyeingOrderController::class)->except(['index', 'show']);
        Route::post('/dyeing-orders/autosave', [DyeingOrderController::class, 'autoSave'])->name('dyeing-orders.autosave');
        Route::put('/dyeing-orders/{order}/update-top', [DyeingOrderController::class, 'updateTop'])->name('dyeing-orders.update-top');
        Route::put('/documents/{document}/update-content', [PurchaseOrderController::class, 'updateDocumentContent'])->name('documents.update-content');
        Route::post('/dyeing-orders/{order}/cancel', [DyeingOrderController::class, 'cancel'])->name('dyeing-orders.cancel');
        Route::post('/dyeing-orders/{order}/force-status', [DyeingOrderController::class, 'forceStatus'])->name('dyeing-orders.force-status');
        
        // Delivery Orders Approvals (Admin PO)
        Route::post('/delivery-orders/{deliveryOrder}/approve', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'approve'])->name('delivery-orders.approve');
        Route::post('/delivery-orders/{deliveryOrder}/reject', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'reject'])->name('delivery-orders.reject');
    });

Route::middleware(['auth', 'verified', 'role:super_admin,finance,atasan'])
    ->prefix('purchase-orders')
    ->name('po.')
    ->group(function () {
        Route::post('/outgoing-orders/{outgoingOrder}/pay', [\App\Http\Controllers\PurchaseOrder\OutgoingOrderController::class, 'pay'])->name('outgoing-orders.pay');
        Route::post('/outgoing-orders/{outgoingOrder}/unpay', [\App\Http\Controllers\PurchaseOrder\OutgoingOrderController::class, 'unpay'])->name('outgoing-orders.unpay');
    });

Route::middleware(['auth', 'verified', 'role:super_admin,admin_po,admin_gudang,atasan,produksi,finance'])
    ->prefix('purchase-orders')
    ->name('po.')
    ->group(function () {
        Route::get('/orders/{order}', [PurchaseOrderController::class, 'show'])->name('orders.show');
        Route::resource('dyeing-orders', DyeingOrderController::class)->only(['index', 'show']);
        Route::get('/outgoing-orders/details/{orderNumber}', [\App\Http\Controllers\PurchaseOrder\OutgoingOrderController::class, 'getDetails'])->name('outgoing-orders.details');
        Route::resource('outgoing-orders', \App\Http\Controllers\PurchaseOrder\OutgoingOrderController::class)->only(['index', 'show']);
        Route::post('/outgoing-orders/{outgoingOrder}/approve', [\App\Http\Controllers\PurchaseOrder\OutgoingOrderController::class, 'approve'])->name('outgoing-orders.approve');
        Route::get('/outgoing-orders/{receipt}/create-return', [\App\Http\Controllers\PurchaseOrder\OutgoingOrderController::class, 'createReturn'])->name('outgoing-orders.create_return');
        Route::post('/outgoing-orders/{receipt}/returns', [\App\Http\Controllers\PurchaseOrder\OutgoingOrderController::class, 'storeReturn'])->name('outgoing-orders.store_return');
        
        // Delivery Orders (Surat Jalan) - Admin Gudang & Admin PO
        Route::get('/delivery-orders', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'index'])->name('delivery-orders.index');
        Route::get('/delivery-orders/buyer/{buyer}', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'buyerQueue'])->name('delivery-orders.buyer-queue');
        Route::get('/orders/{purchaseOrder}/delivery-orders/create', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'create'])->name('delivery-orders.create');
        Route::post('/orders/{purchaseOrder}/delivery-orders', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'store'])->name('delivery-orders.store');
        Route::get('/delivery-orders/{deliveryOrder}', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'show'])->name('delivery-orders.show');
        Route::get('/delivery-orders/{deliveryOrder}/edit', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'edit'])->name('delivery-orders.edit');
        Route::put('/delivery-orders/{deliveryOrder}', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'update'])->name('delivery-orders.update');
        Route::put('/delivery-orders/{deliveryOrder}/invoice-details', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'updateInvoiceDetails'])->name('delivery-orders.update-invoice-details');
        Route::delete('/delivery-orders/{deliveryOrder}', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'destroy'])->name('delivery-orders.destroy');

        Route::post('/delivery-orders/{deliveryOrder}/dispatch', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'dispatchOrder'])->name('delivery-orders.dispatch');
        Route::post('/delivery-orders/{deliveryOrder}/complete', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'completeOrder'])->name('delivery-orders.complete');
        Route::post('/delivery-orders/{deliveryOrder}/force-status', [\App\Http\Controllers\Delivery\DeliveryOrderController::class, 'forceStatus'])->name('delivery-orders.force-status');
    });

/*
|--------------------------------------------------------------------------
| Approval Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified', 'role:super_admin,atasan'])
    ->prefix('approvals')
    ->name('approvals.')
    ->group(function () {
        Route::get('/', [ApprovalController::class, 'index'])->name('index');
        Route::get('/{order}', [ApprovalController::class, 'show'])->name('show');
        Route::post('/{order}/approve', [ApprovalController::class, 'approve'])->name('approve');
        Route::post('/{order}/reject', [ApprovalController::class, 'reject'])->name('reject');
        Route::post('/{order}/grant-revision', [ApprovalController::class, 'grantRevisionRequest'])->name('grant-revision');
        Route::post('/{order}/reject-revision', [ApprovalController::class, 'rejectRevisionRequest'])->name('reject-revision');
    });

/*
|--------------------------------------------------------------------------
| Master Data Routes (Buyer & Product)
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified', 'role:super_admin,admin_po,atasan'])
    ->group(function () {
        Route::resource('buyers', BuyerController::class)->except(['create', 'show', 'edit']);
        Route::resource('products', ProductController::class)->except(['create', 'show', 'edit']);
    });

/*
|--------------------------------------------------------------------------
| Production Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified', 'role:super_admin,atasan,produksi,admin_po,admin_gudang'])
    ->prefix('production')
    ->name('production.')
    ->group(function () {
        Route::get('/dashboard', [ProductionController::class, 'dashboard'])->name('dashboard');
        Route::get('/', [ProductionController::class, 'index'])->name('index');
        Route::get('/{production}', [ProductionController::class, 'show'])->name('show');
        Route::post('/{production}/start', [ProductionController::class, 'start'])->name('start');
        Route::post('/{production}/cancel-issue-material', [ProductionController::class, 'cancelIssueMaterial'])->name('cancel-issue-material');
        Route::post('/{production}/steps/{step}/start', [ProductionStepController::class, 'startStep'])->name('steps.start');
        Route::post('/{production}/steps/{step}', [ProductionStepController::class, 'update'])->name('steps.update');
        Route::post('/{production}/steps/{step}/rollback', [ProductionStepController::class, 'rollback'])->name('steps.rollback');
        Route::post('/{production}/request-override', [ProductionController::class, 'requestOverride'])->name('request-override');
    });

Route::middleware(['auth', 'verified', 'role:super_admin,atasan,admin_po'])
    ->prefix('production')
    ->name('production.')
    ->group(function () {
        Route::post('/{production}/approve-override', [ProductionController::class, 'approveOverride'])->name('approve-override');
        Route::post('/{production}/reject-override', [ProductionController::class, 'rejectOverride'])->name('reject-override');
    });

/*
|--------------------------------------------------------------------------
| Sample Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified', 'role:super_admin,atasan,admin_po,produksi'])
    ->prefix('samples')
    ->name('samples.')
    ->group(function () {
        Route::get('/', [\App\Http\Controllers\SampleController::class, 'index'])->name('index');
        
        // Only Admin PO/Atasan can create and decide
        Route::middleware('role:super_admin,atasan,admin_po')->group(function () {
            Route::get('/create', [\App\Http\Controllers\SampleController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\SampleController::class, 'store'])->name('store');
            Route::post('/{sample}/decide', [\App\Http\Controllers\SampleController::class, 'decide'])->name('decide');
        });

        // Only PO Admin, Atasan, and Super Admin can update status
        Route::middleware('role:super_admin,admin_po,atasan')->group(function () {
            Route::post('/{sample}/status', [\App\Http\Controllers\SampleController::class, 'updateStatus'])->name('update-status');
        });
    });

/*
|--------------------------------------------------------------------------
| Finance Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified', 'role:super_admin,finance,atasan'])
    ->prefix('finance')
    ->name('finance.')
    ->group(function () {
        Route::get('/dashboard', [FinanceController::class, 'dashboard'])->name('dashboard');
        
        Route::get('/invoices', [FinanceController::class, 'invoices'])->name('invoices.index');
        Route::post('/invoices/{deliveryOrder}/pay', [FinanceController::class, 'payInvoice'])->name('invoices.pay');
        Route::post('/invoices/{deliveryOrder}/toggle-invoice-approval', [FinanceController::class, 'toggleInvoiceApproval'])->name('invoices.toggle-invoice-approval');
        Route::post('/invoices/{deliveryOrder}/toggle-packing-list-approval', [FinanceController::class, 'togglePackingListApproval'])->name('invoices.toggle-packing-list-approval');
        
        Route::post('/proforma-invoices/{purchaseOrder}/update-status', [FinanceController::class, 'updateProformaStatus'])->name('proforma-invoices.update-status');
        Route::post('/proforma-invoices/{purchaseOrder}/toggle-approval', [FinanceController::class, 'togglePiApproval'])->name('proforma-invoices.toggle-approval');
        
        Route::get('/dyeing-orders', [FinanceController::class, 'dyeingOrders'])->name('dyeing-orders.index');
        Route::get('/dyeing-orders/{dyeingOrder}', [FinanceController::class, 'showDyeingOrder'])->name('dyeing-orders.show');
        Route::post('/dyeing-orders/{dyeingOrder}/pay', [FinanceController::class, 'payDyeingOrder'])->name('dyeing-orders.pay');
        
        Route::get('/transactions', [FinanceController::class, 'transactions'])->name('transactions.index');
        Route::post('/transactions', [FinanceController::class, 'storeTransaction'])->name('transactions.store');
        Route::put('/transactions/{transaction}', [FinanceController::class, 'updateTransaction'])->name('transactions.update');
        Route::delete('/transactions/{transaction}', [FinanceController::class, 'destroyTransaction'])->name('transactions.destroy');
        Route::get('/transactions/export', [FinanceController::class, 'exportCsv'])->name('transactions.export');
    });

require __DIR__.'/auth.php';