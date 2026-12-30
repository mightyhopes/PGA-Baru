<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Buyer;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\PurchaseOrderMaterial;
use App\Models\Material;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class PurchaseOrderSeeder extends Seeder
{
    public function run()
    {
        // Truncate transactional tables to ensure clean seeding
        \Illuminate\Support\Facades\Schema::disableForeignKeyConstraints();
        DB::table('production_steps')->truncate();
        DB::table('productions')->truncate();
        DB::table('documents')->truncate();
        DB::table('purchase_order_materials')->truncate();
        DB::table('purchase_order_items')->truncate();
        DB::table('purchase_orders')->truncate();
        \Illuminate\Support\Facades\Schema::enableForeignKeyConstraints();

        DB::transaction(function () {
            // Ensure we have users
            $creator = User::where('role', 'admin_po')->first() ?? User::first();
            $approver = User::where('role', 'atasan')->first() ?? User::first();

            if (!$creator) {
                $this->command->warn('No user found to assign as creator. Skipping PO Seeder.');
                return;
            }

            // Seed Buyers — garment manufacturers who buy accessories from PGA
            $buyersData = [
                ['name' => 'Ahmad Hidayat', 'company' => 'PT Karya Busana Utama', 'email' => 'ahmad@karyabusana.com', 'phone' => '081234567890', 'address' => 'Jl. Industri No. 45, Bandung', 'npwp' => '01.234.567.8-401.000'],
                ['name' => 'Siti Nurhaliza', 'company' => 'CV Global Apparel Indonesia', 'email' => 'siti@globalapparel.com', 'phone' => '081298765432', 'address' => 'Kawasan Industri Pulogadung, Jakarta', 'npwp' => '02.456.789.0-021.000'],
                ['name' => 'Budi Santoso', 'company' => 'PT Maju Jaya Textile', 'email' => 'budi@majujaya.co.id', 'phone' => '081312312312', 'address' => 'Jl. Raya Solo KM 12, Semarang', 'npwp' => '03.789.012.3-503.000'],
            ];

            $buyers = [];
            foreach ($buyersData as $data) {
                $buyers[] = Buyer::firstOrCreate(['email' => $data['email']], $data);
            }

            // Seed Products — garment ACCESSORIES (not clothing!)
            // PGA produces drawcords, tapes, elastic bands, herringbones
            $productsData = [
                ['name' => 'Drawcord Polyester 5mm', 'category' => 'Tali', 'unit' => 'YDS'],
                ['name' => 'Tape Herringbone 10mm', 'category' => 'Pita', 'unit' => 'YDS'],
                ['name' => 'Elastic Band 25mm', 'category' => 'Karet', 'unit' => 'YDS'],
                ['name' => 'Drawcord Cotton 7mm', 'category' => 'Tali', 'unit' => 'YDS'],
                ['name' => 'Tape Grosgrain 15mm', 'category' => 'Pita', 'unit' => 'YDS'],
            ];

            $products = [];
            foreach ($productsData as $data) {
                $products[] = Product::firstOrCreate(['name' => $data['name']], $data);
            }

            // Get Materials (raw materials: yarn/latex)
            $materials = Material::take(5)->get();
            if ($materials->isEmpty()) {
                $this->command->warn('No materials found for BOM. Please run WarehouseSeeder first.');
                return;
            }

            // Define PO scenarios with deterministic data
            $poScenarios = [
                [
                    'status' => 'draft',
                    'buyer_idx' => 0,
                    'days_ago' => 3,
                    'items' => [
                        ['product_idx' => 0, 'color' => 'Navy Blue', 'size' => '5mm', 'qty' => 5000, 'price' => 1200],
                    ],
                ],
                [
                    'status' => 'pending_approval',
                    'buyer_idx' => 1,
                    'days_ago' => 5,
                    'items' => [
                        ['product_idx' => 1, 'color' => 'Black', 'size' => '10mm', 'qty' => 3000, 'price' => 1500],
                        ['product_idx' => 2, 'color' => 'White', 'size' => '25mm', 'qty' => 2000, 'price' => 2500],
                    ],
                ],
                [
                    'status' => 'approved',
                    'buyer_idx' => 2,
                    'days_ago' => 10,
                    'items' => [
                        ['product_idx' => 0, 'color' => 'Maroon', 'size' => '5mm', 'qty' => 8000, 'price' => 1200],
                        ['product_idx' => 3, 'color' => 'Olive Green', 'size' => '7mm', 'qty' => 4000, 'price' => 1800],
                    ],
                ],
                [
                    'status' => 'in_production',
                    'buyer_idx' => 0,
                    'days_ago' => 15,
                    'items' => [
                        ['product_idx' => 2, 'color' => 'Charcoal', 'size' => '25mm', 'qty' => 6000, 'price' => 2500],
                        ['product_idx' => 4, 'color' => 'Navy Blue', 'size' => '15mm', 'qty' => 3500, 'price' => 1600],
                    ],
                ],
                [
                    'status' => 'completed',
                    'buyer_idx' => 1,
                    'days_ago' => 25,
                    'items' => [
                        ['product_idx' => 1, 'color' => 'Red', 'size' => '10mm', 'qty' => 10000, 'price' => 1500],
                    ],
                ],
                [
                    'status' => 'revision',
                    'buyer_idx' => 2,
                    'days_ago' => 7,
                    'items' => [
                        ['product_idx' => 0, 'color' => 'Black', 'size' => '5mm', 'qty' => 4000, 'price' => 1200],
                    ],
                ],
                [
                    'status' => 'rejected',
                    'buyer_idx' => 0,
                    'days_ago' => 20,
                    'items' => [
                        ['product_idx' => 3, 'color' => 'White', 'size' => '7mm', 'qty' => 2000, 'price' => 1800],
                    ],
                ],
                [
                    'status' => 'submitted',
                    'buyer_idx' => 1,
                    'days_ago' => 2,
                    'items' => [
                        ['product_idx' => 2, 'color' => 'Black', 'size' => '25mm', 'qty' => 5000, 'price' => 2500],
                    ],
                ],
                [
                    'status' => 'revision_requested',
                    'buyer_idx' => 2,
                    'days_ago' => 12,
                    'items' => [
                        ['product_idx' => 4, 'color' => 'Maroon', 'size' => '15mm', 'qty' => 3000, 'price' => 1600],
                    ],
                ],
                [
                    'status' => 'cancelled',
                    'buyer_idx' => 0,
                    'days_ago' => 8,
                    'items' => [
                        ['product_idx' => 0, 'color' => 'Navy Blue', 'size' => '5mm', 'qty' => 1500, 'price' => 1200],
                    ],
                ],
            ];

            $now = Carbon::now();

            $poCounter = 1;
            foreach ($poScenarios as $scenario) {
                $buyer = $buyers[$scenario['buyer_idx']];
                $status = $scenario['status'];

                $orderDate = $now->copy()->subDays($scenario['days_ago']);
                $deliveryDate = $orderDate->copy()->addDays(30);

                $year = $orderDate->format('y');
                $month = $orderDate->format('m');

                // Find last seq for this year based on internal sequence
                $lastPo = PurchaseOrder::where('po_sequence', 'like', "{$year}{$month}%")->orderBy('id', 'desc')->first();
                $nextSeqNum = $lastPo ? ((int) substr($lastPo->po_sequence, 4)) + 1 : 1;
                $nextSeq = str_pad($nextSeqNum, 3, '0', STR_PAD_LEFT);
                $poSequence = "{$year}{$month}{$nextSeq}";

                // Generate a realistic customer PO number based on buyer
                $companyAbbr = match($scenario['buyer_idx']) {
                    0 => 'KBU',
                    1 => 'GAI',
                    2 => 'MJT',
                    default => 'CUST'
                };
                $poNumber = "PO/{$companyAbbr}/" . $orderDate->format('y') . "/" . str_pad($poCounter++, 3, '0', STR_PAD_LEFT);

                $po = PurchaseOrder::create([
                    'po_number' => $poNumber,
                    'po_sequence' => $poSequence,
                    'buyer_id' => $buyer->id,
                    'order_date' => $orderDate,
                    'delivery_date' => $deliveryDate,
                    'status' => $status,
                    'total_amount' => 0,
                    'currency' => 'IDR',
                    'note' => null,
                    'created_by' => $creator->id,
                    'submitted_at' => in_array($status, ['draft']) ? null : $orderDate->copy()->addDay(),
                    'approved_by' => in_array($status, ['approved', 'in_production', 'completed', 'rejected', 'revision']) ? $approver->id : null,
                    'approved_at' => in_array($status, ['approved', 'in_production', 'completed', 'rejected', 'revision']) ? $orderDate->copy()->addDays(2) : null,
                    'revision_note' => $status === 'revision' ? 'Mohon perbaiki kuantitas pesanan untuk item ke-2.' : null,
                ]);

                $totalAmount = 0;

                foreach ($scenario['items'] as $itemScenario) {
                    $product = $products[$itemScenario['product_idx']];
                    $qty = $itemScenario['qty'];
                    $price = $itemScenario['price'];
                    $totalItemPrice = $qty * $price;
                    $totalAmount += $totalItemPrice;

                    $item = PurchaseOrderItem::create([
                        'purchase_order_id' => $po->id,
                        'product_id' => $product->id,
                        'description' => $product->name . ' - ' . $itemScenario['color'],
                        'size' => $itemScenario['size'],
                        'color' => $itemScenario['color'],
                        'qty' => $qty,
                        'unit' => $product->unit,
                        'price_per_unit' => $price,
                        'total_price' => $totalItemPrice,
                    ]);

                    // Create BOM — each accessory product needs yarn/material
                    // Use a relevant material (e.g., polyester drawcord needs polyester yarn)
                    $mat = $materials[$itemScenario['product_idx'] % $materials->count()];

                    PurchaseOrderMaterial::create([
                        'purchase_order_id' => $po->id,
                        'purchase_order_item_id' => $item->id,
                        'material_id' => $mat->id,
                        'color' => $itemScenario['color'],
                        'qty_needed' => round($qty * 0.05, 2), // ~50g per yard of accessory
                        'unit' => 'kg',
                    ]);
                }

                $po->update(['total_amount' => $totalAmount]);

                // Generate documents (SC, SPK, PI)
                $docService = app(\App\Services\DocumentService::class);
                $docService->generateDocuments($po);

                // Update document status based on PO status
                if (in_array($status, ['pending_approval', 'revision', 'rejected'])) {
                    $po->documents()->update(['status' => 'submitted']);
                } elseif (in_array($status, ['approved', 'in_production', 'completed'])) {
                    $po->documents()->update(['status' => 'locked']);
                }
            }
        });
    }
}
