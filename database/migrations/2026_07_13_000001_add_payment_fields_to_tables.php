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
        // 1. Add fields to delivery_orders
        Schema::table('delivery_orders', function (Blueprint $table) {
            $table->enum('payment_status', ['unpaid', 'paid'])->default('unpaid')->after('status');
            $table->timestamp('paid_at')->nullable()->after('payment_status');
        });

        // 2. Add fields to dyeing_orders
        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->enum('payment_status', ['unpaid', 'paid'])->default('unpaid')->after('status');
            $table->timestamp('paid_at')->nullable()->after('payment_status');
        });

        // 3. Add fields to purchase_orders
        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->enum('pi_payment_status', ['unpaid', 'dp_paid', 'paid'])->default('unpaid')->after('delivery_status');
            $table->timestamp('pi_paid_at')->nullable()->after('pi_payment_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('delivery_orders', function (Blueprint $table) {
            $table->dropColumn(['payment_status', 'paid_at']);
        });

        Schema::table('dyeing_orders', function (Blueprint $table) {
            $table->dropColumn(['payment_status', 'paid_at']);
        });

        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->dropColumn(['pi_payment_status', 'pi_paid_at']);
        });
    }
};
