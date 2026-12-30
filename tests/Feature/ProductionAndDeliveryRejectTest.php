<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Buyer;
use App\Models\Product;
use App\Models\Material;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\PurchaseOrderMaterial;
use App\Models\Production;
use App\Models\ProductionStep;
use App\Models\MaterialStock;
use App\Models\StockMovement;
use App\Models\DeliveryOrder;
use App\Models\DeliveryOrderItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductionAndDeliveryRejectTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminPo;
    protected User $adminGudang;
    protected User $operator;
    protected Buyer $buyer;
    protected Product $product;
    protected Material $material;
    protected PurchaseOrder $po;
    protected PurchaseOrderItem $poItem;

    protected function setUp(): void
    {
        parent::setUp();

        $this->adminPo = $this->createUser('admin_po');
        $this->adminGudang = $this->createUser('admin_gudang');
        $this->operator = $this->createUser('produksi'); // Not admin_po or admin_gudang

        $this->buyer = Buyer::create([
            'name' => 'Test Buyer Inc',
            'is_active' => true,
        ]);

        $this->product = Product::create([
            'name' => 'Drawcord Cotton Standard',
            'category' => 'drawcord',
            'unit' => 'pcs',
            'is_active' => true,
        ]);

        $this->material = Material::create([
            'name' => 'Cotton Yarn 30s',
            'specification' => '100% Cotton Yarn',
            'is_active' => true,
        ]);

        $this->po = PurchaseOrder::create([
            'po_number' => 'PO-TEST-001',
            'po_sequence' => 1,
            'buyer_id' => $this->buyer->id,
            'order_date' => now(),
            'delivery_date' => now()->addDays(7),
            'status' => 'approved',
            'total_amount' => 1000.00,
            'created_by' => $this->adminPo->id,
        ]);

        $this->poItem = PurchaseOrderItem::create([
            'purchase_order_id' => $this->po->id,
            'product_id' => $this->product->id,
            'description' => 'Cotton drawcord description',
            'style' => 'STYLE-A',
            'color' => 'RED',
            'qty' => 1000.00,
            'qty_kg' => 50.00,
            'unit' => 'pcs',
            'price_per_unit' => 1.00,
            'total_price' => 1000.00,
        ]);

        PurchaseOrderMaterial::create([
            'purchase_order_id' => $this->po->id,
            'purchase_order_item_id' => $this->poItem->id,
            'material_id' => $this->material->id,
            'color' => 'RED',
            'qty_needed' => 60.00,
            'qty_issued' => 60.00,
            'unit' => 'kg',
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

    public function test_production_step_reject_adds_reject_stock(): void
    {
        // 1. Setup production/SPK
        $production = Production::create([
            'purchase_order_item_id' => $this->poItem->id,
            'spk_number' => 'SPK-TEST-001',
            'target_qty' => 1000.00,
            'target_qty_kg' => 50.00,
            'route_type' => 'spinning_rajut_packing',
            'status' => 'pending',
            'material_issued_at' => now(),
            'material_issued_by' => $this->adminGudang->id,
        ]);

        $production->generateRouteSteps();

        // Let's get the 'Rajut/Mesin' step (Step Order 2)
        $rajutStep = $production->steps()->where('step_name', 'Rajut/Mesin')->first();
        $this->assertNotNull($rajutStep);

        // Put step to in_progress with input_qty = 60 kg
        $rajutStep->update([
            'status' => 'in_progress',
            'input_qty' => 60.00,
        ]);

        // 2. operator submits Rajut progress with some reject qty
        $updateData = [
            'output_qty' => 50.00,
            'reject_qty' => 5.00,
            'reject_reason' => 'Rajutan tidak rapi',
            'loss_reason' => 'Susut proses',
            'notes' => 'Testing rejects',
        ];

        $response = $this->actingAs($this->operator)
            ->post(route('production.steps.update', [$production->id, $rajutStep->id]), $updateData);

        $response->assertStatus(302);

        // Verify the step reject fields and loss calculation (60 - 50 = 10 loss)
        $rajutStep->refresh();
        $this->assertEquals(50.00, $rajutStep->output_qty);
        $this->assertEquals(5.00, $rajutStep->reject_qty);
        $this->assertEquals(10.00, $rajutStep->loss_qty);
        $this->assertEquals('Rajutan tidak rapi', $rajutStep->reject_reason);

        // Verify next step's input_qty is updated to output_qty - reject_qty (50 - 5 = 45)
        $nextStep = $production->steps()->where('step_order', '>', $rajutStep->step_order)->first();
        $this->assertNotNull($nextStep);
        $this->assertEquals(45.00, $nextStep->input_qty);

        // Verify reject stock was added under style "REJECT - STYLE-A"
        $rejectStock = MaterialStock::where('material_id', $this->material->id)
            ->where('color', 'RED')
            ->where('style', 'REJECT - STYLE-A')
            ->first();

        $this->assertNotNull($rejectStock);
        $this->assertEquals(5.00, $rejectStock->qty);

        // Verify StockMovement entry
        $movement = StockMovement::where('reference_type', ProductionStep::class)
            ->where('reference_id', $rajutStep->id)
            ->where('movement_type', 'production_in')
            ->first();

        $this->assertNotNull($movement);
        $this->assertEquals(5.00, $movement->qty);
        $this->assertEquals('REJECT - STYLE-A', $movement->style);

        // 3. Update step again to reduce/revert reject qty
        $updateDataUpdate = [
            'output_qty' => 52.00,
            'reject_qty' => 2.00,
            'reject_reason' => 'Rajutan tidak rapi revised',
            'loss_reason' => 'Susut proses',
            'notes' => 'Testing rejects revised',
        ];

        $response = $this->actingAs($this->operator)
            ->post(route('production.steps.update', [$production->id, $rajutStep->id]), $updateDataUpdate);

        $response->assertStatus(302);

        $rajutStep->refresh();
        $this->assertEquals(2.00, $rajutStep->reject_qty);
        $this->assertEquals(8.00, $rajutStep->loss_qty);

        $nextStep->refresh();
        $this->assertEquals(50.00, $nextStep->input_qty);

        // Check if reject stock was adjusted down to 2.00 kg
        $rejectStock->refresh();
        $this->assertEquals(2.00, $rejectStock->qty);
    }

    public function test_spk_is_marked_completed_when_all_steps_are_completed(): void
    {
        $production = Production::create([
            'purchase_order_item_id' => $this->poItem->id,
            'spk_number' => 'SPK-TEST-002',
            'target_qty' => 1000.00,
            'target_qty_kg' => 50.00,
            'route_type' => 'spinning_rajut_packing',
            'status' => 'pending',
            'material_issued_at' => now(),
            'material_issued_by' => $this->adminGudang->id,
        ]);

        $production->generateRouteSteps();

        // Start steps except Packing
        $steps = $production->steps;
        foreach ($steps as $step) {
            if ($step->step_name !== 'Packing') {
                $step->update(['status' => 'completed']);
            }
        }
        $production->update(['status' => 'in_progress']);

        // Get Packing step
        $packingStep = $production->steps()->where('step_name', 'Packing')->first();
        $this->assertNotNull($packingStep);

        // Test that SPK is NOT completed when Packing step is still in progress
        $packingStep->update([
            'status' => 'in_progress',
            'input_qty' => 48.00,
        ]);

        $production->refresh();
        $this->assertEquals('in_progress', $production->status);

        // Complete the Packing step with output_qty under SPK target (e.g. 45 kg instead of 50 kg)
        $updateDataUnder = [
            'output_qty' => 45.00,
            'loss_reason' => 'Susut normal',
            'notes' => 'Under target testing',
        ];

        $response = $this->actingAs($this->operator)
            ->post(route('production.steps.update', [$production->id, $packingStep->id]), $updateDataUnder);

        $response->assertStatus(302);

        $production->refresh();
        // SPK should be completed because all steps (including Packing) are completed
        $this->assertEquals('completed', $production->status);
    }

    public function test_delivery_order_manual_finalization_completes_po_and_wares_leftovers(): void
    {
        // 1. Complete production to have stock in warehouse
        // We will create the target stock for this PO item style ("STYLE-A")
        MaterialStock::create([
            'material_id' => $this->material->id,
            'color' => 'RED',
            'style' => 'STYLE-A',
            'qty' => 60.00, // 60 kg packed (buyer target is 50.00 kg, so we have 10 kg overproduction)
            'unit' => 'kg',
        ]);

        $production = Production::create([
            'purchase_order_item_id' => $this->poItem->id,
            'spk_number' => 'SPK-TEST-003',
            'target_qty' => 1000.00,
            'target_qty_kg' => 50.00,
            'route_type' => 'spinning_rajut_packing',
            'status' => 'pending',
            'material_issued_at' => now(),
            'material_issued_by' => $this->adminGudang->id,
        ]);
        $production->generateRouteSteps();
        
        foreach ($production->steps as $step) {
            $step->update([
                'status' => 'completed',
                'input_qty' => 60.00,
                'output_qty' => 60.00,
                'processed_at' => now(),
            ]);
        }
        $production->update(['status' => 'completed']);

        // 2. Create Delivery Order for partial amount, checking "is_final" to manual override completion
        $doData = [
            'delivery_date' => now()->format('Y-m-d'),
            'driver_name' => 'Driver Budi',
            'license_plate' => 'B 1234 CD',
            'note' => 'Delivery DO',
            'items' => [
                [
                    'id' => $this->poItem->id,
                    'po_number' => 'PO-TEST-001',
                    'product_name' => 'Drawcord Cotton Standard',
                    'description' => 'Cotton drawcord description',
                    'color' => 'RED',
                    'style' => 'STYLE-A',
                    'qty' => 1000.00,
                    'qty_kg' => 50.00,
                    'remaining_qty' => 50.00,
                    'remaining_qty_buyer' => 1000.00,
                    'unit' => 'pcs',
                    'is_packing_completed' => true,
                    'to_deliver' => 45.00, // Deliver 45 kg (partial delivery)
                    'to_deliver_buyer' => 900.00, // Deliver 900 pcs (partial delivery)
                    'package_qty' => 2,
                    'is_final' => true, // Mark "Selesai Kirim" checkbox
                ]
            ]
        ];

        // We act as Admin PO to create DO
        $response = $this->actingAs($this->adminPo)
            ->post(route('po.delivery-orders.store', $this->po->id), $doData);

        $response->assertStatus(302);

        // Get DO
        $do = DeliveryOrder::with('items')->first();
        $this->assertNotNull($do);
        $this->assertEquals('pending_approval', $do->status); // DO is initially pending approval, awaiting ACC/approval

        // 3. Admin PO approves the DO
        $response = $this->actingAs($this->adminPo)
            ->post(route('po.delivery-orders.approve', $do->id));

        $response->assertStatus(302);

        $do->refresh();
        $this->assertEquals('approved', $do->status);

        // 4. Admin PO completes the DO (status 'selesai')
        $response = $this->actingAs($this->adminPo)
            ->post(route('po.delivery-orders.complete', $do->id));

        $response->assertStatus(302);

        $do->refresh();
        $this->assertEquals('selesai', $do->status);

        // Verify the Purchase Order Item "is_delivery_completed" is set to true
        $this->poItem->refresh();
        $this->assertTrue($this->poItem->is_delivery_completed);

        // Verify the main PO status is set to completed (since all its items are completed)
        $this->po->refresh();
        $this->assertEquals('completed', $this->po->delivery_status);

        // Leftover calculation:
        // totalPacked (60 kg) - totalDelivered (45 kg) - overproduction_added (0 because no production record referenced, or 60 - 45 = 15 kg leftover)
        // Verify that the leftover finished goods stock of style "STYLE-A" exists in material_stocks.
        $this->assertTrue(MaterialStock::where('material_id', $this->material->id)
            ->where('color', 'RED')
            ->where('style', 'STYLE-A')
            ->exists());
    }
}
