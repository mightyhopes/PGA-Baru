<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel stock_movements digunakan untuk menyimpan semua riwayat pergerakan stok.
     *
     * movement_type:
     * - receipt      = bahan masuk
     * - dyeing_out   = bahan keluar untuk dicelup
     * - dyeing_in    = hasil celup masuk
     * - loss         = penyusutan
     * - adjustment   = penyesuaian stok manual
     */
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();

            $table->foreignId('material_id')
                ->constrained('materials')
                ->cascadeOnDelete();

            $table->foreignId('color_id')
                ->nullable()
                ->constrained('colors')
                ->nullOnDelete();

            // Jenis pergerakan stok
            $table->string('movement_type');

            // Jumlah perubahan stok
            $table->decimal('qty', 15, 2);

            // Satuan
            $table->string('unit')->default('kg');

            // Stok sebelum transaksi
            $table->decimal('stock_before', 15, 2)->default(0);

            // Stok setelah transaksi
            $table->decimal('stock_after', 15, 2)->default(0);

            // Sumber transaksi, contoh: MaterialReceipt, DyeingOrder, DyeingReceipt
            $table->string('reference_type')->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();

            // Catatan transaksi
            $table->text('description')->nullable();

            // User yang melakukan transaksi
            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};