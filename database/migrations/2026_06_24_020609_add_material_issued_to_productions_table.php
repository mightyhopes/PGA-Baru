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
        Schema::table('productions', function (Blueprint $table) {
            $table->timestamp('material_issued_at')->nullable()->after('status');
            $table->foreignId('material_issued_by')->nullable()->after('material_issued_at')->constrained('users')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->dropForeign(['material_issued_by']);
            $table->dropColumn(['material_issued_at', 'material_issued_by']);
        });
    }
};
