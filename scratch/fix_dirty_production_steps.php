<?php

use App\Models\Production;

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$dirtyProductions = Production::whereNull('material_issued_at')->get();

echo "Found " . $dirtyProductions->count() . " productions with null material_issued_at.\n";

foreach ($dirtyProductions as $p) {
    echo "Fixing Production SPK: {$p->spk_number}\n";
    
    // Delete steps for lot_number > 1
    $deleted = $p->steps()->where('lot_number', '>', 1)->delete();
    if ($deleted > 0) {
        echo " - Deleted {$deleted} steps with lot_number > 1\n";
    }
    
    // Reset all Lot 1 steps to pending
    $lot1Steps = $p->steps()->where('lot_number', 1)->get();
    foreach ($lot1Steps as $s) {
        if ($s->status !== 'pending' || $s->input_qty !== null || $s->output_qty !== null) {
            echo " - Resetting step {$s->step_name} (currently {$s->status}, input: {$s->input_qty})\n";
            $s->update([
                'status' => 'pending',
                'input_qty' => null,
                'output_qty' => null,
                'loss_qty' => null,
                'loss_reason' => null,
                'notes' => null,
                'processed_by' => null,
                'processed_at' => null,
            ]);
            $s->stepMaterials()->delete();
        }
    }
}

echo "Done!\n";
