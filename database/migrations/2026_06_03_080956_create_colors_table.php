<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel colors digunakan untuk menyimpan master warna.
     * Contoh:
     * - White
     * - Black
     * - Red
     * - Green
     */
    public function up(): void
    {
        Schema::create('colors', function (Blueprint $table) {
            $table->id();

            // Nama warna
            $table->string('name');

            // Kode warna opsional, contoh: #ffffff, #000000
            $table->string('code')->nullable();

            // Penanda warna dasar, misalnya White dan Black
            $table->boolean('is_base_color')->default(false);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('colors');
    }
};