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
        Schema::table('dyeing_order_items', function (Blueprint $table) {
            $table->string('target_color_code')->nullable()->after('target_style');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('dyeing_order_items', function (Blueprint $table) {
            $table->dropColumn('target_color_code');
        });
    }
};
