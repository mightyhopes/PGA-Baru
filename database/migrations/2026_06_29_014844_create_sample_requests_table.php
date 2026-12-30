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
        Schema::create('sample_requests', function (Blueprint $table) {
            $table->id();
            $table->string('sample_number', 50)->unique();
            $table->foreignId('buyer_id')->constrained()->cascadeOnDelete();
            $table->string('product_name');
            $table->string('color')->nullable();
            $table->string('style')->nullable();
            $table->string('size')->nullable();
            $table->string('status', 50)->default('pending'); // pending, in_production, delivering, approved, rejected, failed
            $table->integer('reject_count')->default(0);
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sample_requests');
    }
};
