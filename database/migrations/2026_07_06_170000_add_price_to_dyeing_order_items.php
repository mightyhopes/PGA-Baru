<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dyeing_order_items', function (Blueprint $table) {
            $table->decimal('price_per_kg', 15, 2)->nullable()->after('qty_sent');
            $table->decimal('total_price', 15, 2)->nullable()->after('price_per_kg');
        });
    }

    public function down(): void
    {
        Schema::table('dyeing_order_items', function (Blueprint $table) {
            $table->dropColumn(['price_per_kg', 'total_price']);
        });
    }
};
