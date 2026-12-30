<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel material_receipts digunakan untuk mencatat bahan baku masuk dari pembelian.
     *
     * Contoh:
     * Admin gudang input:
     * - Benang 150D/48
     * - Warna White
     * - Qty 1000 kg
     */
    public function up(): void
    {
        Schema::create('material_receipts', function (Blueprint $table) {
            $table->id();

            // Nomor transaksi bahan masuk
            $table->string('receipt_number')->unique();

            // Supplier bahan
            $table->foreignId('supplier_id')
                ->nullable()
                ->constrained('suppliers')
                ->nullOnDelete();

            // Bahan yang masuk
            $table->foreignId('material_id')
                ->constrained('materials')
                ->cascadeOnDelete();

            // Warna bahan yang masuk
            $table->foreignId('color_id')
                ->constrained('colors')
                ->cascadeOnDelete();

            // Jumlah masuk
            $table->decimal('qty', 15, 2);

            // Satuan
            $table->string('unit')->default('kg');

            // Tanggal bahan diterima
            $table->date('receipt_date');

            // Catatan tambahan
            $table->text('note')->nullable();

            // User yang input
            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('material_receipts');
    }
};