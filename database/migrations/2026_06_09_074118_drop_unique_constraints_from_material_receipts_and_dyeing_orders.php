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
        Schema::table('material_receipts', function (Blueprint $table) {
            $table->dropUnique(['receipt_number']);
        });

        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->dropUnique(['dyeing_number']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('material_receipts', function (Blueprint $table) {
            $table->unique('receipt_number');
        });

        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->unique('dyeing_number');
        });
    }
};
