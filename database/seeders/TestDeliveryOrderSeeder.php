<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Buyer;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Production;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class TestDeliveryOrderSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Fetch Creator and Approver
        $creator = User::where('role', 'admin_po')->first() ?? User::first();
        $approver = User::where('role', 'atasan')->first() ?? User::first();

        if (!$creator || !$approver) {
            $this->command->error('Please run UserSeeder first or ensure you have users in the database.');
            return;
        }

        // 2. Create/Fetch a specific Buyer for testing
        $buyer = Buyer::firstOrCreate(
            ['email' => 'test@konsolidasi.com'],
            [
                'name' => 'PT Test Konsolidasi',
                'company' => 'PT Test Konsolidasi',
                'phone' => '08123456789',
                'address' => 'Jl. Industri Tekstil No. 10, Bandung',
                'npwp' => '01.999.888.7-401.000',
                'is_active' => true,
            ]
        );

        // 3. Create products with YDS and PCS units
        $productYds1 = Product::firstOrCreate(
            ['name' => 'Drawcord Polyester 5mm'],
            ['category' => 'Tali', 'unit' => 'YDS', 'is_active' => true]
        );
        $productYds2 = Product::firstOrCreate(
            ['name' => 'Elastic Band 25mm'],
            ['category' => 'Karet', 'unit' => 'YDS', 'is_active' => true]
        );
        $productPcs1 = Product::firstOrCreate(
            ['name' => 'Button Metal 15mm'],
            ['category' => 'Aksesoris', 'unit' => 'PCS', 'is_active' => true]
        );
        $productPcs2 = Product::firstOrCreate(
            ['name' => 'Zipper Nylon 20cm'],
            ['category' => 'Aksesoris', 'unit' => 'PCS', 'is_active' => true]
        );

        // 4. Clean up any existing test PO records (idempotent seeder)
        $poNumbers = ['PO-TEST-001', 'PO-TEST-002', 'PO-TEST-003', 'PO-TEST-004', 'PO-TEST-005'];
        
        $testPOs = PurchaseOrder::whereIn('po_number', $poNumbers)->get();
        foreach ($testPOs as $po) {
            foreach ($po->items as $item) {
                // Cascade delete size records manually just in case, although DB should handle it
                DB::table('purchase_order_item_sizes')->where('purchase_order_item_id', $item->id)->delete();

                // Delete related delivery order items
                DB::table('delivery_order_items')->where('purchase_order_item_id', $item->id)->delete();
                
                // Delete related production steps & production records
                if ($item->production) {
                    $item->production->steps()->delete();
                    $item->production()->delete();
                }
                $item->delete();
            }
            $po->delete();
        }

        // Delete any empty delivery orders for this buyer to avoid orphaned DO entries
        $emptyDos = \App\Models\DeliveryOrder::where('buyer_id', $buyer->id)->get();
        foreach ($emptyDos as $do) {
            if ($do->items()->count() === 0) {
                $do->delete();
            }
        }

        // 5. Define PO configurations
        // - 5 POs for the same buyer
        // - Each PO has 3 items sharing 1 style within that PO
        // - Different POs have different styles
        // - Mixture of YDS and PCS units and different items/colors inside the same PO
        $poConfigs = [
            [
                'po_number' => 'PO-TEST-001',
                'po_sequence' => '2606881',
                'style' => 'STYLE-ALPHA',
                'items' => [
                    [
                        'product' => $productYds1,
                        'color' => 'Merah Cabe',
                        'qty' => 5000,
                        'qty_kg' => 100.00,
                        'size' => '5 mm',
                        'unit' => 'YDS'
                    ],
                    [
                        'product' => $productPcs1,
                        'color' => 'Biru Benhur',
                        'qty' => 2000,
                        'qty_kg' => 10.00,
                        'size' => '15 mm',
                        'unit' => 'PCS',
                        'sizes' => [
                            ['size' => 'S', 'qty' => 1000],
                            ['size' => 'M', 'qty' => 1000]
                        ]
                    ],
                    [
                        'product' => $productPcs2,
                        'color' => 'Kuning Kunyit',
                        'qty' => 1000,
                        'qty_kg' => 15.00,
                        'size' => '20 cm',
                        'unit' => 'PCS',
                        'sizes' => [
                            ['size' => '20 cm', 'qty' => 1000]
                        ]
                    ]
                ]
            ],
            [
                'po_number' => 'PO-TEST-002',
                'po_sequence' => '2606882',
                'style' => 'STYLE-BETA',
                'items' => [
                    [
                        'product' => $productYds2,
                        'color' => 'Hitam Pekat',
                        'qty' => 4000,
                        'qty_kg' => 200.00,
                        'size' => '25 mm',
                        'unit' => 'YDS'
                    ],
                    [
                        'product' => $productYds1,
                        'color' => 'Putih Bersih',
                        'qty' => 3000,
                        'qty_kg' => 60.00,
                        'size' => '5 mm',
                        'unit' => 'YDS'
                    ],
                    [
                        'product' => $productPcs1,
                        'color' => 'Abu Semen',
                        'qty' => 1500,
                        'qty_kg' => 7.50,
                        'size' => '15 mm',
                        'unit' => 'PCS',
                        'sizes' => [
                            ['size' => 'M', 'qty' => 500],
                            ['size' => 'L', 'qty' => 1000]
                        ]
                    ]
                ]
            ],
            [
                'po_number' => 'PO-TEST-003',
                'po_sequence' => '2606883',
                'style' => 'STYLE-GAMMA',
                'items' => [
                    [
                        'product' => $productPcs1,
                        'color' => 'Silver Chrome',
                        'qty' => 10000,
                        'qty_kg' => 50.00,
                        'size' => '15 mm',
                        'unit' => 'PCS',
                        'sizes' => [
                            ['size' => 'S', 'qty' => 3000],
                            ['size' => 'M', 'qty' => 4000],
                            ['size' => 'L', 'qty' => 3000]
                        ]
                    ],
                    [
                        'product' => $productPcs2,
                        'color' => 'Gold Satin',
                        'qty' => 5000,
                        'qty_kg' => 75.00,
                        'size' => '20 cm',
                        'unit' => 'PCS',
                        'sizes' => [
                            ['size' => '20 cm', 'qty' => 5000]
                        ]
                    ],
                    [
                        'product' => $productYds2,
                        'color' => 'Black Nickel',
                        'qty' => 3000,
                        'qty_kg' => 150.00,
                        'size' => '25 mm',
                        'unit' => 'YDS'
                    ]
                ]
            ],
            [
                'po_number' => 'PO-TEST-004',
                'po_sequence' => '2606884',
                'style' => 'STYLE-DELTA',
                'items' => [
                    [
                        'product' => $productPcs2,
                        'color' => 'Navy Blue',
                        'qty' => 3000,
                        'qty_kg' => 90.00,
                        'size' => '20 cm',
                        'unit' => 'PCS',
                        'sizes' => [
                            ['size' => '20 cm', 'qty' => 3000]
                        ]
                    ],
                    [
                        'product' => $productYds1,
                        'color' => 'Dark Cokelat',
                        'qty' => 2500,
                        'qty_kg' => 50.00,
                        'size' => '5 mm',
                        'unit' => 'YDS'
                    ],
                    [
                        'product' => $productYds2,
                        'color' => 'Merah Maroon',
                        'qty' => 1500,
                        'qty_kg' => 75.00,
                        'size' => '25 mm',
                        'unit' => 'YDS'
                    ]
                ]
            ],
            [
                'po_number' => 'PO-TEST-005',
                'po_sequence' => '2606885',
                'style' => 'STYLE-EPSILON',
                'items' => [
                    [
                        'product' => $productYds2,
                        'color' => 'Hijau TNI',
                        'qty' => 6000,
                        'qty_kg' => 300.00,
                        'size' => '25 mm',
                        'unit' => 'YDS'
                    ],
                    [
                        'product' => $productPcs1,
                        'color' => 'Cokelat Pasir',
                        'qty' => 4000,
                        'qty_kg' => 20.00,
                        'size' => '15 mm',
                        'unit' => 'PCS',
                        'sizes' => [
                            ['size' => 'S', 'qty' => 2000],
                            ['size' => 'M', 'qty' => 2000]
                        ]
                    ],
                    [
                        'product' => $productPcs2,
                        'color' => 'Orange Neon',
                        'qty' => 2000,
                        'qty_kg' => 30.00,
                        'size' => '20 cm',
                        'unit' => 'PCS',
                        'sizes' => [
                            ['size' => '20 cm', 'qty' => 2000]
                        ]
                    ]
                ]
            ]
        ];

        // 6. Generate records for each PO configuration
        foreach ($poConfigs as $config) {
            $totalAmount = 0;
            $itemsData = [];

            // Calculate total amount and prepare items array
            foreach ($config['items'] as $item) {
                $pricePerUnit = 1000; // Flat test rate
                $totalPrice = $item['qty'] * $pricePerUnit;
                $totalAmount += $totalPrice;

                $itemsData[] = [
                    'product_id' => $item['product']->id,
                    'description' => "{$item['product']->name} - {$item['color']}",
                    'style' => $config['style'],
                    'size' => $item['size'],
                    'color' => $item['color'],
                    'qty' => $item['qty'],
                    'qty_kg' => $item['qty_kg'],
                    'unit' => $item['unit'],
                    'price_per_unit' => $pricePerUnit,
                    'total_price' => $totalPrice,
                    'sizes' => $item['sizes'] ?? null,
                ];
            }

            // Create Purchase Order
            $po = PurchaseOrder::create([
                'po_number' => $config['po_number'],
                'po_sequence' => $config['po_sequence'],
                'buyer_id' => $buyer->id,
                'order_date' => now()->subDays(5),
                'delivery_date' => now()->addDays(20),
                'status' => 'approved',
                'total_amount' => $totalAmount,
                'currency' => 'IDR',
                'created_by' => $creator->id,
                'approved_by' => $approver->id,
                'approved_at' => now()->subDays(4),
                'delivery_status' => 'pending',
            ]);

            // Create Purchase Order Items and their Production pipelines
            foreach ($itemsData as $idx => $itemData) {
                $itemData['purchase_order_id'] = $po->id;
                $sizesToCreate = $itemData['sizes'] ?? null;
                unset($itemData['sizes']);

                $poItem = PurchaseOrderItem::create($itemData);

                // Create sizes if defined (mainly for PCS items)
                if ($sizesToCreate && is_array($sizesToCreate)) {
                    foreach ($sizesToCreate as $sz) {
                        $poItem->sizes()->create([
                            'size' => $sz['size'],
                            'qty' => $sz['qty'],
                        ]);
                    }
                }

                // Create Production record
                $production = Production::create([
                    'purchase_order_item_id' => $poItem->id,
                    'spk_number' => "SPK-{$config['po_sequence']}-" . ($idx + 1),
                    'target_qty' => $poItem->qty,
                    'target_qty_kg' => $poItem->qty_kg,
                    'route_type' => 'Standard Route',
                    'status' => 'completed',
                    'material_issued_at' => now()->subDays(3),
                    'material_issued_by' => $creator->id,
                ]);

                // Generate steps automatically
                $production->generateRouteSteps();

                // Complete all steps and set packing output to the exact kg target
                // so that we have full available stock to ship in Surat Jalan.
                foreach ($production->steps()->get() as $step) {
                    $step->update([
                        'input_qty' => $poItem->qty_kg,
                        'output_qty' => $poItem->qty_kg,
                        'status' => 'completed',
                        'processed_by' => $creator->id,
                        'processed_at' => now()->subDays(2),
                    ]);
                }
            }
        }

        $this->command->info('5 test POs with mixed items, colors, and units created successfully for buyer: PT Test Konsolidasi.');
    }
}
