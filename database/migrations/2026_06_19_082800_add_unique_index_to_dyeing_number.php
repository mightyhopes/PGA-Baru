<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * BUG-5 FIX: Add unique index to dyeing_number to prevent duplicates at DB level.
     */
    public function up(): void
    {
        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->unique('dyeing_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->dropUnique(['dyeing_number']);
        });
    }
};
