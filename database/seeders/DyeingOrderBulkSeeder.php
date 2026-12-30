<?php

namespace Database\Seeders;

use App\Models\DyeingOrder;
use App\Models\DyeingOrderItem;
use App\Models\Supplier;
use App\Models\PurchaseOrder;
use App\Models\Material;
use App\Models\User;
use Illuminate\Database\Seeder;

class DyeingOrderBulkSeeder extends Seeder
{
    public function run(): void
    {
        $suppliers = Supplier::all();
        if ($suppliers->isEmpty()) {
            $suppliers = collect([
                Supplier::create(['name' => 'PT Warna Jaya Celup', 'category' => 'dyeing', 'is_active' => true]),
                Supplier::create(['name' => 'PT Tekstil Indotex Celup', 'category' => 'dyeing', 'is_active' => true]),
                Supplier::create(['name' => 'PT Sinar Abadi Dyeing', 'category' => 'dyeing', 'is_active' => true]),
            ]);
        }

        $purchaseOrders = PurchaseOrder::all();
        $materials = Material::all();
        if ($materials->isEmpty()) {
            $materials = collect([
                Material::create(['name' => 'Benang 150D/48', 'category' => 'benang', 'unit' => 'kg', 'is_active' => true]),
                Material::create(['name' => 'Latex Spandex', 'category' => 'latex', 'unit' => 'kg', 'is_active' => true]),
                Material::create(['name' => 'Cotton Combed 30s', 'category' => 'cotton', 'unit' => 'kg', 'is_active' => true]),
            ]);
        }

        $user = User::where('role', 'super_admin')->first() ?? User::first();
        if (!$user) {
            $user = User::create([
                'name' => 'Super Admin',
                'email' => 'admin@pga.com',
                'password' => bcrypt('password'),
                'role' => 'super_admin',
            ]);
        }

        $colors = ['Maroon', 'Charcoal', 'Navy Blue', 'Emerald Green', 'Deep Black', 'Ruby Red', 'Mustard Gold', 'Olive Green', 'Royal Blue', 'Teal'];
        $styles = ['PGA-Sport-01', 'Elast-Premium-02', 'Classic-Style-03', 'Active-Pro-04', 'Dye-Fit-05'];

        // Get the latest DyeingOrder number to start sequence
        $latestOrder = DyeingOrder::orderBy('id', 'desc')->first();
        $sequence = 3; // default start sequence
        if ($latestOrder && preg_match('/PFT-(\d+)/', $latestOrder->dyeing_number, $matches)) {
            $sequence = intval($matches[1]) + 1;
        }

        for ($i = 0; $i < 20; $i++) {
            $dyeingNumber = 'PFT-' . str_pad($sequence + $i, 7, '0', STR_PAD_LEFT);
            $supplier = $suppliers->random();
            $po = $purchaseOrders->isNotEmpty() ? $purchaseOrders->random() : null;
            $status = $i % 2 === 0 ? 'sent' : 'completed';
            $sentDate = now()->subDays(rand(1, 30));

            $dyeingOrder = DyeingOrder::create([
                'dyeing_number' => $dyeingNumber,
                'supplier_id' => $supplier->id,
                'purchase_order_id' => $po ? $po->id : null,
                'sent_date' => $sentDate,
                'status' => $status,
                'note' => 'Bulk seeded order #' . ($i + 1),
                'created_by' => $user->id,
            ]);

            // Add 1 to 2 items
            $itemCount = rand(1, 2);
            $chosenMaterials = $materials->random(min($itemCount, $materials->count()));

            foreach ($chosenMaterials as $index => $material) {
                DyeingOrderItem::create([
                    'dyeing_order_id' => $dyeingOrder->id,
                    'material_id' => $material->id,
                    'original_color' => 'Greige',
                    'target_color' => $colors[($i + $index) % count($colors)],
                    'target_style' => $styles[($i + $index) % count($styles)],
                    'qty_sent' => rand(150, 800),
                    'unit' => 'kg',
                ]);
            }
        }
    }
}
