<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\DyeingOrder;
use App\Models\Supplier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DyeingOrderRoleTest extends TestCase
{
    use RefreshDatabase;

    protected Supplier $supplier;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed data manually
        $this->supplier = Supplier::create([
            'name' => 'PT Test Dyeing',
            'type' => 'dyeing_partner',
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

    private function createDyeingOrder(): DyeingOrder
    {
        return DyeingOrder::create([
            'dyeing_number' => 'PFT-2606001',
            'supplier_id' => $this->supplier->id,
            'status' => 'sent',
            'sent_date' => now()->format('Y-m-d'),
        ]);
    }

    /**
     * Test admin_po can access the Dyeing Orders listing and details.
     */
    public function test_admin_po_can_access_dyeing_orders_index_and_show(): void
    {
        $adminPo = $this->createUser('admin_po');
        $order = $this->createDyeingOrder();

        $response = $this->actingAs($adminPo)->get(route('po.dyeing-orders.index'));
        $response->assertStatus(200);

        $response = $this->actingAs($adminPo)->get(route('po.dyeing-orders.show', $order->id));
        $response->assertStatus(200);
    }

    /**
     * Test admin_gudang can also access index and show of po.dyeing-orders (read-only).
     */
    public function test_admin_gudang_can_access_dyeing_orders_index_and_show_read_only(): void
    {
        $adminGudang = $this->createUser('admin_gudang');
        $order = $this->createDyeingOrder();

        $response = $this->actingAs($adminGudang)->get(route('po.dyeing-orders.index'));
        $response->assertStatus(200);

        $response = $this->actingAs($adminGudang)->get(route('po.dyeing-orders.show', $order->id));
        $response->assertStatus(200);
    }

    /**
     * Test admin_po can access create/store/edit/update/delete.
     */
    public function test_admin_po_can_manage_dyeing_orders(): void
    {
        $adminPo = $this->createUser('admin_po');
        $order = $this->createDyeingOrder();

        $response = $this->actingAs($adminPo)->get(route('po.dyeing-orders.create'));
        $response->assertStatus(200);

        $response = $this->actingAs($adminPo)->get(route('po.dyeing-orders.edit', $order->id));
        $response->assertStatus(200);
    }

    /**
     * Test admin_gudang CANNOT access write methods of po.dyeing-orders (returns 403).
     */
    public function test_admin_gudang_cannot_manage_dyeing_orders(): void
    {
        $adminGudang = $this->createUser('admin_gudang');
        $order = $this->createDyeingOrder();

        $response = $this->actingAs($adminGudang)->get(route('po.dyeing-orders.create'));
        $response->assertStatus(403);

        $response = $this->actingAs($adminGudang)->get(route('po.dyeing-orders.edit', $order->id));
        $response->assertStatus(403);

        $response = $this->actingAs($adminGudang)->post(route('po.dyeing-orders.store'), []);
        $response->assertStatus(403);

        $response = $this->actingAs($adminGudang)->put(route('po.dyeing-orders.update', $order->id), []);
        $response->assertStatus(403);

        $response = $this->actingAs($adminGudang)->delete(route('po.dyeing-orders.destroy', $order->id));
        $response->assertStatus(403);
    }

    /**
     * Test admin_gudang can access receiving index.
     */
    public function test_admin_gudang_can_access_receiving_index(): void
    {
        $adminGudang = $this->createUser('admin_gudang');
        $order = \App\Models\DyeingOrder::create([
            'dyeing_number' => 'POC-TEST-01',
            'supplier_id' => $this->supplier->id,
            'order_date' => now()->format('Y-m-d'),
            'sent_date' => now()->format('Y-m-d'),
            'status' => 'sent',
            'created_by' => $adminGudang->id,
        ]);

        $response = $this->actingAs($adminGudang)->get(route('warehouse.dyeing-orders.receive.create', $order->id));
        $response->assertStatus(200);
    }

    public function test_admin_po_cannot_access_receiving_index(): void
    {
        $adminPo = $this->createUser('admin_po');
        $order = \App\Models\DyeingOrder::create([
            'dyeing_number' => 'POC-TEST-02',
            'supplier_id' => $this->supplier->id,
            'order_date' => now()->format('Y-m-d'),
            'sent_date' => now()->format('Y-m-d'),
            'status' => 'sent',
            'created_by' => $adminPo->id,
        ]);

        $response = $this->actingAs($adminPo)->get(route('warehouse.dyeing-orders.receive.create', $order->id));
        $response->assertStatus(403);
    }
}
