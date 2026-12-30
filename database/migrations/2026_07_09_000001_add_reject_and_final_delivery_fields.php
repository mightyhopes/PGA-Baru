<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('production_steps', function (Blueprint $table) {
            $table->decimal('reject_qty', 10, 2)->nullable()->after('loss_qty');
            $table->string('reject_reason', 500)->nullable()->after('loss_reason');
        });

        Schema::table('purchase_order_items', function (Blueprint $table) {
            $table->boolean('is_delivery_completed')->default(false)->after('qty_kg');
        });

        Schema::table('delivery_order_items', function (Blueprint $table) {
            $table->boolean('is_final')->default(false)->after('delivered_qty_buyer');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('production_steps', function (Blueprint $table) {
            $table->dropColumn(['reject_qty', 'reject_reason']);
        });

        Schema::table('purchase_order_items', function (Blueprint $table) {
            $table->dropColumn('is_delivery_completed');
        });

        Schema::table('delivery_order_items', function (Blueprint $table) {
            $table->dropColumn('is_final');
        });
    }
};
