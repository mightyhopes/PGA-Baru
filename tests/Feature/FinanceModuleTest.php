<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Buyer;
use App\Models\Product;
use App\Models\Material;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Production;
use App\Models\DeliveryOrder;
use App\Models\DeliveryOrderItem;
use App\Models\DyeingOrder;
use App\Models\DyeingOrderItem;
use App\Models\Supplier;
use App\Models\FinanceTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinanceModuleTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $financeUser;
    private User $gudangUser;
    private Buyer $buyer;
    private Supplier $supplier;
    private Product $product;
    private Material $material;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = $this->createUser('super_admin');
        $this->financeUser = $this->createUser('finance');
        $this->gudangUser = $this->createUser('admin_gudang');

        $this->buyer = Buyer::create([
            'name' => 'Buyer Retail Corp',
            'company' => 'Buyer Retail Corp',
            'is_active' => true,
        ]);

        $this->supplier = Supplier::create([
            'name' => 'PT Warna Indah Celup',
            'is_active' => true,
        ]);

        $this->product = Product::create([
            'name' => 'Socks Standard Fit',
            'category' => 'socks',
            'unit' => 'pcs',
            'is_active' => true,
        ]);

        $this->material = Material::create([
            'name' => 'Cotton Combed 30s Yarn',
            'unit' => 'kg',
            'is_active' => true,
        ]);
    }

    private function createUser(string $role): User
    {
        $user = User::factory()->make(['role' => $role]);
        $user->email_verified_at = now();
        $user->is_active = true;
        $user->save();
        return $user;
    }

    /**
     * Test role-based access control for Finance routes.
     */
    public function test_finance_access_control(): void
    {
        // 1. Finance user has access to finance dashboard
        $response = $this->actingAs($this->financeUser)->get(route('finance.dashboard'));
        $response->assertStatus(200);

        // 2. Admin has access to finance dashboard
        $response = $this->actingAs($this->admin)->get(route('finance.dashboard'));
        $response->assertStatus(200);

        // 3. Admin Gudang does NOT have access (403)
        $response = $this->actingAs($this->gudangUser)->get(route('finance.dashboard'));
        $response->assertStatus(403);
    }

    /**
     * Test paying customer invoice (Delivery Order).
     */
    public function test_pay_invoice_generates_transaction(): void
    {
        // Create PO
        $po = PurchaseOrder::create([
            'po_number' => 'PO-001-TEST',
            'buyer_id' => $this->buyer->id,
            'status' => 'approved',
            'order_date' => now()->format('Y-m-d'),
            'delivery_status' => 'partial',
            'total_amount' => 5000000.00,
            'created_by' => $this->admin->id,
        ]);

        $poItem = PurchaseOrderItem::create([
            'purchase_order_id' => $po->id,
            'product_id' => $this->product->id,
            'qty' => 1000,
            'price_per_unit' => 5000,
        ]);

        // Create DO (Invoice)
        $do = DeliveryOrder::create([
            'do_number' => 'DO-2607-001',
            'invoice_number' => 'INV-2026-07-0001',
            'buyer_id' => $this->buyer->id,
            'delivery_date' => now()->format('Y-m-d'),
            'status' => 'selesai',
            'payment_status' => 'unpaid',
        ]);

        DeliveryOrderItem::create([
            'delivery_order_id' => $do->id,
            'purchase_order_item_id' => $poItem->id,
            'delivered_qty' => 1000,
        ]);

        // Pay Invoice
        $response = $this->actingAs($this->financeUser)->post(route('finance.invoices.pay', $do->id));
        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        // Check DO state
        $do->refresh();
        $this->assertEquals('paid', $do->payment_status);
        $this->assertNotNull($do->paid_at);

        // Check Finance Transaction
        $this->assertDatabaseHas('finance_transactions', [
            'type' => 'in',
            'amount' => 5000000.00,
            'category' => 'invoice_payment',
            'reference_type' => DeliveryOrder::class,
            'reference_id' => $do->id,
        ]);
    }

    /**
     * Test updating Proforma Invoice status (DP and final payment).
     */
    public function test_update_proforma_status_generates_transaction(): void
    {
        $po = PurchaseOrder::create([
            'po_number' => 'PO-002-TEST',
            'buyer_id' => $this->buyer->id,
            'status' => 'approved',
            'order_date' => now()->format('Y-m-d'),
            'delivery_status' => 'pending',
            'total_amount' => 10000000.00,
            'pi_payment_status' => 'unpaid',
            'created_by' => $this->admin->id,
        ]);

        // Pay DP
        $response = $this->actingAs($this->financeUser)->post(route('finance.proforma-invoices.update-status', $po->id), [
            'pi_payment_status' => 'dp_paid',
            'dp_amount' => 3000000.00,
        ]);
        $response->assertRedirect();

        $po->refresh();
        $this->assertEquals('dp_paid', $po->pi_payment_status);

        $this->assertDatabaseHas('finance_transactions', [
            'type' => 'in',
            'amount' => 3000000.00,
            'category' => 'invoice_payment',
            'reference_type' => PurchaseOrder::class,
            'reference_id' => $po->id,
        ]);

        // Pay full remainder
        $response = $this->actingAs($this->financeUser)->post(route('finance.proforma-invoices.update-status', $po->id), [
            'pi_payment_status' => 'paid',
        ]);
        $response->assertRedirect();

        $po->refresh();
        $this->assertEquals('paid', $po->pi_payment_status);
        $this->assertNotNull($po->pi_paid_at);

        // Remaining 7M should be logged
        $this->assertDatabaseHas('finance_transactions', [
            'type' => 'in',
            'amount' => 7000000.00,
            'category' => 'invoice_payment',
            'reference_type' => PurchaseOrder::class,
            'reference_id' => $po->id,
        ]);
    }

    /**
     * Test paying dyeing order supplier bill.
     */
    public function test_pay_dyeing_order_generates_transaction(): void
    {
        $dyeing = DyeingOrder::create([
            'dyeing_number' => 'CEL-2026-07-001',
            'supplier_id' => $this->supplier->id,
            'status' => 'received',
            'sent_date' => now()->format('Y-m-d'),
            'payment_status' => 'unpaid',
            'created_by' => $this->admin->id,
        ]);

        DyeingOrderItem::create([
            'dyeing_order_id' => $dyeing->id,
            'material_id' => $this->material->id,
            'original_color' => 'WHITE',
            'target_color' => 'RED',
            'target_style' => 'STYLE-A',
            'qty_sent' => 200,
            'unit' => 'kg',
            'price_per_kg' => 15000,
            'total_price' => 3000000,
        ]);

        // Pay Dyeing Order
        $response = $this->actingAs($this->financeUser)->post(route('finance.dyeing-orders.pay', $dyeing->id));
        $response->assertRedirect();

        $dyeing->refresh();
        $this->assertEquals('paid', $dyeing->payment_status);
        $this->assertNotNull($dyeing->paid_at);

        $this->assertDatabaseHas('finance_transactions', [
            'type' => 'out',
            'amount' => 3000000.00,
            'category' => 'dyeing_payment',
            'reference_type' => DyeingOrder::class,
            'reference_id' => $dyeing->id,
        ]);
    }

    /**
     * Test CRUD of manual cash flow entries.
     */
    public function test_manual_cash_transactions_crud(): void
    {
        // 1. Store
        $response = $this->actingAs($this->financeUser)->post(route('finance.transactions.store'), [
            'type' => 'out',
            'amount' => 1250000.00,
            'transaction_date' => '2026-07-13',
            'category' => 'operational',
            'description' => 'Pembelian ATK & kertas print',
        ]);
        $response->assertRedirect();

        $this->assertDatabaseHas('finance_transactions', [
            'type' => 'out',
            'amount' => 1250000.00,
            'category' => 'operational',
            'description' => 'Pembelian ATK & kertas print',
        ]);

        $tx = FinanceTransaction::where('category', 'operational')->first();

        // 2. Update
        $response = $this->actingAs($this->financeUser)->put(route('finance.transactions.update', $tx->id), [
            'amount' => 1500000.00,
            'transaction_date' => '2026-07-13',
            'category' => 'operational',
            'description' => 'Pembelian ATK & kertas print plus tinta printer',
        ]);
        $response->assertRedirect();

        $tx->refresh();
        $this->assertEquals(1500000.00, (float) $tx->amount);
        $this->assertEquals('Pembelian ATK & kertas print plus tinta printer', $tx->description);

        // 3. Destroy
        $response = $this->actingAs($this->financeUser)->delete(route('finance.transactions.destroy', $tx->id));
        $response->assertRedirect();

        $this->assertDatabaseMissing('finance_transactions', [
            'id' => $tx->id
        ]);
    }

    /**
     * Test that automatic transactions linked to business docs cannot be edited or deleted manually.
     */
    public function test_automatic_transactions_cannot_be_modified_manually(): void
    {
        $po = PurchaseOrder::create([
            'po_number' => 'PO-003-TEST',
            'buyer_id' => $this->buyer->id,
            'status' => 'approved',
            'order_date' => now()->format('Y-m-d'),
            'delivery_status' => 'pending',
            'total_amount' => 500000,
            'created_by' => $this->admin->id,
        ]);

        $autoTx = FinanceTransaction::create([
            'transaction_number' => 'FT-AUTO001',
            'type' => 'in',
            'amount' => 500000,
            'transaction_date' => now(),
            'category' => 'invoice_payment',
            'reference_type' => PurchaseOrder::class,
            'reference_id' => $po->id,
            'description' => 'Automatic payment log',
            'created_by' => $this->financeUser->id,
        ]);

        // Attempt manual update
        $response = $this->actingAs($this->financeUser)->put(route('finance.transactions.update', $autoTx->id), [
            'amount' => 999999,
            'transaction_date' => now()->format('Y-m-d'),
            'category' => 'operational',
            'description' => 'Malicious update',
        ]);
        $response->assertSessionHasErrors();
        $autoTx->refresh();
        $this->assertEquals(500000, (float) $autoTx->amount);

        // Attempt manual delete
        $response = $this->actingAs($this->financeUser)->delete(route('finance.transactions.destroy', $autoTx->id));
        $response->assertSessionHasErrors();
        $this->assertDatabaseHas('finance_transactions', ['id' => $autoTx->id]);
    }

    /**
     * Test toggling PI approval by Finance.
     */
    public function test_finance_approval_toggle_pi(): void
    {
        $po = PurchaseOrder::create([
            'po_number' => 'PO-APPROVE-TEST',
            'buyer_id' => $this->buyer->id,
            'status' => 'approved',
            'order_date' => now()->format('Y-m-d'),
            'delivery_status' => 'pending',
            'total_amount' => 5000000.00,
            'created_by' => $this->admin->id,
        ]);

        $this->assertFalse((bool) $po->pi_approved_by_finance);

        // Approve PI
        $response = $this->actingAs($this->financeUser)->post(route('finance.proforma-invoices.toggle-approval', $po->id));
        $response->assertRedirect();

        $po->refresh();
        $this->assertTrue((bool) $po->pi_approved_by_finance);
        $this->assertNotNull($po->pi_approved_at);

        // Unapprove PI
        $response = $this->actingAs($this->financeUser)->post(route('finance.proforma-invoices.toggle-approval', $po->id));
        $response->assertRedirect();

        $po->refresh();
        $this->assertFalse((bool) $po->pi_approved_by_finance);
        $this->assertNull($po->pi_approved_at);
    }

    /**
     * Test toggling Invoice & Packing List approvals by Finance.
     */
    public function test_finance_approval_toggle_invoice_and_packing_list(): void
    {
        $po = PurchaseOrder::create([
            'po_number' => 'PO-DO-TEST',
            'buyer_id' => $this->buyer->id,
            'status' => 'approved',
            'order_date' => now()->format('Y-m-d'),
            'delivery_status' => 'pending',
            'total_amount' => 5000000.00,
            'created_by' => $this->admin->id,
        ]);

        $do = DeliveryOrder::create([
            'buyer_id' => $this->buyer->id,
            'do_sequence' => 1,
            'purchase_order_id' => $po->id,
            'do_number' => 'SJ-TEST-001',
            'delivery_date' => now()->format('Y-m-d'),
            'status' => 'approved',
            'invoice_number' => 'INV-TEST-001',
            'created_by' => 'Admin Gudang',
        ]);

        $this->assertFalse((bool) $do->invoice_approved_by_finance);
        $this->assertFalse((bool) $do->packing_list_approved_by_finance);

        // Toggle Invoice Approval
        $response = $this->actingAs($this->financeUser)->post(route('finance.invoices.toggle-invoice-approval', $do->id));
        $response->assertRedirect();
        $do->refresh();
        $this->assertTrue((bool) $do->invoice_approved_by_finance);

        // Toggle Packing List Approval
        $response = $this->actingAs($this->financeUser)->post(route('finance.invoices.toggle-packing-list-approval', $do->id));
        $response->assertRedirect();
        $do->refresh();
        $this->assertTrue((bool) $do->packing_list_approved_by_finance);
    }

    /**
     * Test starting production fails if PI is not approved by Finance.
     */
    public function test_production_start_fails_without_finance_approval(): void
    {
        $po = PurchaseOrder::create([
            'po_number' => 'PO-PROD-TEST',
            'buyer_id' => $this->buyer->id,
            'status' => 'approved',
            'order_date' => now()->format('Y-m-d'),
            'delivery_status' => 'pending',
            'total_amount' => 5000000.00,
            'created_by' => $this->admin->id,
            'pi_approved_by_finance' => false,
        ]);

        $poItem = PurchaseOrderItem::create([
            'purchase_order_id' => $po->id,
            'product_id' => $this->product->id,
            'description' => 'Test Item',
            'style' => 'STYLE-B',
            'color' => 'BLUE',
            'qty' => 1000.00,
            'qty_kg' => 50.00,
            'unit' => 'pcs',
            'price_per_unit' => 1.00,
            'total_price' => 1000.00,
        ]);

        $production = Production::create([
            'purchase_order_item_id' => $poItem->id,
            'spk_number' => 'SPK-TEST-002',
            'target_qty' => 1000.00,
            'target_qty_kg' => 50.00,
            'route_type' => 'spinning_rajut_packing',
            'status' => 'pending',
        ]);

        $gudangUser = User::factory()->create(['role' => 'admin_gudang', 'is_active' => true]);

        // Attempt to start production should fail
        $response = $this->actingAs($gudangUser)->post(route('production.start', $production->id));
        $response->assertSessionHasErrors('error');
        $this->assertEquals('pending', $production->fresh()->status);

        // Approve PI
        $po->update(['pi_approved_by_finance' => true]);

        // Attempt to start production should not return PI error (it might fail on stock or material list validation, but not PI validation)
        $response = $this->actingAs($gudangUser)->post(route('production.start', $production->id));
        
        $errors = session('errors');
        $errorMsg = '';
        if ($errors) {
            if (is_array($errors)) {
                $errorMsg = $errors['error'] ?? '';
            } else if (method_exists($errors, 'first')) {
                $errorMsg = $errors->first('error');
            } else if (method_exists($errors, 'getBag')) {
                $errorMsg = $errors->getBag('default')->first('error');
            }
        }
        $this->assertNotEquals('Bahan baku tidak dapat dikeluarkan karena Proforma Invoice (PI) belum di-ACC oleh Finance.', $errorMsg);
    }

    /**
     * Test dispatching delivery order fails if Invoice/Packing List is not approved by Finance.
     */
    public function test_delivery_order_dispatch_fails_without_finance_approval(): void
    {
        $po = PurchaseOrder::create([
            'po_number' => 'PO-DISP-TEST',
            'buyer_id' => $this->buyer->id,
            'status' => 'approved',
            'order_date' => now()->format('Y-m-d'),
            'delivery_status' => 'pending',
            'total_amount' => 5000000.00,
            'created_by' => $this->admin->id,
        ]);

        $do = DeliveryOrder::create([
            'buyer_id' => $this->buyer->id,
            'do_sequence' => 1,
            'purchase_order_id' => $po->id,
            'do_number' => 'SJ-DISP-001',
            'delivery_date' => now()->format('Y-m-d'),
            'status' => 'approved',
            'invoice_number' => 'INV-DISP-001',
            'created_by' => 'Admin Gudang',
            'invoice_approved_by_finance' => false,
            'packing_list_approved_by_finance' => false,
        ]);

        $gudangUser = User::factory()->create(['role' => 'admin_gudang', 'is_active' => true]);

        // Attempt to dispatch should fail
        $response = $this->actingAs($gudangUser)->post(route('po.delivery-orders.dispatch', $do->id));
        $response->assertSessionHasErrors('error');
        $this->assertEquals('approved', $do->fresh()->status);

        // Approve both
        $do->update([
            'invoice_approved_by_finance' => true,
            'packing_list_approved_by_finance' => true,
        ]);

        // Attempt to dispatch should succeed
        $response = $this->actingAs($gudangUser)->post(route('po.delivery-orders.dispatch', $do->id));
        $response->assertRedirect();
        $this->assertEquals('sedang_dikirim', $do->fresh()->status);
    }

    /**
     * Test notification is dispatched to finance when PO is approved or DO is created.
     */
    public function test_finance_approval_notifications(): void
    {
        // 1. Test PO approval triggers Proforma Invoice notification to Finance users
        $po = PurchaseOrder::create([
            'po_number' => 'PO-NOTIF-TEST',
            'buyer_id' => $this->buyer->id,
            'created_by' => $this->admin->id,
            'status' => 'submitted',
            'order_date' => now()->format('Y-m-d'),
            'pi_payment_status' => 'unpaid',
            'delivery_status' => 'pending',
            'total_amount' => 500000,
        ]);

        $item = PurchaseOrderItem::create([
            'purchase_order_id' => $po->id,
            'product_id' => $this->product->id,
            'description' => 'Test Item',
            'qty' => 100,
            'qty_kg' => 10,
            'unit' => 'pcs',
            'price_per_unit' => 5000,
            'total_price' => 500000,
        ]);

        // Verify no notification yet
        $this->assertEquals(0, $this->financeUser->fresh()->notifications()->count());

        // Approve PO
        (new \App\Services\ApprovalService())->approve($po, $this->admin->id);

        // Verify Finance user has notification
        $this->assertEquals(1, $this->financeUser->fresh()->notifications()->count());
        $notification = $this->financeUser->fresh()->notifications()->first();
        $this->assertEquals('finance_approval_needed', $notification->data['type']);
        $this->assertEquals('Proforma Invoice Menunggu ACC', $notification->data['title']);

        // 2. Test DO creation triggers Invoice & Packing List notification to Finance users
        // Complete the production steps so that DO creation doesn't fail validation
        $production = Production::where('purchase_order_item_id', $item->id)->first();
        if ($production) {
            foreach ($production->steps as $step) {
                $step->update([
                    'status' => 'completed',
                    'input_qty' => 50.00,
                    'output_qty' => 50.00,
                    'processed_at' => now(),
                ]);
            }
            $production->update(['status' => 'completed']);
        }

        // Reset notifications
        $this->financeUser->notifications()->delete();

        // Create DO via endpoint
        $response = $this->actingAs($this->admin)->post(route('po.delivery-orders.store', $po->id), [
            'delivery_date' => now()->format('Y-m-d'),
            'driver_name' => 'Driver Jono',
            'license_plate' => 'B 1234 CD',
            'note' => 'DO Test Notif',
            'items' => [
                [
                    'id' => $item->id,
                    'to_deliver' => 10,
                    'to_deliver_buyer' => 100,
                    'is_final' => true,
                    'package_qty' => 1,
                ]
            ]
        ]);

        $response->assertRedirect();
        
        // Verify Finance user got notification for Invoice/Packing List
        $this->assertEquals(1, $this->financeUser->fresh()->notifications()->count());
        $notification = $this->financeUser->fresh()->notifications()->first();
        $this->assertEquals('finance_approval_needed', $notification->data['type']);
        $this->assertEquals('Invoice & Packing List Menunggu ACC', $notification->data['title']);
    }
}
