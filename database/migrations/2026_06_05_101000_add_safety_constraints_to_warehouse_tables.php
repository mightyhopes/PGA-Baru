<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        // 1. material_stocks: qty >= 0
        DB::statement('ALTER TABLE material_stocks ADD CONSTRAINT check_stock_qty_positive CHECK (qty >= 0)');

        // 2. dyeing_orders: qty_sent > 0
        DB::statement('ALTER TABLE dyeing_orders ADD CONSTRAINT check_dyeing_qty_sent CHECK (qty_sent > 0)');

        // 3. dyeing_orders: original_color_id != target_color_id
        DB::statement('ALTER TABLE dyeing_orders ADD CONSTRAINT check_different_colors CHECK (original_color_id != target_color_id)');

        // 4. dyeing_receipts: qty_received <= qty_sent (using Trigger because MySQL CHECK does not allow subqueries)
        DB::unprepared("
            CREATE TRIGGER prevent_magic_yield_insert BEFORE INSERT ON dyeing_receipts
            FOR EACH ROW
            BEGIN
                DECLARE sent_qty DECIMAL(15,2);
                SELECT qty_sent INTO sent_qty FROM dyeing_orders WHERE id = NEW.dyeing_order_id;
                IF NEW.qty_received > sent_qty THEN
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'qty_received tidak boleh lebih besar dari qty_sent';
                END IF;
            END;
        ");

        DB::unprepared("
            CREATE TRIGGER prevent_magic_yield_update BEFORE UPDATE ON dyeing_receipts
            FOR EACH ROW
            BEGIN
                DECLARE sent_qty DECIMAL(15,2);
                SELECT qty_sent INTO sent_qty FROM dyeing_orders WHERE id = NEW.dyeing_order_id;
                IF NEW.qty_received > sent_qty THEN
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'qty_received tidak boleh lebih besar dari qty_sent';
                END IF;
            END;
        ");
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        DB::statement('ALTER TABLE material_stocks DROP CONSTRAINT check_stock_qty_positive');
        DB::statement('ALTER TABLE dyeing_orders DROP CONSTRAINT check_dyeing_qty_sent');
        DB::statement('ALTER TABLE dyeing_orders DROP CONSTRAINT check_different_colors');
        DB::unprepared('DROP TRIGGER IF EXISTS prevent_magic_yield_insert');
        DB::unprepared('DROP TRIGGER IF EXISTS prevent_magic_yield_update');
    }
};
