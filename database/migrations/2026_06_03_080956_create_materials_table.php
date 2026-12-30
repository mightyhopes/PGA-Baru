<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel materials digunakan untuk menyimpan master bahan baku.
     * Contoh:
     * - Benang 150D/48
     * - Benang 300D/96
     * - Latex
     */
    public function up(): void
    {
        Schema::create('materials', function (Blueprint $table) {
            $table->id();

            // Nama bahan baku
            $table->string('name');

            // Kategori bahan, contoh: benang, latex, karet, chemical
            $table->string('category')->default('benang');

            // Spesifikasi tambahan, contoh: 150D/48, 300D/96
            $table->string('specification')->nullable();

            // Satuan default, contoh: kg
            $table->string('unit')->default('kg');

            // Untuk menandai bahan masih aktif atau tidak
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('materials');
    }
};