<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Supplier;
use App\Models\Material;
use App\Models\OutgoingOrder;
use App\Models\FinanceTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OutgoingOrderTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $adminPo;
    private User $gudangUser;
    private User $financeUser;
    private Supplier $supplier;
    private Material $material;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = $this->createUser('super_admin');
        $this->adminPo = $this->createUser('admin_po');
        $this->gudangUser = $this->createUser('admin_gudang');
        $this->financeUser = $this->createUser('finance');

        $this->supplier = Supplier::create([
            'name' => 'PT Latex Nusantara',
            'type' => 'supplier',
            'is_active' => true,
        ]);

        $this->material = Material::create([
            'name' => 'Latex Spandex Premium',
            'category' => 'latex',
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
     * Test role-based access control for PO Keluar.
     */
    public function test_po_keluar_access_control(): void
    {
        // 1. Guest cannot access PO Keluar index
        $response = $this->get(route('po.outgoing-orders.index'));
        $response->assertRedirect(route('login'));

        // 2. Admin Gudang has read-only access to index
        $response = $this->actingAs($this->gudangUser)->get(route('po.outgoing-orders.index'));
        $response->assertStatus(200);

        // 3. Admin Gudang cannot access create page
        $response = $this->actingAs($this->gudangUser)->get(route('po.outgoing-orders.create'));
        $response->assertStatus(403);

        // 4. Admin PO can access create page
        $response = $this->actingAs($this->adminPo)->get(route('po.outgoing-orders.create'));
        $response->assertStatus(200);
    }

    /**
     * Test creating a PO Keluar (Outgoing Purchase Order).
     */
    public function test_create_po_keluar(): void
    {
        $response = $this->actingAs($this->adminPo)->post(route('po.outgoing-orders.store'), [
            'supplier_id' => $this->supplier->id,
            'order_date' => now()->format('Y-m-d'),
            'term_of_payment' => 'Net 30',
            'currency' => 'IDR',
            'has_ppn' => true,
            'note' => 'Pembelian latex spandex bulanan',
            'items' => [
                [
                    'material_name' => $this->material->name,
                    'qty' => 150.50,
                    'price_per_unit' => 45000,
                    'unit' => 'kg',
                ],
                [
                    'material_name' => 'Karton Box Baru',
                    'qty' => 50,
                    'price_per_unit' => 5000,
                    'unit' => 'pcs',
                ]
            ]
        ]);

        $response->assertRedirect(route('po.outgoing-orders.index'));

        // Assert database records exist
        $this->assertDatabaseHas('outgoing_orders', [
            'supplier_id' => $this->supplier->id,
            'term_of_payment' => 'Net 30',
            'has_ppn' => 1,
            'payment_status' => 'unpaid',
        ]);

        $order = OutgoingOrder::first();
        $this->assertNotNull($order);
        $this->assertStringStartsWith('PFT-', $order->order_number);

        // Verify existing material bound correctly
        $this->assertDatabaseHas('outgoing_order_items', [
            'outgoing_order_id' => $order->id,
            'material_id' => $this->material->id,
            'qty' => 150.50,
            'price_per_unit' => 45000,
            'total_price' => 150.50 * 45000,
            'unit' => 'kg',
        ]);

        // Verify new material auto-created as 'alat_kirim'
        $newMaterial = Material::where('name', 'Karton Box Baru')->first();
        $this->assertNotNull($newMaterial);
        $this->assertEquals('alat_kirim', $newMaterial->category);

        $this->assertDatabaseHas('outgoing_order_items', [
            'outgoing_order_id' => $order->id,
            'material_id' => $newMaterial->id,
            'qty' => 50,
            'price_per_unit' => 5000,
            'total_price' => 250000,
            'unit' => 'pcs',
        ]);
    }

    /**
     * Test marking PO Keluar as paid and generating finance transaction.
     */
    public function test_pay_po_keluar(): void
    {
        // 1. Create a PO Keluar
        $order = OutgoingOrder::create([
            'order_number' => 'POK-2607001',
            'supplier_id' => $this->supplier->id,
            'order_date' => now()->format('Y-m-d'),
            'term_of_payment' => 'COD',
            'has_ppn' => false,
            'status' => 'approved',
            'created_by' => $this->adminPo->id,
            'payment_status' => 'unpaid',
        ]);

        $order->items()->create([
            'material_id' => $this->material->id,
            'qty' => 10,
            'price_per_unit' => 10000,
            'total_price' => 100000,
            'unit' => 'kg',
        ]);

        $this->assertEquals(0, FinanceTransaction::count());

        // 2. Pay it via Finance/Super Admin
        $response = $this->actingAs($this->financeUser)->post(route('po.outgoing-orders.pay', $order->id));
        $response->assertRedirect();

        // 3. Verify status updated and transaction created
        $order->refresh();
        $this->assertEquals('paid', $order->payment_status);
        $this->assertNotNull($order->paid_at);

        $this->assertEquals(1, FinanceTransaction::count());
        $tx = FinanceTransaction::first();
        $this->assertEquals('out', $tx->type);
        $this->assertEquals(100000, $tx->amount);
        $this->assertEquals(OutgoingOrder::class, $tx->reference_type);
        $this->assertEquals($order->id, $tx->reference_id);
    }

    public function test_warehouse_can_view_outgoing_orders_monitoring(): void
    {
        $order = OutgoingOrder::create([
            'order_number' => 'POK-2607002',
            'supplier_id' => $this->supplier->id,
            'order_date' => now()->format('Y-m-d'),
            'term_of_payment' => 'COD',
            'currency' => 'IDR',
            'has_ppn' => false,
            'status' => 'approved',
            'created_by' => $this->adminPo->id,
            'payment_status' => 'unpaid',
        ]);

        $order->items()->create([
            'material_id' => $this->material->id,
            'qty' => 100,
            'received_qty' => 40,
            'price_per_unit' => 10000,
            'total_price' => 1000000,
            'unit' => 'kg',
        ]);

        $response = $this->actingAs($this->gudangUser)->get(route('warehouse.outgoing-orders.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Warehouse/OutgoingOrders/Index')
            ->has('orders.data', 1)
            ->has('summary')
        );
    }
}
