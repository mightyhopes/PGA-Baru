<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('dyeing_receipt_items', function (Blueprint $table) {
            $table->decimal('qty_rejected', 15, 2)->default(0)->after('qty_loss');
        });

        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->foreignId('reject_receipt_item_id')
                ->nullable()
                ->after('purchase_order_id')
                ->constrained('dyeing_receipt_items')
                ->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() !== 'sqlite') {
            Schema::table('dyeing_orders', function (Blueprint $table) {
                $table->dropForeign(['reject_receipt_item_id']);
            });
        }

        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->dropColumn('reject_receipt_item_id');
        });

        Schema::table('dyeing_receipt_items', function (Blueprint $table) {
            $table->dropColumn('qty_rejected');
        });
    }
};
