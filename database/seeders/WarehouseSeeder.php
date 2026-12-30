<?php

namespace Database\Seeders;

use App\Models\Material;
use App\Models\Supplier;
use App\Models\User;
use App\Services\StockService;
use App\Services\DyeingService;
use Illuminate\Database\Seeder;

class WarehouseSeeder extends Seeder
{
    public function run(): void
    {
        // Truncate warehouse transactional tables to ensure clean seeding
        \Illuminate\Support\Facades\Schema::disableForeignKeyConstraints();
        \Illuminate\Support\Facades\DB::table('material_receipts')->truncate();
        \Illuminate\Support\Facades\DB::table('dyeing_receipt_items')->truncate();
        \Illuminate\Support\Facades\DB::table('dyeing_receipts')->truncate();
        \Illuminate\Support\Facades\DB::table('dyeing_order_items')->truncate();
        \Illuminate\Support\Facades\DB::table('dyeing_orders')->truncate();
        \Illuminate\Support\Facades\DB::table('stock_movements')->truncate();
        \Illuminate\Support\Facades\DB::table('material_stocks')->truncate();
        \Illuminate\Support\Facades\Schema::enableForeignKeyConstraints();

        // Log in first user to ensure auth()->id() is set for created_by
        $user = User::first();
        if ($user) {
            auth()->login($user);
        }

        // ── Master Materials (raw materials used in production) ──
        $materials = [
            ['name' => 'Benang 150D/48', 'category' => 'benang', 'specification' => '150D/48 Polyester', 'unit' => 'kg', 'is_active' => true],
            ['name' => 'Benang 300D/96', 'category' => 'benang', 'specification' => '300D/96 Polyester', 'unit' => 'kg', 'is_active' => true],
            ['name' => 'Latex Spandex',  'category' => 'latex',  'specification' => 'Spandex elastis kualitas premium', 'unit' => 'kg', 'is_active' => true],
            ['name' => 'Cotton Combed 30s', 'category' => 'cotton', 'specification' => '30s Katun murni Rajut', 'unit' => 'kg', 'is_active' => true],
            ['name' => 'Polyester 75D',  'category' => 'polyester', 'specification' => '75D Serat halus', 'unit' => 'kg', 'is_active' => true],
        ];

        $materialModels = [];
        foreach ($materials as $material) {
            $materialModels[] = Material::updateOrCreate(['name' => $material['name']], $material);
        }

        // ── Suppliers & Dyeing Partners ──
        $suppliers = [
            ['name' => 'PT Indo Spinning Mills',   'type' => 'supplier',        'phone' => '021-5551234', 'email' => 'info@indospinning.com',     'address' => 'Kawasan Industri Jababeka, Bekasi'],
            ['name' => 'CV Benang Lestari',         'type' => 'supplier',        'phone' => '022-4445678', 'email' => 'contact@benanglestari.co.id', 'address' => 'Jl. Kopo Sayati No. 124, Bandung'],
            ['name' => 'PT Latex Nusantara',        'type' => 'supplier',        'phone' => '021-7778901', 'email' => 'sales@latexnusantara.com',  'address' => 'Kawasan Industri Tangerang, Banten'],
            ['name' => 'PT Warna Jaya Celup',       'type' => 'dyeing_partner',  'phone' => '022-8889999', 'email' => 'info@warnajayacelup.com',   'address' => 'Kawasan Industri Rancaekek, Bandung'],
            ['name' => 'CV Celup Cepat Indah',      'type' => 'dyeing_partner',  'phone' => '022-7772222', 'email' => 'order@celupcepatindah.com', 'address' => 'Jl. Raya Rancaekek KM 18, Bandung'],
            ['name' => 'PT Tekstil Indotex Celup',  'type' => 'dyeing_partner',  'phone' => '021-6663333', 'email' => 'support@indotexcelup.co.id', 'address' => 'Kawasan Industri Cikarang, Bekasi'],
        ];

        $supplierModels = [];
        $dyeingPartners = [];
        foreach ($suppliers as $supplier) {
            $created = Supplier::updateOrCreate(['name' => $supplier['name']], $supplier);
            if ($supplier['type'] === 'supplier') {
                $supplierModels[] = $created;
            } else {
                $dyeingPartners[] = $created;
            }
        }

        // Seed POs first (needed for stock_celup receipts & dyeing orders)
        $this->call(PurchaseOrderSeeder::class);

        $stockService = app(StockService::class);
        $dyeingService = app(DyeingService::class);

        // ═══════════════════════════════════════════════════════════
        // 1. RAW WHITE RECEIPTS (Skenario A)
        // Validation rules: receipt_number=required, receipt_date<=today,
        // supplier_id=exists:suppliers, color=RAW WHITE (forced), style='-' (forced)
        // ═══════════════════════════════════════════════════════════
        $rawWhiteReceipts = [
            ['material_idx' => 0, 'supplier_idx' => 0, 'days_ago' => 45, 'qty' => 5000],
            ['material_idx' => 1, 'supplier_idx' => 1, 'days_ago' => 42, 'qty' => 4500],
            ['material_idx' => 2, 'supplier_idx' => 2, 'days_ago' => 40, 'qty' => 3000],
            ['material_idx' => 3, 'supplier_idx' => 0, 'days_ago' => 38, 'qty' => 3500],
            ['material_idx' => 4, 'supplier_idx' => 1, 'days_ago' => 35, 'qty' => 4000],
            ['material_idx' => 0, 'supplier_idx' => 2, 'days_ago' => 30, 'qty' => 6000],
            ['material_idx' => 1, 'supplier_idx' => 0, 'days_ago' => 25, 'qty' => 5500],
            ['material_idx' => 2, 'supplier_idx' => 1, 'days_ago' => 20, 'qty' => 2500],
            ['material_idx' => 3, 'supplier_idx' => 2, 'days_ago' => 15, 'qty' => 4000],
            ['material_idx' => 4, 'supplier_idx' => 0, 'days_ago' => 10, 'qty' => 3000],
        ];

        foreach ($rawWhiteReceipts as $i => $rw) {
            $material = $materialModels[$rw['material_idx']];
            $supplier = $supplierModels[$rw['supplier_idx']];
            $date = now()->subDays($rw['days_ago'])->format('Y-m-d');

            $receiptNumber = 'RW-' . now()->subDays($rw['days_ago'])->format('ymd') . '-' . sprintf('%03d', $i + 1);

            $receipt = \App\Models\MaterialReceipt::create([
                'receipt_number' => $receiptNumber,
                'received_type'  => 'raw_white',
                'supplier_id'    => $supplier->id,
                'material_id'    => $material->id,
                'color'          => 'RAW WHITE',
                'style'          => '-',
                'qty'            => $rw['qty'],
                'unit'           => 'kg',
                'receipt_date'   => $date,
                'note'           => 'Penerimaan rutin bahan baku ' . $material->name,
                'created_by'     => $user->id ?? null,
            ]);

            $stockService->addStock(
                materialId: $receipt->material_id,
                color: $receipt->color,
                qty: $receipt->qty,
                unit: $receipt->unit,
                movementType: 'receipt',
                referenceType: \App\Models\MaterialReceipt::class,
                referenceId: $receipt->id,
                description: 'Bahan masuk: ' . $receipt->receipt_number,
                userId: $user->id ?? null,
                style: $receipt->style
            );
        }

        // ═══════════════════════════════════════════════════════════
        // 2. STOCK CELUP RECEIPTS (Skenario B) — linked to completed POs
        // Validation rules: receipt_number=valid PO number (approved/in_production status),
        // color=required, style=nullable, receipt_date<=today
        // ═══════════════════════════════════════════════════════════
        $completedPos = \App\Models\PurchaseOrder::where('status', 'completed')->get();
        $styleOptions = ['Jog Kingsley 53', 'Cotton-Fit-X', 'DKNY-Rib-A'];
        $styleIdx = 0;

        foreach ($completedPos as $po) {
            $partner = $dyeingPartners[$styleIdx % count($dyeingPartners)];
            $bomMaterials = \App\Models\PurchaseOrderMaterial::where('purchase_order_id', $po->id)->get();

            foreach ($bomMaterials as $bom) {
                $style = $styleOptions[$styleIdx % count($styleOptions)];
                $styleIdx++;

                // receipt_date must be <= today (validation: before_or_equal:today)
                $receiptDate = $po->order_date->copy()->addDays(5);
                if ($receiptDate->isFuture()) $receiptDate = now();

                $receipt = \App\Models\MaterialReceipt::create([
                    'receipt_number' => $po->po_number,
                    'received_type'  => 'stock_celup',
                    'supplier_id'    => $partner->id,
                    'material_id'    => $bom->material_id,
                    'color'          => $bom->color,
                    'style'          => $style,
                    'qty'            => $bom->qty_needed,
                    'unit'           => $bom->unit ?? 'kg',
                    'receipt_date'   => $receiptDate->format('Y-m-d'),
                    'note'           => 'Beli jadi berwarna untuk PO ' . $po->po_number,
                    'created_by'     => $user->id ?? null,
                ]);

                $stockService->addStock(
                    materialId: $receipt->material_id,
                    color: $receipt->color,
                    qty: $receipt->qty,
                    unit: $receipt->unit,
                    movementType: 'receipt',
                    referenceType: \App\Models\MaterialReceipt::class,
                    referenceId: $receipt->id,
                    description: 'Bahan masuk: ' . $receipt->receipt_number . ' (' . $receipt->style . ')',
                    userId: $user->id ?? null,
                    style: $receipt->style
                );
            }
        }

        // ═══════════════════════════════════════════════════════════
        // 3. DYEING ORDERS (Skenario C) — linked to approved & in_production POs
        // Validation rules: dyeing_number=valid PO (approved/in_production),
        // sent_date<=today, original_color=required, target_color=required,
        // qty_sent>0.01
        // ═══════════════════════════════════════════════════════════
        $targetStyleOptions = ['PGA-Sport-01', 'Levis-Drawcord-09', 'Elast-Premium-02'];
        $dyeIdx = 0;

        // A. Approved POs → Dyeing sent (waiting for results)
        $approvedPos = \App\Models\PurchaseOrder::where('status', 'approved')->get();
        foreach ($approvedPos as $po) {
            $partner = $dyeingPartners[$dyeIdx % count($dyeingPartners)];
            $bomMaterials = \App\Models\PurchaseOrderMaterial::where('purchase_order_id', $po->id)->get();
            if ($bomMaterials->isEmpty()) continue;

            $itemsData = [];
            foreach ($bomMaterials as $bom) {
                $targetStyle = $targetStyleOptions[$dyeIdx % count($targetStyleOptions)];
                $dyeIdx++;
                $itemsData[] = [
                    'material_id'    => $bom->material_id,
                    'original_color' => 'RAW WHITE',
                    'target_color'   => $bom->color,
                    'target_style'   => $targetStyle,
                    'qty_sent'       => $bom->qty_needed,
                    'unit'           => $bom->unit ?? 'kg',
                ];
            }

            // sent_date must be <= today
            $sentDate = $po->order_date->copy()->addDay();
            if ($sentDate->isFuture()) $sentDate = now();

            $dyeingService->createDyeingOrder([
                'purchase_order_id' => $po->id,
                'supplier_id'       => $partner->id,
                'sent_date'         => $sentDate->format('Y-m-d'),
                'note'              => 'Kirim celup maklon untuk PO ' . $po->po_number,
                'items'             => $itemsData,
            ]);
        }

        // B. In-production POs → Dyeing completed (received back)
        $inProductionPos = \App\Models\PurchaseOrder::where('status', 'in_production')->get();
        foreach ($inProductionPos as $po) {
            $partner = $dyeingPartners[$dyeIdx % count($dyeingPartners)];
            $bomMaterials = \App\Models\PurchaseOrderMaterial::where('purchase_order_id', $po->id)->get();
            if ($bomMaterials->isEmpty()) continue;

            $itemsData = [];
            foreach ($bomMaterials as $bom) {
                $targetStyle = $targetStyleOptions[$dyeIdx % count($targetStyleOptions)];
                $dyeIdx++;
                $itemsData[] = [
                    'material_id'    => $bom->material_id,
                    'original_color' => 'RAW WHITE',
                    'target_color'   => $bom->color,
                    'target_style'   => $targetStyle,
                    'qty_sent'       => $bom->qty_needed,
                    'unit'           => $bom->unit ?? 'kg',
                ];
            }

            $sentDate = $po->order_date->copy()->addDay();
            if ($sentDate->isFuture()) $sentDate = now()->subDays(5);

            $order = $dyeingService->createDyeingOrder([
                'purchase_order_id' => $po->id,
                'supplier_id'       => $partner->id,
                'sent_date'         => $sentDate->format('Y-m-d'),
                'note'              => 'Kirim celup maklon untuk PO ' . $po->po_number,
                'items'             => $itemsData,
            ]);

            // Receive results with slight shrinkage (typical: 2-5%)
            $receiveItems = [];
            foreach ($order->items as $item) {
                $shrinkage = round($item->qty_sent * 0.03, 2); // 3% loss
                $receiveItems[] = [
                    'dyeing_order_item_id' => $item->id,
                    'qty_received'         => $item->qty_sent - $shrinkage,
                ];
            }

            $receivedDate = $sentDate->copy()->addDays(5);
            if ($receivedDate->isFuture()) $receivedDate = now();

            $dyeingService->receiveDyeingResult($order, [
                'received_date' => $receivedDate->format('Y-m-d'),
                'note'          => 'Terima hasil celup PO ' . $po->po_number . ' (susut 3%)',
                'items'         => $receiveItems,
            ]);
        }
    }
}