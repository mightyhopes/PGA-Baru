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
        Schema::table('outgoing_order_items', function (Blueprint $table) {
            $table->string('style')->nullable()->after('material_id');
            $table->string('type_variant')->nullable()->after('style');
            $table->string('color_variant')->nullable()->after('type_variant');
            $table->string('size')->nullable()->after('color_variant');
            $table->string('size_unit')->nullable()->after('size');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('outgoing_order_items', function (Blueprint $table) {
            $table->dropColumn(['style', 'type_variant', 'color_variant', 'size', 'size_unit']);
        });
    }
};
