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
        Schema::create('production_step_materials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('production_step_id')->constrained()->cascadeOnDelete();
            $table->foreignId('material_id')->constrained()->cascadeOnDelete();
            $table->string('color')->nullable();
            $table->decimal('input_qty', 15, 2)->default(0);
            $table->decimal('output_qty', 15, 2)->default(0);
            $table->decimal('loss', 15, 2)->default(0);
            $table->string('unit')->default('kg');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('production_step_materials');
    }
};
