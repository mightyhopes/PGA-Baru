<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

use App\Models\User;
use App\Models\Buyer;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\PurchaseOrderMaterial;
use App\Models\Material;
use App\Models\Supplier;
use App\Models\Production;
use App\Models\ProductionStep;
use App\Models\DeliveryOrder;
use App\Models\DeliveryOrderItem;
use App\Models\DyeingOrder;
use App\Models\DyeingOrderItem;
use App\Models\DyeingReceipt;
use App\Models\DyeingReceiptItem;
use App\Models\MaterialReceipt;
use App\Models\OutgoingOrder;
use App\Models\OutgoingOrderItem;
use App\Models\SampleRequest;
use App\Models\FinanceTransaction;
use App\Services\StockService;
use App\Services\DyeingService;
use App\Services\OutgoingOrderService;

/**
 * Seeder data demo untuk kebutuhan presentasi.
 *
 * Menyuntikkan transaksi end-to-end yang KONSISTEN dengan data yang sudah ada:
 *   Celup (dyeing) -> Produksi (SPK) -> Surat Jalan (DO) -> PO Keluar -> Sampel -> Keuangan (Finance)
 */
class PresentationSeeder extends Seeder
{
    protected StockService $stock;
    protected DyeingService $dyeing;
    protected OutgoingOrderService $outgoing;

    protected ?User $superAdmin;
    protected ?User $atasan;
    protected ?User $adminPo;
    protected ?User $gudang;
    protected ?User $produksi;
    protected ?User $finance;

    public function run(): void
    {
        $this->stock = app(StockService::class);
        $this->dyeing = app(DyeingService::class);
        $this->outgoing = app(OutgoingOrderService::class);

        $this->superAdmin = User::where('role', 'super_admin')->first();
        $this->atasan     = User::where('role', 'atasan')->first();
        $this->adminPo    = User::where('role', 'admin_po')->first();
        $this->gudang     = User::where('role', 'admin_gudang')->first();
        $this->produksi   = User::where('role', 'produksi')->first();
        $this->finance    = User::where('role', 'finance')->first();

        DB::transaction(function () {
            $this->completeExistingDyeing();
            $this->seedNewDyeing();
            $this->seedProductions();
            $this->seedDeliveryOrders();
            $this->seedSampleRequests();
            $this->seedOutgoingOrders();
            $this->seedFinance();
        });

        $this->command->info('✓ Seeder presentasi selesai: dyeing, produksi, surat jalan, sampel, PO Keluar & finance telah disuntikkan.');
    }

    /* ────────────────────────────────────────────────────────────────
       BAGIAN 1 — MENYELESAIKAN DYEING ORDER YANG SUDAH ADA
       ──────────────────────────────────────────────────────────────── */
    protected function completeExistingDyeing(): void
    {
        // PFT-2611001 (PO#3): 400 kg Maroon + 200 kg Olive Green — terima penuh
        $order1 = DyeingOrder::where('dyeing_number', 'PFT-2611001')->first();
        if ($order1 && $order1->status === 'sent') {
            foreach ($order1->items as $item) {
                // Beri harga jasa celup agar tagihan finance tampil rapi
                $price = match ($item->target_color) {
                    'Maroon' => 12000,
                    'Olive Green' => 11000,
                    default => 10000,
                };
                $item->update([
                    'price_per_kg' => $price,
                    'total_price' => round($item->qty_sent * $price, 2),
                ]);
            }

            $this->dyeing->receiveDyeingResult($order1, [
                'received_date' => '2026-11-08',
                'note' => 'Terima hasil celup batch 1 PO MJT.',
                'items' => [
                    ['dyeing_order_item_id' => $order1->items[0]->id, 'qty_received' => 390, 'qty_loss' => 10],
                    ['dyeing_order_item_id' => $order1->items[1]->id, 'qty_received' => 195, 'qty_loss' => 5],
                ],
            ]);
            $order1->update(['term_of_payment' => 'Net 30', 'payment_status' => 'paid', 'paid_at' => '2026-11-20']);
        }

        // PFT-2611002 (PO#4): 300 kg Charcoal + 175 kg Navy Blue — terima sisa
        $order2 = DyeingOrder::where('dyeing_number', 'PFT-2611002')->first();
        if ($order2 && $order2->status === 'sent') {
            foreach ($order2->items as $item) {
                $price = match ($item->target_color) {
                    'Charcoal' => 9000,
                    'Navy Blue' => 10000,
                    default => 10000,
                };
                $item->update([
                    'price_per_kg' => $price,
                    'total_price' => round($item->qty_sent * $price, 2),
                ]);
            }

            // Sudah terima 291 Charcoal + 169.75 Navy Blue, terima sisa
            $this->dyeing->receiveDyeingResult($order2, [
                'received_date' => '2026-11-05',
                'note' => 'Terima sisa hasil celup batch 1 PO KBU.',
                'items' => [
                    ['dyeing_order_item_id' => $order2->items[0]->id, 'qty_received' => 9, 'qty_loss' => 0],
                    ['dyeing_order_item_id' => $order2->items[1]->id, 'qty_received' => 5.25, 'qty_loss' => 0],
                ],
            ]);
            $order2->update(['term_of_payment' => 'Net 30', 'payment_status' => 'paid', 'paid_at' => '2026-11-18']);
        }
    }

    /* ────────────────────────────────────────────────────────────────
       BAGIAN 2 — DYEING ORDER BARU (stok warna utk jalur produksi)
       ──────────────────────────────────────────────────────────────── */
    protected function seedNewDyeing(): void
    {
        $po3 = PurchaseOrder::where('po_number', 'PO/MJT/26/003')->first();
        $po4 = PurchaseOrder::where('po_number', 'PO/KBU/26/004')->first();
        $po5 = PurchaseOrder::where('po_number', 'PO/GAI/26/005')->first();

        $supplier4 = Supplier::where('type', 'dyeing_partner')->skip(0)->first();   // PT Warna Jaya Celup
        $supplier5 = Supplier::where('type', 'dyeing_partner')->skip(1)->first();   // CV Celup Cepat Indah
        $supplier6 = Supplier::where('type', 'dyeing_partner')->skip(2)->first();   // PT Tekstil Indotex Celup

        $mat1 = Material::find(1); // Benang 150D/48
        $mat2 = Material::find(2); // Benang 300D/96
        $mat3 = Material::find(3); // Latex Spandex
        $mat4 = Material::find(4); // Cotton Combed 30s
        $mat5 = Material::find(5); // Polyester 75D

        // PFT-2611003 (PO#3): Maroon + Olive Green, style "-" utk produksi
        // Catatan: generateDyeingNumber() memakai bulan berjalan (Des), jadi nomor di-set eksplisit agar
        // sekuens tetap mengikuti cerita data (batch November).
        $order3 = $this->dyeing->createDyeingOrder([
            'supplier_id' => $supplier4->id,
            'purchase_order_id' => $po3->id,
            'sent_date' => '2026-11-06',
            'term_of_payment' => 'Net 30',
            'note' => 'Kirim bahan celup batch 2 PO MJT (Maroon & Olive Green).',
            'items' => [
                ['material_id' => $mat1->id, 'original_color' => 'RAW WHITE', 'target_color' => 'Maroon', 'target_style' => '-', 'qty_sent' => 450, 'price_per_kg' => 12000],
                ['material_id' => $mat4->id, 'original_color' => 'RAW WHITE', 'target_color' => 'Olive Green', 'target_style' => '-', 'qty_sent' => 250, 'price_per_kg' => 11000],
            ],
        ]);
        $order3->update(['dyeing_number' => 'PFT-2611003']);
        $this->dyeing->receiveDyeingResult($order3, [
            'received_date' => '2026-11-12',
            'note' => 'Terima hasil celup batch 2 PO MJT.',
            'items' => [
                ['dyeing_order_item_id' => $order3->items[0]->id, 'qty_received' => 442, 'qty_loss' => 8],
                ['dyeing_order_item_id' => $order3->items[1]->id, 'qty_received' => 242, 'qty_loss' => 8],
            ],
        ]);
        $order3->update(['payment_status' => 'paid', 'paid_at' => '2026-11-26']);

        // PFT-2611004 (PO#4): Charcoal + Navy Blue, style "-"
        $order4 = $this->dyeing->createDyeingOrder([
            'supplier_id' => $supplier5->id,
            'purchase_order_id' => $po4->id,
            'sent_date' => '2026-11-03',
            'term_of_payment' => 'Net 30',
            'note' => 'Kirim bahan celup batch 2 PO KBU (Charcoal & Navy Blue).',
            'items' => [
                ['material_id' => $mat3->id, 'original_color' => 'RAW WHITE', 'target_color' => 'Charcoal', 'target_style' => '-', 'qty_sent' => 350, 'price_per_kg' => 9000],
                ['material_id' => $mat5->id, 'original_color' => 'RAW WHITE', 'target_color' => 'Navy Blue', 'target_style' => '-', 'qty_sent' => 200, 'price_per_kg' => 10000],
            ],
        ]);
        $order4->update(['dyeing_number' => 'PFT-2611004']);
        $this->dyeing->receiveDyeingResult($order4, [
            'received_date' => '2026-11-08',
            'note' => 'Terima hasil celup batch 2 PO KBU.',
            'items' => [
                ['dyeing_order_item_id' => $order4->items[0]->id, 'qty_received' => 342, 'qty_loss' => 8],
                ['dyeing_order_item_id' => $order4->items[1]->id, 'qty_received' => 196, 'qty_loss' => 4],
            ],
        ]);
        $order4->update(['payment_status' => 'paid', 'paid_at' => '2026-11-19']);

        // PFT-2611005 (PO#5): Red, style "-"
        $order5 = $this->dyeing->createDyeingOrder([
            'supplier_id' => $supplier6->id,
            'purchase_order_id' => $po5->id,
            'sent_date' => '2026-10-20',
            'term_of_payment' => 'Net 30',
            'note' => 'Kirim bahan celup PO GAI (Merah).',
            'items' => [
                ['material_id' => $mat2->id, 'original_color' => 'RAW WHITE', 'target_color' => 'Red', 'target_style' => '-', 'qty_sent' => 520, 'price_per_kg' => 8500],
            ],
        ]);
        $order5->update(['dyeing_number' => 'PFT-2611005']);
        $this->dyeing->receiveDyeingResult($order5, [
            'received_date' => '2026-10-25',
            'note' => 'Terima hasil celup PO GAI.',
            'items' => [
                ['dyeing_order_item_id' => $order5->items[0]->id, 'qty_received' => 512, 'qty_loss' => 8],
            ],
        ]);
        // SENG AJA DIBIAYAKAN: tagihan celup ini sengaja masih unpaid (menunjukkan hutang maklon)

        // PFT-2611006 (PO#3): Maroon — status "sent" (belum diterima, proses aktif)
        $order6 = $this->dyeing->createDyeingOrder([
            'supplier_id' => $supplier4->id,
            'purchase_order_id' => $po3->id,
            'sent_date' => '2026-12-08',
            'term_of_payment' => 'Net 30',
            'note' => 'Kirim bahan celup tambahan PO MJT (masih dalam proses).',
            'items' => [
                ['material_id' => $mat1->id, 'original_color' => 'RAW WHITE', 'target_color' => 'Maroon', 'target_style' => '-', 'qty_sent' => 80, 'price_per_kg' => 12000],
            ],
        ]);
        $order6->update(['dyeing_number' => 'PFT-2611006']);
    }

    /* ────────────────────────────────────────────────────────────────
       BAGIAN 3 — PRODUKSI (SPK) + PENGELUARAN BAHAN + LANGKAH PRODUKSI
       ──────────────────────────────────────────────────────────────── */
    protected function seedProductions(): void
    {
        // Item yang akan diproduksi:
        //   PO#3 (MJT) : item#4 Maroon 8000 yds (mat1), item#5 Olive Green 4000 yds (mat4)
        //   PO#4 (KBU) : item#6 Charcoal 6000 yds (mat3), item#7 Navy Blue 3500 yds (mat5)
        //   PO#5 (GAI) : item#8 Red 10000 yds (mat2)
        $items = PurchaseOrderItem::with(['materials', 'purchaseOrder'])
            ->whereIn('id', [4, 5, 6, 7, 8])
            ->get()
            ->keyBy('id');

        $specs = [
            // id => [spk_number, qty_kg, route_type, tanggal issue, tanggal selesai]
            4 => ['SPK-2610002-1', 400.0, 'Standard Route', '2026-11-10', '2026-11-20'],
            5 => ['SPK-2610002-2', 200.0, 'Standard Route', '2026-11-10', '2026-11-22'],
            6 => ['SPK-2610003-1', 300.0, 'Standard Route', '2026-11-05', '2026-11-18'],
            7 => ['SPK-2610003-2', 175.0, 'Standard Route', '2026-11-05', '2026-11-19'],
            8 => ['SPK-2610004-1', 500.0, 'Standard Route', '2026-10-15', '2026-10-28'],
        ];

        foreach ($specs as $itemId => [$spk, $qtyKg, $route, $issueDate, $doneDate]) {
            $item = $items->get($itemId);
            if (!$item || $item->production) {
                continue;
            }

            $item->update(['qty_kg' => $qtyKg]);

            $production = Production::create([
                'purchase_order_item_id' => $item->id,
                'spk_number' => $spk,
                'target_qty' => $item->qty,
                'target_qty_kg' => $qtyKg,
                'route_type' => $route,
                'status' => 'completed',
                'material_issued_at' => $issueDate,
                'material_issued_by' => $this->gudang?->id,
            ]);

            $production->generateRouteSteps();

            // Pengeluaran bahan baku (stok warna hasil celup style "-")
            $poMat = $item->materials()->first();
            $this->stock->reduceStock(
                $poMat->material_id,
                $poMat->color,
                (float) $poMat->qty_needed,
                $poMat->unit ?? 'kg',
                'production_out',
                PurchaseOrderMaterial::class,
                $poMat->id,
                "Keluar untuk produksi SPK: {$spk}",
                $this->gudang?->id,
                '-'
            );
            $poMat->update(['qty_issued' => $poMat->qty_needed]);

            // Langkah produksi selesai dengan susut kecil
            $steps = $production->steps()->orderBy('step_order')->get();
            $in = $qtyKg;
            $count = $steps->count();
            foreach ($steps as $i => $step) {
                $loss = 0;
                if ($i < $count - 1) {
                    $loss = ($i === 0) ? 3 : 2; // spinning susut 3, proses tengah susut 2
                }
                $out = round($in - $loss, 2);

                $step->update([
                    'status' => 'completed',
                    'input_qty' => $in,
                    'output_qty' => $out,
                    'loss_qty' => $loss,
                    'unit' => 'kg',
                    'processed_by' => $this->gudang?->id,
                    'processed_at' => Carbon::parse($doneDate)->subDays($count - $i),
                ]);
                $in = $out;
            }

            // Catat bahan baku pada langkah pertama (Spinning)
            $firstStep = $steps->first();
            $firstStep->stepMaterials()->create([
                'material_id' => $poMat->material_id,
                'color' => $poMat->color,
                'input_qty' => $qtyKg,
                'output_qty' => $in,
                'loss' => round($qtyKg - $in, 2),
                'unit' => 'kg',
            ]);

            // Beri catatan loss realistis di langkah tengah
            if ($count >= 3) {
                $mid = $steps->get(1);
                $mid->update([
                    'notes' => 'Susut proses normal (mesin rajut).',
                ]);
            }

            $production->touch();
        }

        // PO#5 item#8 dianggap sudah selesai dikirim penuh
        $item8 = $items->get(8);
        if ($item8) {
            $item8->update(['is_delivery_completed' => true]);
        }
    }

    /* ────────────────────────────────────────────────────────────────
       BAGIAN 4 — SURAT JALAN (DELIVERY ORDER)
       ──────────────────────────────────────────────────────────────── */
    protected function seedDeliveryOrders(): void
    {
        $buyerKbu = Buyer::find(1);
        $buyerGai = Buyer::find(2);
        $buyerMjt = Buyer::find(3);

        $po3 = PurchaseOrder::where('po_number', 'PO/MJT/26/003')->first();
        $po4 = PurchaseOrder::where('po_number', 'PO/KBU/26/004')->first();
        $po5 = PurchaseOrder::where('po_number', 'PO/GAI/26/005')->first();

        $item4 = PurchaseOrderItem::find(4); // Maroon 8000 yds / 400 kg
        $item5 = PurchaseOrderItem::find(5); // Olive Green 4000 yds / 200 kg
        $item6 = PurchaseOrderItem::find(6); // Charcoal 6000 yds / 300 kg
        $item7 = PurchaseOrderItem::find(7); // Navy Blue 3500 yds / 175 kg
        $item8 = PurchaseOrderItem::find(8); // Red 10000 yds / 500 kg

        // DO#1 — PO#5 GAI : kirim PENUH, selesai & sudah dibayar
        $do1 = $this->makeDeliveryOrder([
            'do_sequence' => '2611001',
            'buyer' => $buyerGai,
            'po' => $po5,
            'delivery_date' => '2026-11-05',
            'driver_name' => 'Slamet Riyadi',
            'license_plate' => 'B 9123 XCD',
            'package_qty' => 24,
            'status' => 'selesai',
            'invoice_number' => '0001/PGA/XI/2026',
            'paid_at' => '2026-11-20',
            'note' => 'Pengiriman penuh PO GAI (Tape Herringbone Merah).',
        ]);
        $this->addDeliveryItem($do1, $item8, 493.0, 10000, true, 24);

        // DO#2 — PO#3 MJT : kirim 60%, selesai & sudah dibayar
        $do2 = $this->makeDeliveryOrder([
            'do_sequence' => '2611002',
            'buyer' => $buyerMjt,
            'po' => $po3,
            'delivery_date' => '2026-11-12',
            'driver_name' => 'Agus Wibowo',
            'license_plate' => 'D 4471 KYZ',
            'package_qty' => 18,
            'status' => 'selesai',
            'invoice_number' => '0002/PGA/XI/2026',
            'paid_at' => '2026-11-25',
            'note' => 'Pengiriman tahap 1 PO MJT (60%).',
        ]);
        $this->addDeliveryItem($do2, $item4, 240.0, 4800, false, 10);
        $this->addDeliveryItem($do2, $item5, 120.0, 2400, false, 8);

        // DO#3 — PO#3 MJT : kirim 20% lagi, sedang dikirim, sudah dibayar
        $do3 = $this->makeDeliveryOrder([
            'do_sequence' => '2611003',
            'buyer' => $buyerMjt,
            'po' => $po3,
            'delivery_date' => '2026-11-25',
            'driver_name' => 'Joko Susilo',
            'license_plate' => 'B 7755 ABN',
            'package_qty' => 6,
            'status' => 'sedang_dikirim',
            'invoice_number' => '0003/PGA/XI/2026',
            'paid_at' => '2026-12-02',
            'note' => 'Pengiriman tahap 2 PO MJT (sedang dalam perjalanan).',
        ]);
        $this->addDeliveryItem($do3, $item4, 80.0, 1600, false, 3);
        $this->addDeliveryItem($do3, $item5, 40.0, 800, false, 3);

        // DO#4 — PO#4 KBU : menunggu ACC Admin PO
        $do4 = $this->makeDeliveryOrder([
            'do_sequence' => '2611004',
            'buyer' => $buyerKbu,
            'po' => $po4,
            'delivery_date' => '2026-12-04',
            'driver_name' => 'Hendra Gunawan',
            'license_plate' => 'B 6621 ZYQ',
            'package_qty' => 5,
            'status' => 'pending_approval',
            'invoice_number' => '0004/PGA/XII/2026',
            'paid_at' => null,
            'note' => 'Pengiriman Elastic Charcoal ke KBU (menunggu ACC).',
        ]);
        $this->addDeliveryItem($do4, $item6, 90.0, 1800, false, 5);

        // DO#5 — PO#4 KBU : perlu revisi (menunjukkan alur revisi)
        $do5 = $this->makeDeliveryOrder([
            'do_sequence' => '2611005',
            'buyer' => $buyerKbu,
            'po' => $po4,
            'delivery_date' => '2026-12-05',
            'driver_name' => 'Taufik Rahman',
            'license_plate' => 'B 8899 MNO',
            'package_qty' => 4,
            'status' => 'needs_revision',
            'invoice_number' => '0005/PGA/XII/2026',
            'paid_at' => null,
            'revision_note' => 'Jumlah paket pada Packing List tidak sesuai dengan Surat Jalan. Mohon diperbaiki sebelum dikirim ulang.',
            'note' => 'Pengiriman Tape Grosgrain Navy Blue ke KBU.',
        ]);
        $this->addDeliveryItem($do5, $item7, 43.75, 875, false, 4);

        // Perbarui delivery_status PO
        $po3->update(['delivery_status' => 'partial']);
        $po4->update(['delivery_status' => 'pending']);
        $po5->update(['delivery_status' => 'completed']);
    }

    protected function makeDeliveryOrder(array $d): DeliveryOrder
    {
        $financeApproved = in_array($d['status'], ['approved', 'sedang_dikirim', 'selesai']);

        return DeliveryOrder::create([
            'buyer_id' => $d['buyer']->id,
            'do_sequence' => $d['do_sequence'],
            'purchase_order_id' => $d['po']->id,
            'do_number' => 'SJ-PGA-' . $d['do_sequence'],
            'invoice_number' => $d['invoice_number'],
            'delivery_date' => $d['delivery_date'],
            'driver_name' => $d['driver_name'],
            'license_plate' => $d['license_plate'],
            'package_qty' => (string) $d['package_qty'],
            'note' => $d['note'],
            'created_by' => $this->adminPo?->name ?? 'Admin PO',
            'status' => $d['status'],
            'revision_note' => $d['revision_note'] ?? null,
            'approver_name' => $d['buyer']->name,
            'packing_list_approver' => $d['buyer']->name,
            'exchange_rate' => 1,
            'invoice_approved_by_finance' => $financeApproved,
            'invoice_approved_at' => $financeApproved ? $d['delivery_date'] : null,
            'packing_list_approved_by_finance' => $financeApproved,
            'packing_list_approved_at' => $financeApproved ? $d['delivery_date'] : null,
            'payment_status' => $d['paid_at'] ? 'paid' : 'unpaid',
            'paid_at' => $d['paid_at'],
        ]);
    }

    protected function addDeliveryItem(DeliveryOrder $do, PurchaseOrderItem $item, float $kg, float $buyerQty, bool $isFinal, ?int $packageQty): void
    {
        DeliveryOrderItem::create([
            'delivery_order_id' => $do->id,
            'purchase_order_item_id' => $item->id,
            'delivered_qty' => $kg,
            'delivered_qty_buyer' => $buyerQty,
            'is_final' => $isFinal,
            'package_qty' => $packageQty,
        ]);
    }

    /* ────────────────────────────────────────────────────────────────
       BAGIAN 5 — PERMINTAAN SAMPEL
       ──────────────────────────────────────────────────────────────── */
    protected function seedSampleRequests(): void
    {
        $kbu = Buyer::find(1);
        $gai = Buyer::find(2);
        $mjt = Buyer::find(3);
        $creator = $this->adminPo?->id;

        // 1. Pending
        SampleRequest::create([
            'buyer_id' => $kbu->id,
            'buyer_request_date' => '2026-12-06',
            'product_name' => 'Drawcord Polyester 5mm',
            'material' => 'Benang 150D/48',
            'color' => 'Navy Blue',
            'style' => 'PGA-Sport-01',
            'size' => '5 mm',
            'tip_end' => 'Plastik',
            'status' => 'pending',
            'reject_count' => 0,
            'created_by' => $creator,
        ]);

        // 2. In Production
        SampleRequest::create([
            'buyer_id' => $gai->id,
            'buyer_request_date' => '2026-12-02',
            'product_name' => 'Elastic Band 25mm',
            'material' => 'Latex Spandex',
            'color' => 'Black',
            'style' => 'Elast-Premium-02',
            'size' => '25 mm',
            'status' => 'in_production',
            'reject_count' => 0,
            'created_by' => $creator,
        ]);

        // 3. Delivering (sudah punya nomor sampel)
        SampleRequest::create([
            'buyer_id' => $mjt->id,
            'buyer_request_date' => '2026-11-28',
            'product_name' => 'Tape Herringbone 10mm',
            'material' => 'Benang 300D/96',
            'color' => 'White',
            'style' => 'Classic-Style-03',
            'size' => '10 mm',
            'sample_number' => 'PGA-261205-001',
            'status' => 'delivering',
            'reject_count' => 0,
            'created_by' => $creator,
        ]);

        // 4. Approved (di-ACC dengan kode warna celup)
        SampleRequest::create([
            'buyer_id' => $kbu->id,
            'buyer_request_date' => '2026-11-20',
            'product_name' => 'Drawcord Cotton 7mm',
            'material' => 'Cotton Combed 30s',
            'color' => 'Olive Green',
            'color_standard' => 'Pantone 18-0521 TCX',
            'style' => 'Levis-Drawcord-09',
            'size' => '7 mm',
            'sample_number' => 'PGA-261122-001',
            'dyeing_color_code' => 'PGA-OLV-0001',
            'status' => 'approved',
            'reject_count' => 0,
            'created_by' => $creator,
        ]);

        // 5. Revisi sekali (reject 1x, kembali ke produksi)
        SampleRequest::create([
            'buyer_id' => $gai->id,
            'buyer_request_date' => '2026-11-10',
            'product_name' => 'Tape Grosgrain 15mm',
            'material' => 'Polyester 75D',
            'color' => 'Maroon',
            'color_standard' => 'Pantone 19-1725 TCX',
            'style' => 'Active-Pro-04',
            'size' => '15 mm',
            'sample_number' => 'PGA-261112-001',
            'status' => 'in_production',
            'reject_count' => 1,
            'rejected_sample_numbers' => ['PGA-261112-001'],
            'rejection_reason' => 'Warna hasil celup terlalu muda, tidak sesuai standar buyer.',
            'rejection_history' => [
                [
                    'sample_number' => 'PGA-261112-001',
                    'reason' => 'Warna hasil celup terlalu muda, tidak sesuai standar buyer.',
                    'rejected_at' => '2026-11-15 10:30:00',
                ],
            ],
            'created_by' => $creator,
        ]);

        // 6. Gagal (reject 3x)
        SampleRequest::create([
            'buyer_id' => $mjt->id,
            'buyer_request_date' => '2026-10-25',
            'product_name' => 'Elastic Band 25mm',
            'material' => 'Latex Spandex',
            'color' => 'Charcoal',
            'style' => 'Elast-Premium-02',
            'size' => '25 mm',
            'status' => 'failed',
            'reject_count' => 3,
            'rejected_sample_numbers' => ['PGA-261105-001', 'PGA-261110-001', 'PGA-261117-001'],
            'rejection_reason' => 'Kekuatan tarik elastis tidak memenuhi standar.',
            'rejection_history' => [
                ['sample_number' => 'PGA-261105-001', 'reason' => 'Ukuran lebar tidak presisi.', 'rejected_at' => '2026-11-02 09:00:00'],
                ['sample_number' => 'PGA-261110-001', 'reason' => 'Warna belang pada bagian tengah.', 'rejected_at' => '2026-11-08 14:20:00'],
                ['sample_number' => 'PGA-261117-001', 'reason' => 'Kekuatan tarik elastis tidak memenuhi standar.', 'rejected_at' => '2026-11-14 11:45:00'],
            ],
            'created_by' => $creator,
        ]);
    }

    /* ────────────────────────────────────────────────────────────────
       BAGIAN 6 — PO KELUAR (OUTGOING ORDER)
       ──────────────────────────────────────────────────────────────── */
    protected function seedOutgoingOrders(): void
    {
        $supplier1 = Supplier::find(1); // PT Indo Spinning Mills
        $supplier2 = Supplier::find(2); // CV Benang Lestari
        $supplier3 = Supplier::find(3); // PT Latex Nusantara

        $mat1 = Material::find(1);
        $mat2 = Material::find(2);
        $mat3 = Material::find(3);
        $mat4 = Material::find(4);
        $mat5 = Material::find(5);

        // 1. Draft (belum disetujui)
        OutgoingOrder::create([
            'order_number' => 'PFT-2611001',
            'supplier_id' => $supplier1->id,
            'order_date' => '2026-11-05',
            'term_of_payment' => 'Net 30',
            'currency' => 'IDR',
            'has_ppn' => false,
            'status' => 'draft',
            'note' => 'Draft penawaran penjualan benang 150D/48.',
            'created_by' => $this->adminPo?->id,
            'payment_status' => 'unpaid',
        ]);
        OutgoingOrderItem::create([
            'outgoing_order_id' => OutgoingOrder::where('order_number', 'PFT-2611001')->first()->id,
            'material_id' => $mat1->id,
            'style' => null,
            'type_variant' => 'Polos',
            'color_variant' => 'RAW WHITE',
            'size' => null,
            'size_unit' => null,
            'qty' => 600,
            'price_per_unit' => 85000,
            'total_price' => 600 * 85000,
            'unit' => 'kg',
        ]);

        // 2. Approved, belum dibayar
        OutgoingOrder::create([
            'order_number' => 'PFT-2611002',
            'supplier_id' => $supplier2->id,
            'order_date' => '2026-11-08',
            'term_of_payment' => 'Net 30',
            'currency' => 'IDR',
            'has_ppn' => true,
            'status' => 'approved',
            'note' => 'Penjualan Latex Spandex ke CV Benang Lestari.',
            'created_by' => $this->adminPo?->id,
            'payment_status' => 'unpaid',
        ]);
        OutgoingOrderItem::create([
            'outgoing_order_id' => OutgoingOrder::where('order_number', 'PFT-2611002')->first()->id,
            'material_id' => $mat3->id,
            'style' => null,
            'type_variant' => 'Elastomer',
            'color_variant' => 'RAW WHITE',
            'size' => null,
            'size_unit' => null,
            'qty' => 400,
            'price_per_unit' => 78000,
            'total_price' => 400 * 78000,
            'unit' => 'kg',
        ]);

        // 3. Approved -> Partial (baru diterima sebagian)
        $oo3 = OutgoingOrder::create([
            'order_number' => 'PFT-2611003',
            'supplier_id' => $supplier3->id,
            'order_date' => '2026-11-15',
            'term_of_payment' => 'Net 30',
            'currency' => 'IDR',
            'has_ppn' => false,
            'status' => 'approved',
            'note' => 'Penjualan Polyester 75D ke PT Latex Nusantara.',
            'created_by' => $this->adminPo?->id,
            'payment_status' => 'unpaid',
        ]);
        OutgoingOrderItem::create([
            'outgoing_order_id' => $oo3->id,
            'material_id' => $mat5->id,
            'style' => null,
            'type_variant' => 'Polos',
            'color_variant' => 'RAW WHITE',
            'size' => null,
            'size_unit' => null,
            'qty' => 300,
            'price_per_unit' => 92000,
            'total_price' => 300 * 92000,
            'unit' => 'kg',
        ]);
        $this->addPoKeluarReceipt($oo3, $mat5, 150, '2026-11-20');

        // 4. Completed (diterima penuh)
        $oo4 = OutgoingOrder::create([
            'order_number' => 'PFT-2611004',
            'supplier_id' => $supplier1->id,
            'order_date' => '2026-11-20',
            'term_of_payment' => 'Net 30',
            'currency' => 'IDR',
            'has_ppn' => false,
            'status' => 'approved',
            'note' => 'Penjualan Benang 300D/96 ke PT Indo Spinning Mills.',
            'created_by' => $this->adminPo?->id,
            'payment_status' => 'paid',
            'paid_at' => '2026-12-05',
        ]);
        OutgoingOrderItem::create([
            'outgoing_order_id' => $oo4->id,
            'material_id' => $mat2->id,
            'style' => null,
            'type_variant' => 'Polos',
            'color_variant' => 'RAW WHITE',
            'size' => null,
            'size_unit' => null,
            'qty' => 250,
            'price_per_unit' => 88000,
            'total_price' => 250 * 88000,
            'unit' => 'kg',
        ]);
        $this->addPoKeluarReceipt($oo4, $mat2, 250, '2026-11-25');

        // 5. Cancelled
        OutgoingOrder::create([
            'order_number' => 'PFT-2611005',
            'supplier_id' => $supplier2->id,
            'order_date' => '2026-11-28',
            'term_of_payment' => 'Net 30',
            'currency' => 'IDR',
            'has_ppn' => false,
            'status' => 'cancelled',
            'note' => 'Dibatalkan karena kesepakatan harga berubah.',
            'created_by' => $this->adminPo?->id,
            'payment_status' => 'unpaid',
        ]);
        OutgoingOrderItem::create([
            'outgoing_order_id' => OutgoingOrder::where('order_number', 'PFT-2611005')->first()->id,
            'material_id' => $mat4->id,
            'style' => null,
            'type_variant' => 'Polos',
            'color_variant' => 'RAW WHITE',
            'size' => null,
            'size_unit' => null,
            'qty' => 200,
            'price_per_unit' => 75000,
            'total_price' => 200 * 75000,
            'unit' => 'kg',
        ]);
    }

    protected function addPoKeluarReceipt(OutgoingOrder $oo, Material $material, float $qty, string $date): void
    {
        $receipt = MaterialReceipt::create([
            'receipt_number' => $oo->order_number,
            'received_type' => 'po_keluar',
            'supplier_id' => $oo->supplier_id,
            'material_id' => $material->id,
            'color' => 'RAW WHITE',
            'style' => '-',
            'qty' => $qty,
            'unit' => 'kg',
            'receipt_date' => $date,
            'note' => 'Terima barang dari PO Keluar ' . $oo->order_number,
            'created_by' => $this->gudang?->id,
        ]);

        $this->stock->addStock(
            $material->id,
            'RAW WHITE',
            $qty,
            'kg',
            'receipt',
            MaterialReceipt::class,
            $receipt->id,
            'Bahan masuk: ' . $oo->order_number,
            $this->gudang?->id,
            '-'
        );

        $this->outgoing->recalculateReceivedQty($oo);
        $this->outgoing->syncFulfillmentStatus($oo);
    }

    /* ────────────────────────────────────────────────────────────────
       BAGIAN 7 — KEUANGAN (FINANCE TRANSACTIONS)
       ──────────────────────────────────────────────────────────────── */
    protected function seedFinance(): void
    {
        $financeUser = $this->finance?->id ?? 1;
        $seq = 0;

        $tx = function (string $date, string $type, float $amount, string $category, ?string $refType, ?int $refId, string $description) use (&$seq, $financeUser) {
            $seq++;
            $number = 'FT-2026' . substr(str_replace('-', '', $date), 4) . '-' . str_pad($seq, 4, '0', STR_PAD_LEFT);
            FinanceTransaction::create([
                'transaction_number' => $number,
                'type' => $type,
                'amount' => $amount,
                'transaction_date' => $date,
                'category' => $category,
                'reference_type' => $refType,
                'reference_id' => $refId,
                'description' => $description,
                'created_by' => $financeUser,
            ]);
        };

        $po3 = PurchaseOrder::where('po_number', 'PO/MJT/26/003')->first();
        $po4 = PurchaseOrder::where('po_number', 'PO/KBU/26/004')->first();
        $po5 = PurchaseOrder::where('po_number', 'PO/GAI/26/005')->first();

        $do1 = DeliveryOrder::where('do_sequence', '2611001')->first();
        $do2 = DeliveryOrder::where('do_sequence', '2611002')->first();
        $do3 = DeliveryOrder::where('do_sequence', '2611003')->first();

        $d1 = DyeingOrder::where('dyeing_number', 'PFT-2611001')->first();
        $d2 = DyeingOrder::where('dyeing_number', 'PFT-2611002')->first();
        $d3 = DyeingOrder::where('dyeing_number', 'PFT-2611003')->first();
        $d4 = DyeingOrder::where('dyeing_number', 'PFT-2611004')->first();

        // --- Pemasukan (Kas In) ---
        $tx('2026-10-20', 'in', 15000000, 'invoice_payment', PurchaseOrder::class, $po5->id, 'Pembayaran Proforma Invoice PO: PO/GAI/26/005 — CV Global Apparel Indonesia');

        // Perbarui status PI PO3, PO4, PO5
        foreach ([$po3, $po4, $po5] as $po) {
            $po->update([
                'pi_payment_status' => 'paid',
                'pi_paid_at' => $po->id === $po3->id ? '2026-11-01' : ($po->id === $po4->id ? '2026-11-03' : '2026-10-20'),
                'pi_approved_by_finance' => true,
                'pi_approved_at' => $po->id === $po3->id ? '2026-11-01' : ($po->id === $po4->id ? '2026-11-03' : '2026-10-20'),
            ]);
        }

        $tx('2026-11-01', 'in', 16800000, 'invoice_payment', PurchaseOrder::class, $po3->id, 'Pembayaran Proforma Invoice PO: PO/MJT/26/003 — DP 30% + pelunasan PI');
        $tx('2026-11-03', 'in', 20600000, 'invoice_payment', PurchaseOrder::class, $po4->id, 'Pembayaran Proforma Invoice PO: PO/KBU/26/004 — DP 30% + pelunasan PI');
        $tx('2026-11-20', 'in', 15000000, 'invoice_payment', DeliveryOrder::class, $do1->id, 'Pelunasan Invoice 0001/PGA/XI/2026 (DO: SJ-PGA-2611001) Buyer: CV Global Apparel Indonesia');
        $tx('2026-11-25', 'in', 10080000, 'invoice_payment', DeliveryOrder::class, $do2->id, 'Pelunasan Invoice 0002/PGA/XI/2026 (DO: SJ-PGA-2611002) Buyer: PT Maju Jaya Textile');
        $tx('2026-12-02', 'in', 3360000, 'invoice_payment', DeliveryOrder::class, $do3->id, 'Pembayaran Invoice 0003/PGA/XI/2026 (DO: SJ-PGA-2611003) Buyer: PT Maju Jaya Textile');
        $tx('2026-12-03', 'in', 8000000, 'other', null, null, 'Pendapatan lain: penjualan sisa/limbah produksi (benang & pita)');

        // --- Pengeluaran (Kas Out) ---
        $tx('2026-10-21', 'out', 7000000, 'dyeing_payment', DyeingOrder::class, $d1->id, 'Pembayaran Tagihan Maklon Celup: PFT-2611001 — PT Warna Jaya Celup');
        $tx('2026-10-25', 'out', 4450000, 'dyeing_payment', DyeingOrder::class, $d2->id, 'Pembayaran Tagihan Maklon Celup: PFT-2611002 — PT Tekstil Indotex Celup');
        $tx('2026-11-05', 'out', 25000000, 'salary', null, null, 'Gaji karyawan bulan November 2026');
        $tx('2026-11-06', 'out', 4320000, 'dyeing_payment', DyeingOrder::class, $d3->id, 'Pembayaran Tagihan Maklon Celup: PFT-2611003 — PT Warna Jaya Celup');
        $tx('2026-11-08', 'out', 2620000, 'dyeing_payment', DyeingOrder::class, $d4->id, 'Pembayaran Tagihan Maklon Celup: PFT-2611004 — CV Celup Cepat Indah');
        $tx('2026-11-10', 'out', 7500000, 'operational', null, null, 'Tagihan listrik & air pabrik bulan November 2026');
        $tx('2026-11-15', 'out', 5200000, 'operational', null, null, 'Biaya transportasi & logistik pengiriman bahan');
        $tx('2026-11-28', 'out', 4000000, 'operational', null, null, 'Perbaikan & maintenance mesin rajut');
        $tx('2026-12-05', 'out', 25000000, 'salary', null, null, 'Gaji karyawan bulan Desember 2026 (termin awal)');
    }
}
