<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. material_stocks
        Schema::table('material_stocks', function (Blueprint $table) {
            $table->dropUnique(['material_id', 'color']);
            $table->string('style')->default('-')->after('color');
            $table->unique(['material_id', 'color', 'style']);
        });

        // 2. stock_movements
        Schema::table('stock_movements', function (Blueprint $table) {
            $table->string('style')->default('-')->after('color');
        });

        // 3. material_receipt_items
        Schema::table('material_receipts', function (Blueprint $table) {
            $table->string('style')->default('-')->after('color');
        });

        // 4. dyeing_order_items
        Schema::table('dyeing_order_items', function (Blueprint $table) {
            $table->string('target_style')->default('-')->after('target_color');
        });
    }

    public function down(): void
    {
        Schema::table('material_stocks', function (Blueprint $table) {
            $table->dropUnique(['material_id', 'color', 'style']);
            $table->dropColumn('style');
            $table->unique(['material_id', 'color']);
        });

        Schema::table('stock_movements', function (Blueprint $table) {
            $table->dropColumn('style');
        });

        Schema::table('material_receipts', function (Blueprint $table) {
            $table->dropColumn('style');
        });

        Schema::table('dyeing_order_items', function (Blueprint $table) {
            $table->dropColumn('target_style');
        });
    }
};
