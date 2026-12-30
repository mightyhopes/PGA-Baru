<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel material_stocks digunakan untuk menyimpan stok akhir bahan.
     *
     * Contoh:
     * - Benang 150D/48 - White - 1000 kg
     * - Benang 150D/48 - Red - 48 kg
     * - Benang 150D/48 - Green - 97 kg
     */
    public function up(): void
    {
        Schema::create('material_stocks', function (Blueprint $table) {
            $table->id();

            // Relasi ke bahan
            $table->foreignId('material_id')
                ->constrained('materials')
                ->cascadeOnDelete();

            // Relasi ke warna
            $table->foreignId('color_id')
                ->nullable()
                ->constrained('colors')
                ->nullOnDelete();

            // Jumlah stok akhir
            $table->decimal('qty', 15, 2)->default(0);

            // Satuan
            $table->string('unit')->default('kg');

            $table->timestamps();

            // Agar tidak ada duplikat stok untuk bahan dan warna yang sama
            $table->unique(['material_id', 'color_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('material_stocks');
    }
};