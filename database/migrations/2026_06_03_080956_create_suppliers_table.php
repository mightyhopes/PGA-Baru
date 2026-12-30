<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel suppliers digunakan untuk menyimpan data supplier bahan
     * dan juga PT rekanan celup.
     *
     * type:
     * - supplier
     * - dyeing_partner
     */
    public function up(): void
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();

            // Nama supplier atau nama PT celup
            $table->string('name');

            // Jenis pihak: supplier bahan atau partner celup
            $table->string('type')->default('supplier');

            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->text('address')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('suppliers');
    }
};