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
        Schema::table('outgoing_orders', function (Blueprint $table) {
            $table->unsignedBigInteger('parent_id')->nullable()->after('id');
            $table->unsignedBigInteger('reject_receipt_item_id')->nullable()->after('parent_id');
            
            $table->foreign('parent_id')->references('id')->on('outgoing_orders')->onDelete('cascade');
            $table->foreign('reject_receipt_item_id')->references('id')->on('material_receipts')->onDelete('set null');
        });

        Schema::table('outgoing_order_items', function (Blueprint $table) {
            $table->decimal('received_qty', 10, 2)->default(0)->after('qty');
        });

        Schema::table('material_receipts', function (Blueprint $table) {
            $table->decimal('qty_rejected', 10, 2)->default(0)->after('qty');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('outgoing_orders', function (Blueprint $table) {
            $table->dropForeign(['parent_id']);
            $table->dropForeign(['reject_receipt_item_id']);
            $table->dropColumn(['parent_id', 'reject_receipt_item_id']);
        });

        Schema::table('outgoing_order_items', function (Blueprint $table) {
            $table->dropColumn('received_qty');
        });

        Schema::table('material_receipts', function (Blueprint $table) {
            $table->dropColumn('qty_rejected');
        });
    }
};
