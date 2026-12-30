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
        Schema::table('purchase_order_items', function (Blueprint $table) {
            $table->decimal('qty_kg', 12, 2)->nullable()->after('qty')->comment('Konversi target ke Kilogram');
        });

        Schema::table('productions', function (Blueprint $table) {
            $table->decimal('target_qty_kg', 12, 2)->nullable()->after('target_qty')->comment('Target Produksi dalam Kilogram');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('purchase_order_items', function (Blueprint $table) {
            $table->dropColumn('qty_kg');
        });

        Schema::table('productions', function (Blueprint $table) {
            $table->dropColumn('target_qty_kg');
        });
    }
};
