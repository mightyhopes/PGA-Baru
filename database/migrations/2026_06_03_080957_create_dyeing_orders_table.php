<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel dyeing_orders digunakan untuk mencatat bahan yang dikirim ke PT celup.
     *
     * Contoh:
     * - Benang 150D/48 White dikirim 50 kg
     * - Target warna Red
     * - PT Celup: PT Warna Jaya
     */
    public function up(): void
    {
        Schema::create('dyeing_orders', function (Blueprint $table) {
            $table->id();

            // Nomor transaksi celup
            $table->string('dyeing_number')->unique();

            // PT tempat celup
            $table->foreignId('supplier_id')
                ->nullable()
                ->constrained('suppliers')
                ->nullOnDelete();

            // Bahan yang dicelup
            $table->foreignId('material_id')
                ->constrained('materials')
                ->cascadeOnDelete();

            // Warna asal, biasanya White
            $table->foreignId('original_color_id')
                ->constrained('colors')
                ->cascadeOnDelete();

            // Warna tujuan, contoh Red atau Green
            $table->foreignId('target_color_id')
                ->constrained('colors')
                ->cascadeOnDelete();

            // Jumlah dikirim
            $table->decimal('qty_sent', 15, 2);

            // Satuan
            $table->string('unit')->default('kg');

            // Tanggal dikirim
            $table->date('sent_date');

            // Status proses celup
            // sent = sudah dikirim
            // completed = hasil sudah diterima
            // cancelled = dibatalkan
            $table->string('status')->default('sent');

            $table->text('note')->nullable();

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dyeing_orders');
    }
};