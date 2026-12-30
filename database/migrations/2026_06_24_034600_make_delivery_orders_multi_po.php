<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('delivery_orders', function (Blueprint $table) {
            $table->dropUnique('delivery_orders_do_number_unique');
        });

        Schema::table('delivery_orders', function (Blueprint $table) {
            $table->foreignId('buyer_id')->nullable()->after('id')->constrained()->cascadeOnDelete();
            $table->string('do_sequence')->nullable()->after('buyer_id')->unique();
            $table->foreignId('purchase_order_id')->nullable()->change();
        });

        // 1. Populate buyer_id for existing records
        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement('
                UPDATE delivery_orders do 
                JOIN purchase_orders po ON do.purchase_order_id = po.id 
                SET do.buyer_id = po.buyer_id
            ');
        } else {
            DB::statement('
                UPDATE delivery_orders
                SET buyer_id = (SELECT buyer_id FROM purchase_orders WHERE purchase_orders.id = delivery_orders.purchase_order_id)
            ');
        }

        // 2. Generate do_sequence and update do_number for existing records
        $records = DB::table('delivery_orders')->orderBy('created_at')->orderBy('id')->get();
        $seqCounts = [];
        foreach ($records as $record) {
            $date = Carbon::parse($record->created_at);
            $yearMonth = $date->format('ym'); // e.g. 2606
            if (!isset($seqCounts[$yearMonth])) {
                $seqCounts[$yearMonth] = 0;
            }
            $seqCounts[$yearMonth]++;
            $seqStr = str_pad($seqCounts[$yearMonth], 3, '0', STR_PAD_LEFT);
            $sequence = "{$yearMonth}{$seqStr}";
            $newDoNumber = "SJ-PGA-{$sequence}";

            DB::table('delivery_orders')
                ->where('id', $record->id)
                ->update([
                    'do_sequence' => $sequence,
                    'do_number' => $newDoNumber
                ]);
        }

        // 3. Make the columns NOT NULL since they are now fully populated
        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE delivery_orders MODIFY buyer_id BIGINT UNSIGNED NOT NULL');
            DB::statement('ALTER TABLE delivery_orders MODIFY do_sequence VARCHAR(255) NOT NULL');
        }

        // 4. Add the unique index back to do_number
        Schema::table('delivery_orders', function (Blueprint $table) {
            $table->unique('do_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('delivery_orders', function (Blueprint $table) {
            $table->foreignId('purchase_order_id')->nullable(false)->change();
            $table->dropForeign(['buyer_id']);
            $table->dropColumn(['buyer_id', 'do_sequence']);
        });
    }
};
