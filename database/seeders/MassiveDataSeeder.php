<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use App\Models\Buyer;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\PurchaseOrderMaterial;
use App\Models\Material;
use App\Models\User;
use App\Models\Production;
use App\Models\ProductionStep;
use App\Models\DeliveryOrder;
use App\Models\DeliveryOrderItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class MassiveDataSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');

        // Note: We won't truncate here to not destroy your existing data,
        // we'll just APPEND lots of new data.

        DB::transaction(function () use ($faker) {
            $creator = User::where('role', 'admin_po')->first() ?? User::first();
            $approver = User::where('role', 'atasan')->first() ?? User::first();

            $buyers = Buyer::all();
            $products = Product::all();
            $materials = Material::all();

            if ($buyers->isEmpty() || $products->isEmpty() || $materials->isEmpty()) {
                $this->command->warn('Tolong jalankan db:seed standar dulu (PurchaseOrderSeeder dll) biar ada data master!');
                return;
            }

            $this->command->info('Mulai menyuntik 100 PO baru beserta seluruh prosesnya (Produksi, Packing, Surat Jalan)...');

            $statuses = ['approved', 'in_production', 'completed', 'pending_approval'];

            $poCount = 100;
            $bar = $this->command->getOutput()->createProgressBar($poCount);

            for ($i = 0; $i < $poCount; $i++) {
                $buyer = $buyers->random();
                $status = $statuses[array_rand($statuses)];
                
                $orderDate = Carbon::now()->subDays(rand(1, 90));
                $deliveryDate = $orderDate->copy()->addDays(rand(14, 45));

                $year = $orderDate->format('y');
                $month = $orderDate->format('m');
                $nextSeqNum = PurchaseOrder::max('id') + 1 + $i;
                $nextSeq = str_pad($nextSeqNum, 3, '0', STR_PAD_LEFT);
                $poSequence = "{$year}{$month}{$nextSeq}";

                $companyAbbr = strtoupper(substr($buyer->company ?? $buyer->name, 0, 3));
                $poNumber = "PO/{$companyAbbr}/" . $orderDate->format('y') . "/" . str_pad($nextSeqNum, 3, '0', STR_PAD_LEFT) . "-RND";

                $po = PurchaseOrder::create([
                    'po_number' => $poNumber,
                    'po_sequence' => $poSequence,
                    'buyer_id' => $buyer->id,
                    'order_date' => $orderDate,
                    'delivery_date' => $deliveryDate,
                    'status' => $status,
                    'total_amount' => 0,
                    'currency' => 'IDR',
                    'note' => $faker->sentence(),
                    'created_by' => $creator->id,
                    'submitted_at' => $orderDate->copy()->addHours(2),
                    'approved_by' => $status !== 'pending_approval' ? $approver->id : null,
                    'approved_at' => $status !== 'pending_approval' ? $orderDate->copy()->addDays(1) : null,
                    'delivery_status' => 'pending'
                ]);

                $totalAmount = 0;
                $numItems = rand(1, 4);
                $isFullyDelivered = true;
                $hasAnyDelivery = false;

                for ($j = 0; $j < $numItems; $j++) {
                    $product = $products->random();
                    $qty = rand(1000, 15000); // 1000 to 15000 Yds/Pcs
                    $price = rand(1000, 3000);
                    $totalItemPrice = $qty * $price;
                    $totalAmount += $totalItemPrice;

                    $color = $faker->safeColorName;
                    $size = rand(5, 30) . 'mm';

                    $poItem = PurchaseOrderItem::create([
                        'purchase_order_id' => $po->id,
                        'product_id' => $product->id,
                        'description' => $product->name . ' - ' . $color,
                        'size' => $size,
                        'color' => $color,
                        'qty' => $qty,
                        'unit' => $product->unit,
                        'price_per_unit' => $price,
                        'total_price' => $totalItemPrice,
                    ]);

                    $mat = $materials->random();
                    PurchaseOrderMaterial::create([
                        'purchase_order_id' => $po->id,
                        'purchase_order_item_id' => $poItem->id,
                        'material_id' => $mat->id,
                        'color' => $color,
                        'qty_needed' => round($qty * 0.05, 2),
                        'unit' => 'kg',
                    ]);

                    // Generate SPK (Production) if PO is approved
                    if (in_array($status, ['approved', 'in_production', 'completed'])) {
                        $spkDate = $orderDate->copy()->addDays(2);
                        $qtyKg = round($qty * 0.05, 2);
                        
                        $poItem->update(['qty_kg' => $qtyKg]);
                        
                        $production = Production::create([
                            'purchase_order_item_id' => $poItem->id,
                            'spk_number' => "SPK/PROD/" . $spkDate->format('ymd') . "/" . str_pad($poItem->id, 4, '0', STR_PAD_LEFT),
                            'target_qty' => $qtyKg, // wait, $qty is actual qty YDS
                            'target_qty_kg' => $qtyKg,
                            'route_type' => 'Standard',
                            'status' => $status === 'completed' ? 'completed' : 'in_progress',
                        ]);

                        // Generate Production Steps
                        $steps = ['Spinning', 'Rajut/Mesin', 'Packing'];
                        $prevEnd = $spkDate->copy();
                        
                        $packedQty = 0;

                        foreach ($steps as $idx => $stepName) {
                            $stepStart = $prevEnd->copy()->addHours(rand(1, 12));
                            $stepEnd = $stepStart->copy()->addHours(rand(12, 48));
                            $prevEnd = $stepEnd;
                            
                            $stepStatus = 'pending';
                            if ($status === 'completed') {
                                $stepStatus = 'completed';
                            } elseif ($status === 'in_production') {
                                if ($idx < 2) $stepStatus = 'completed';
                                elseif ($idx == 2) $stepStatus = 'in_progress';
                            }

                            // Random yield loss (95% - 100%)
                            $outputQty = ($stepStatus === 'completed') ? round($qtyKg * (rand(95, 100) / 100), 2) : null;

                            if ($stepName === 'Packing' && $stepStatus === 'completed') {
                                $packedQty = $outputQty;
                            }

                            ProductionStep::create([
                                'production_id' => $production->id,
                                'step_name' => $stepName,
                                'step_order' => $idx + 1,
                                'status' => $stepStatus,
                                'processed_by' => in_array($stepStatus, ['in_progress', 'completed']) ? $creator->id : null,
                                'processed_at' => $stepStatus === 'completed' ? $stepEnd : null,
                                'input_qty' => in_array($stepStatus, ['in_progress', 'completed']) ? $qtyKg : null,
                                'output_qty' => $outputQty,
                                'unit' => 'kg'
                            ]);
                        }

                        // Generate Delivery Order if Packing is completed
                        if ($packedQty > 0) {
                            // 70% chance to have a delivery order if packed
                            if (rand(1, 100) <= 70) {
                                // Decide if full or partial
                                $isPartial = rand(1, 100) <= 30;
                                $deliveredQty = $isPartial ? round($packedQty * 0.5, 2) : $packedQty;

                                // Has delivery
                                $hasAnyDelivery = true;

                                $doDate = $prevEnd->copy()->addDays(1);
                                $do = DeliveryOrder::create([
                                    'purchase_order_id' => $po->id,
                                    'do_number' => "SJ-PGA-{$poSequence}-" . rand(10,99),
                                    'delivery_date' => $doDate,
                                    'driver_name' => $faker->name,
                                    'license_plate' => 'D ' . rand(1000, 9999) . ' ' . $faker->lexify('??'),
                                    'package_qty' => rand(5, 50) . ' Karung',
                                    'status' => $faker->randomElement(['selesai', 'sedang_dikirim', 'approved']),
                                    'note' => 'Auto DO',
                                    'created_by' => $creator->id,
                                ]);

                                DeliveryOrderItem::create([
                                    'delivery_order_id' => $do->id,
                                    'purchase_order_item_id' => $poItem->id,
                                    'delivered_qty' => $deliveredQty,
                                ]);

                                if ($deliveredQty < $packedQty) {
                                    $isFullyDelivered = false;
                                }
                            } else {
                                $isFullyDelivered = false; // Packing complete but no DO yet
                            }
                        } else {
                            $isFullyDelivered = false;
                        }
                    } else {
                        $isFullyDelivered = false;
                    }
                }

                $po->update(['total_amount' => $totalAmount]);

                // Calculate PO delivery status
                if ($status === 'completed') {
                    if ($isFullyDelivered && $hasAnyDelivery) {
                        $po->update(['delivery_status' => 'completed']);
                    } elseif ($hasAnyDelivery) {
                        $po->update(['delivery_status' => 'partial']);
                    }
                }

                $bar->advance();
            }

            $bar->finish();
            $this->command->info("\nSeeding 100 data PO, Produksi, dan Surat Jalan selesai!");
        });
    }
}
