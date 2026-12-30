<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // ─── STEP 1: Create dyeing_order_items ───
        Schema::create('dyeing_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dyeing_order_id')->constrained('dyeing_orders')->cascadeOnDelete();
            $table->foreignId('material_id')->constrained('materials')->cascadeOnDelete();
            $table->string('original_color');
            $table->string('target_color');
            $table->decimal('qty_sent', 15, 2);
            $table->string('unit')->default('kg');
            $table->timestamps();
        });

        // ─── STEP 2: Migrate existing order data into items ───
        $orders = DB::table('dyeing_orders')->get();
        foreach ($orders as $order) {
            DB::table('dyeing_order_items')->insert([
                'dyeing_order_id' => $order->id,
                'material_id'     => $order->material_id,
                'original_color'  => $order->original_color,
                'target_color'    => $order->target_color,
                'qty_sent'        => $order->qty_sent,
                'unit'            => $order->unit,
                'created_at'      => $order->created_at,
                'updated_at'      => $order->updated_at,
            ]);
        }

        // ─── STEP 3: Create dyeing_receipt_items ───
        Schema::create('dyeing_receipt_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dyeing_receipt_id')->constrained('dyeing_receipts')->cascadeOnDelete();
            $table->foreignId('dyeing_order_item_id')->constrained('dyeing_order_items')->cascadeOnDelete();
            $table->decimal('qty_received', 15, 2);
            $table->decimal('qty_loss', 15, 2)->default(0);
            $table->timestamps();
        });

        // ─── STEP 4: Migrate existing receipt data into receipt items ───
        $receipts = DB::table('dyeing_receipts')->get();
        foreach ($receipts as $receipt) {
            $item = DB::table('dyeing_order_items')
                ->where('dyeing_order_id', $receipt->dyeing_order_id)
                ->first();

            if ($item) {
                DB::table('dyeing_receipt_items')->insert([
                    'dyeing_receipt_id'    => $receipt->id,
                    'dyeing_order_item_id' => $item->id,
                    'qty_received'         => $receipt->qty_received,
                    'qty_loss'             => $receipt->qty_loss,
                    'created_at'           => $receipt->created_at,
                    'updated_at'           => $receipt->updated_at,
                ]);
            }
        }

        // ─── STEP 5: Drop constraints & columns from dyeing_orders ───
        // Drop all CHECK constraints that reference columns we're removing
        $this->safeDropCheck('dyeing_orders', 'check_different_colors');
        $this->safeDropCheck('dyeing_orders', 'check_dyeing_qty_sent');
        if (DB::getDriverName() === 'sqlite') {
            Schema::table('dyeing_orders', function (Blueprint $table) {
                $table->dropForeign(['material_id']);
            });
        } else {
            $this->safeDropForeignKey('dyeing_orders', 'dyeing_orders_material_id_foreign');
        }

        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->dropColumn(['material_id', 'original_color', 'target_color', 'qty_sent', 'unit']);
        });

        // ─── STEP 6: Drop columns from dyeing_receipts ───
        Schema::table('dyeing_receipts', function (Blueprint $table) {
            $table->dropColumn(['qty_received', 'qty_loss']);
        });
    }

    public function down(): void
    {
        // Re-add columns to dyeing_orders
        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->foreignId('material_id')->nullable()->after('supplier_id')->constrained('materials')->cascadeOnDelete();
            $table->string('original_color')->nullable()->after('material_id');
            $table->string('target_color')->nullable()->after('original_color');
            $table->decimal('qty_sent', 15, 2)->nullable()->after('target_color');
            $table->string('unit')->default('kg')->after('qty_sent');
        });

        // Restore order data from items
        $items = DB::table('dyeing_order_items')->get()->groupBy('dyeing_order_id');
        foreach ($items as $orderId => $orderItems) {
            $first = $orderItems->first();
            DB::table('dyeing_orders')->where('id', $orderId)->update([
                'material_id'    => $first->material_id,
                'original_color' => $first->original_color,
                'target_color'   => $first->target_color,
                'qty_sent'       => $first->qty_sent,
                'unit'           => $first->unit,
            ]);
        }

        // Re-add columns to dyeing_receipts
        Schema::table('dyeing_receipts', function (Blueprint $table) {
            $table->decimal('qty_received', 15, 2)->nullable()->after('dyeing_order_id');
            $table->decimal('qty_loss', 15, 2)->default(0)->after('qty_received');
        });

        // Restore receipt data from items
        $receiptItems = DB::table('dyeing_receipt_items')->get()->groupBy('dyeing_receipt_id');
        foreach ($receiptItems as $receiptId => $rItems) {
            $first = $rItems->first();
            DB::table('dyeing_receipts')->where('id', $receiptId)->update([
                'qty_received' => $first->qty_received,
                'qty_loss'     => $first->qty_loss,
            ]);
        }

        Schema::dropIfExists('dyeing_receipt_items');
        Schema::dropIfExists('dyeing_order_items');
    }

    /**
     * Safely drop a CHECK constraint (ignore if it doesn't exist).
     */
    private function safeDropCheck(string $table, string $constraint): void
    {
        try {
            DB::statement("ALTER TABLE `{$table}` DROP CHECK `{$constraint}`");
        } catch (\Exception $e) {
            // Constraint doesn't exist, skip
        }
    }

    /**
     * Safely drop a FOREIGN KEY constraint (ignore if it doesn't exist).
     */
    private function safeDropForeignKey(string $table, string $key): void
    {
        try {
            DB::statement("ALTER TABLE `{$table}` DROP FOREIGN KEY `{$key}`");
        } catch (\Exception $e) {
            // Foreign key doesn't exist, skip
        }
    }
};
