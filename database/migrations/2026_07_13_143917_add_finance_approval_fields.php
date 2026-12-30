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
        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->boolean('pi_approved_by_finance')->default(false)->after('pi_paid_at');
            $table->timestamp('pi_approved_at')->nullable()->after('pi_approved_by_finance');
        });

        Schema::table('delivery_orders', function (Blueprint $table) {
            $table->boolean('invoice_approved_by_finance')->default(false)->after('paid_at');
            $table->timestamp('invoice_approved_at')->nullable()->after('invoice_approved_by_finance');
            
            $table->boolean('packing_list_approved_by_finance')->default(false)->after('invoice_approved_at');
            $table->timestamp('packing_list_approved_at')->nullable()->after('packing_list_approved_by_finance');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('purchase_orders', function (Blueprint $table) {
            $table->dropColumn(['pi_approved_by_finance', 'pi_approved_at']);
        });

        Schema::table('delivery_orders', function (Blueprint $table) {
            $table->dropColumn([
                'invoice_approved_by_finance', 'invoice_approved_at',
                'packing_list_approved_by_finance', 'packing_list_approved_at'
            ]);
        });
    }
};
