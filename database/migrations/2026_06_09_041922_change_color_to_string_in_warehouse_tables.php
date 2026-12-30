<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Drop foreign key constraints
        Schema::table('material_stocks', function (Blueprint $table) {
            $table->dropForeign(['color_id']);
            $table->index(['material_id']);
        });

        Schema::table('material_receipts', function (Blueprint $table) {
            $table->dropForeign(['color_id']);
        });

        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->dropForeign(['original_color_id']);
            $table->dropForeign(['target_color_id']);
        });

        Schema::table('stock_movements', function (Blueprint $table) {
            $table->dropForeign(['color_id']);
        });

        Schema::table('purchase_order_materials', function (Blueprint $table) {
            $table->dropForeign(['color_id']);
        });

        // 1.1 Drop unique indexes
        Schema::table('material_stocks', function (Blueprint $table) {
            $table->dropUnique(['material_id', 'color_id']);
        });

        if (DB::getDriverName() !== 'sqlite') {
            DB::statement('ALTER TABLE dyeing_orders DROP CONSTRAINT check_different_colors');
        }

        // 2. Drop columns and add new string columns
        Schema::table('material_stocks', function (Blueprint $table) {
            $table->dropColumn('color_id');
            $table->string('color')->nullable()->after('material_id');
            $table->unique(['material_id', 'color']);
        });

        Schema::table('material_receipts', function (Blueprint $table) {
            $table->dropColumn('color_id');
            $table->string('color')->after('material_id');
            $table->string('received_type')->default('raw_white')->after('receipt_number');
        });

        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->dropColumn(['original_color_id', 'target_color_id']);
            $table->string('original_color')->after('material_id');
            $table->string('target_color')->after('original_color');
        });
        
        if (DB::getDriverName() !== 'sqlite') {
            DB::statement('ALTER TABLE dyeing_orders ADD CONSTRAINT check_different_colors CHECK (original_color != target_color)');
        }

        Schema::table('stock_movements', function (Blueprint $table) {
            $table->dropColumn('color_id');
            $table->string('color')->nullable()->after('material_id');
        });

        Schema::table('purchase_order_materials', function (Blueprint $table) {
            $table->dropColumn('color_id');
            $table->string('color')->nullable()->after('material_id');
        });

        // 3. Drop the colors table
        Schema::dropIfExists('colors');
    }

    public function down(): void
    {
        // For migrate:refresh, Laravel drops all tables in reverse order and runs up() again.
        // Therefore, we don't need a complex down() method here.
    }
};
