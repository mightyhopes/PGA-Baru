<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\DyeingOrder;
use App\Models\DyeingOrderItem;
use App\Models\DyeingReceipt;
use App\Models\DyeingReceiptItem;
use App\Models\Supplier;
use App\Models\Material;
use App\Models\PurchaseOrder;
use App\Models\User;
use App\Services\DyeingService;
use Carbon\Carbon;
use Faker\Factory as Faker;

class MassiveDyeingDataSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('id_ID');
        $dyeingService = app(DyeingService::class);

        DB::transaction(function () use ($faker, $dyeingService) {
            $creator = User::where('role', 'admin_po')->first() ?? User::first();
            $receiver = User::where('role', 'admin_gudang')->first() ?? User::first();

            $suppliers = Supplier::where('type', 'dyeing_partner')->get();
            $materials = Material::where('is_active', true)->get();
            $purchaseOrders = PurchaseOrder::whereIn('status', ['approved', 'in_production'])->get();

            if ($suppliers->isEmpty() || $materials->isEmpty()) {
                $this->command->warn('Data supplier atau material kosong! Pastikan seeder dasar sudah dijalankan.');
                return;
            }

            $this->command->info('Mulai menyuntik 100 Order Celup (beserta penerimaannya)...');

            $orderCount = 100;
            $bar = $this->command->getOutput()->createProgressBar($orderCount);

            $colors = ['Putih', 'Hitam', 'Merah', 'Biru', 'Kuning', 'Hijau', 'Navy', 'Maroon', 'Abu-abu'];
            $styles = ['-', 'Polos', 'Garis', 'Twill', 'Salur'];

            for ($i = 0; $i < $orderCount; $i++) {
                $supplier = $suppliers->random();
                $po = $purchaseOrders->isNotEmpty() && rand(1, 100) > 30 ? $purchaseOrders->random() : null;
                $sentDate = Carbon::now()->subDays(rand(1, 60));
                
                $dyeingNumber = $dyeingService->generateDyeingNumber();

                $dyeingOrder = DyeingOrder::create([
                    'dyeing_number' => $dyeingNumber,
                    'supplier_id' => $supplier->id,
                    'purchase_order_id' => $po?->id,
                    'sent_date' => $sentDate,
                    'status' => 'sent',
                    'note' => 'Auto generated dyeing data',
                    'created_by' => $creator->id,
                ]);

                $numItems = rand(1, 3);
                $totalQtySent = 0;

                for ($j = 0; $j < $numItems; $j++) {
                    $material = $materials->random();
                    $originalColor = 'Raw White';
                    $targetColor = $faker->randomElement($colors);
                    $targetStyle = $faker->randomElement($styles);
                    $qtySent = rand(100, 1000);

                    DyeingOrderItem::create([
                        'dyeing_order_id' => $dyeingOrder->id,
                        'material_id' => $material->id,
                        'original_color' => $originalColor,
                        'target_color' => $targetColor,
                        'target_style' => $targetStyle,
                        'qty_sent' => $qtySent,
                        'unit' => 'kg',
                    ]);

                    $totalQtySent += $qtySent;
                }

                // Simulate receipt
                // 20% still sent (no receipt)
                // 30% partial receipt
                // 50% completed
                $receiptScenario = rand(1, 100);

                if ($receiptScenario > 20) {
                    $receivedDate = $sentDate->copy()->addDays(rand(2, 7));
                    $isCompleted = $receiptScenario > 50;

                    $receipt = DyeingReceipt::create([
                        'dyeing_order_id' => $dyeingOrder->id,
                        'received_date' => $receivedDate,
                        'note' => 'Auto received data',
                        'created_by' => $receiver->id,
                    ]);

                    $allReceived = true;

                    foreach ($dyeingOrder->items as $item) {
                        $qtyToReceive = $isCompleted ? $item->qty_sent : round($item->qty_sent * 0.6);
                        
                        // 10% chance to have rejects
                        $hasReject = rand(1, 100) <= 10;
                        $rejectedQty = 0;

                        if ($hasReject) {
                            $rejectedQty = round($qtyToReceive * 0.1);
                            $qtyToReceive -= $rejectedQty;
                        }

                        if ($qtyToReceive + $rejectedQty < $item->qty_sent) {
                            $allReceived = false;
                        }

                        $receiptItem = DyeingReceiptItem::create([
                            'dyeing_receipt_id' => $receipt->id,
                            'dyeing_order_item_id' => $item->id,
                            'qty_received' => $qtyToReceive,
                            'qty_rejected' => $rejectedQty,
                        ]);

                        // Generate Sub PO if there are rejects
                        if ($rejectedQty > 0) {
                            $subDyeingNumber = $dyeingOrder->dyeing_number . '-R' . rand(100, 999);
                            
                            $subOrder = DyeingOrder::create([
                                'parent_id' => $dyeingOrder->id,
                                'dyeing_number' => $subDyeingNumber,
                                'supplier_id' => $dyeingOrder->supplier_id,
                                'purchase_order_id' => $dyeingOrder->purchase_order_id,
                                'reject_receipt_item_id' => $receiptItem->id,
                                'sent_date' => $receivedDate->copy()->addDays(1),
                                'status' => 'sent',
                                'note' => 'Return karena warna belang',
                                'created_by' => $creator->id,
                            ]);

                            DyeingOrderItem::create([
                                'dyeing_order_id' => $subOrder->id,
                                'material_id' => $item->material_id,
                                'original_color' => $item->target_color,
                                'target_color' => $item->target_color,
                                'target_style' => $item->target_style,
                                'qty_sent' => $rejectedQty,
                                'unit' => 'kg',
                            ]);
                        }
                    }

                    if ($isCompleted && $allReceived) {
                        $dyeingOrder->update(['status' => 'completed']);
                    }
                }

                $bar->advance();
            }

            $bar->finish();
            $this->command->info("\nSeeding 100 data Celup (beserta penerimaan) selesai!");
        });
    }
}
