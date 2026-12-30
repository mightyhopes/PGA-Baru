<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('outgoing_orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->foreignId('supplier_id')->constrained('suppliers')->onDelete('restrict');
            $table->date('order_date');
            $table->string('term_of_payment')->nullable();
            $table->boolean('has_ppn')->default(false);
            $table->string('status')->default('approved'); // approved, draft, cancelled
            $table->text('note')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('restrict');
            $table->string('payment_status')->default('unpaid'); // unpaid, paid
            $table->dateTime('paid_at')->nullable();
            $table->timestamps();
        });

        Schema::create('outgoing_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('outgoing_order_id')->constrained('outgoing_orders')->onDelete('cascade');
            $table->foreignId('material_id')->constrained('materials')->onDelete('restrict');
            $table->decimal('qty', 12, 2);
            $table->decimal('price_per_unit', 12, 2)->default(0);
            $table->decimal('total_price', 12, 2)->default(0);
            $table->string('unit')->default('pcs');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('outgoing_order_items');
        Schema::dropIfExists('outgoing_orders');
    }
};
