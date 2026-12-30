<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\DyeingOrder;
use App\Models\DyeingOrderItem;
use App\Models\DyeingReceipt;
use App\Models\DyeingReceiptItem;
use App\Models\Material;
use App\Models\MaterialStock;
use App\Models\Supplier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DyeingRejectTest extends TestCase
{
    use RefreshDatabase;

    protected Supplier $supplier;
    protected Material $material;
    protected User $adminPo;
    protected User $adminGudang;

    protected function setUp(): void
    {
        parent::setUp();

        $this->supplier = Supplier::create([
            'name' => 'PT Test Dyeing Partner',
            'type' => 'dyeing_partner',
        ]);

        $this->material = Material::create([
            'name' => 'Cotton Combed 30s',
            'specification' => '100% Cotton',
            'is_active' => true,
        ]);

        $this->adminPo = $this->createUser('admin_po');
        $this->adminGudang = $this->createUser('admin_gudang');
    }

    private function createUser(string $role): User
    {
        $user = User::factory()->make(['role' => $role]);
        $user->email_verified_at = now();
        $user->is_active = true;
        $user->save();
        return $user;
    }

    public function test_dyeing_receipt_partial_reject_flow(): void
    {
        // 1. Setup initial stock of RAW WHITE for the material
        MaterialStock::create([
            'material_id' => $this->material->id,
            'color' => 'RAW WHITE',
            'style' => '-',
            'qty' => 500.00,
            'unit' => 'kg',
        ]);

        // 2. Admin PO creates a Dyeing Order to dye 100 kg of RAW WHITE into NAVY BLUE
        $orderData = [
            'supplier_id' => $this->supplier->id,
            'sent_date' => now()->format('Y-m-d'),
            'note' => 'Test dyeing order',
            'items' => [
                [
                    'material_id' => $this->material->id,
                    'original_color' => 'RAW WHITE',
                    'target_color' => 'NAVY BLUE',
                    'target_style' => 'Standard',
                    'qty_sent' => 100.00,
                    'unit' => 'kg',
                ]
            ]
        ];

        $response = $this->actingAs($this->adminPo)->post(route('po.dyeing-orders.store'), $orderData);
        $response->assertRedirect(route('po.dyeing-orders.index'));

        // Verify original stock is reduced
        $this->assertEquals(400.00, MaterialStock::where('material_id', $this->material->id)->where('color', 'RAW WHITE')->first()->qty);

        // Get the created Dyeing Order
        $dyeingOrder = DyeingOrder::with('items')->first();
        $this->assertNotNull($dyeingOrder);
        $this->assertEquals('sent', $dyeingOrder->status);
        $orderItem = $dyeingOrder->items->first();

        // 3. Admin Gudang receives the full 100 kg in the warehouse
        $receiptData = [
            'received_date' => now()->format('Y-m-d'),
            'note' => 'All goods received',
            'items' => [
                [
                    'dyeing_order_item_id' => $orderItem->id,
                    'qty_received' => 100.00,
                    'qty_loss' => 0.00,
                ]
            ]
        ];

        $response = $this->actingAs($this->adminGudang)->post(route('warehouse.dyeing-orders.receive.store', $dyeingOrder->id), $receiptData);
        $response->assertRedirect(route('po.dyeing-orders.show', $dyeingOrder->id));

        // Verify target color stock is added
        $navyStock = MaterialStock::where('material_id', $this->material->id)->where('color', 'NAVY BLUE')->first();
        $this->assertNotNull($navyStock);
        $this->assertEquals(100.00, $navyStock->qty);

        $receiptItem = DyeingReceiptItem::first();
        $this->assertNotNull($receiptItem);
        $this->assertEquals(0.00, $receiptItem->qty_rejected);

        // 4. Admin PO reviews the receipt and rejects 25 kg as defective
        $reprocessData = [
            'supplier_id' => $this->supplier->id,
            'reject_receipt_item_id' => $receiptItem->id,
            'sent_date' => now()->format('Y-m-d'),
            'note' => 'Reprocess 25kg defective Navy Blue',
            'items' => [
                [
                    'material_id' => $this->material->id,
                    'original_color' => 'NAVY BLUE', // Returned yarn is NAVY BLUE
                    'target_color' => 'NAVY BLUE',
                    'target_style' => 'Standard',
                    'qty_sent' => 25.00,
                    'unit' => 'kg',
                ]
            ]
        ];

        $response = $this->actingAs($this->adminPo)->post(route('po.dyeing-orders.store'), $reprocessData);
        $response->assertRedirect(route('po.dyeing-orders.show', $dyeingOrder->id));

        // Verify the original receipt item has qty_rejected = 25
        $receiptItem->refresh();
        $this->assertEquals(25.00, $receiptItem->qty_rejected);

        // Verify the Navy Blue stock is reduced by 25 kg (sent back to supplier)
        $navyStock->refresh();
        $this->assertEquals(75.00, $navyStock->qty);

        // Verify a new reprocess Dyeing Order was created with a suffix and parent_id
        $reprocessOrder = DyeingOrder::orderBy('id', 'desc')->first();
        $this->assertNotEquals($dyeingOrder->id, $reprocessOrder->id);
        $this->assertStringContainsString('-R', $reprocessOrder->dyeing_number);
        $this->assertEquals($receiptItem->id, $reprocessOrder->reject_receipt_item_id);
        $this->assertEquals($dyeingOrder->id, $reprocessOrder->parent_id);

        // Verify index page only lists main POs (hides sub POs)
        $indexResponse = $this->actingAs($this->adminPo)->get(route('po.dyeing-orders.index'));
        $indexResponse->assertStatus(200);
        $orders = $indexResponse->original->getData()['page']['props']['orders']['data'];
        $orderIds = collect($orders)->pluck('id');
        $this->assertTrue($orderIds->contains($dyeingOrder->id));
        $this->assertFalse($orderIds->contains($reprocessOrder->id));

        // Verify direct show page access for sub PO redirects to parent PO
        $showSubResponse = $this->actingAs($this->adminPo)->get(route('po.dyeing-orders.show', $reprocessOrder->id));
        $showSubResponse->assertRedirect(route('po.dyeing-orders.show', $dyeingOrder->id));

        // 5. Verify validation: Admin PO cannot reject more than remaining good received quantity
        // The remaining good received is: 100 received - 25 rejected = 75 kg.
        // If they try to reject 80 kg, it should fail.
        $invalidReprocessData = [
            'supplier_id' => $this->supplier->id,
            'reject_receipt_item_id' => $receiptItem->id,
            'sent_date' => now()->format('Y-m-d'),
            'note' => 'Invalid reprocess of 80kg',
            'items' => [
                [
                    'material_id' => $this->material->id,
                    'original_color' => 'NAVY BLUE',
                    'target_color' => 'NAVY BLUE',
                    'target_style' => 'Standard',
                    'qty_sent' => 80.00,
                    'unit' => 'kg',
                ]
            ]
        ];

        $response = $this->actingAs($this->adminPo)->post(route('po.dyeing-orders.store'), $invalidReprocessData);
        $response->assertSessionHasErrors(['items']);
        
        // Assert qty_rejected is still 25
        $receiptItem->refresh();
        $this->assertEquals(25.00, $receiptItem->qty_rejected);
    }
}
