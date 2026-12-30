<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel dyeing_receipts digunakan untuk mencatat hasil celup yang diterima.
     *
     * Contoh:
     * - Dikirim White 50 kg untuk Red
     * - Diterima Red 48 kg
     * - Penyusutan 2 kg
     */
    public function up(): void
    {
        Schema::create('dyeing_receipts', function (Blueprint $table) {
            $table->id();

            // Relasi ke transaksi celup
            $table->foreignId('dyeing_order_id')
                ->constrained('dyeing_orders')
                ->cascadeOnDelete();

            // Jumlah diterima setelah proses celup
            $table->decimal('qty_received', 15, 2);

            // Penyusutan, dihitung dari qty_sent - qty_received
            $table->decimal('qty_loss', 15, 2)->default(0);

            // Tanggal hasil celup diterima
            $table->date('received_date');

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
        Schema::dropIfExists('dyeing_receipts');
    }
};