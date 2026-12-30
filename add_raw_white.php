<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Material;
use App\Models\MaterialStock;

foreach (Material::all() as $m) {
    $stock = MaterialStock::where('material_id', $m->id)
        ->where('color', 'RAW WHITE')
        ->first();
        
    if ($stock) {
        $stock->qty += 5000;
        $stock->save();
    } else {
        MaterialStock::create([
            'material_id' => $m->id,
            'color' => 'RAW WHITE',
            'style' => '-',
            'qty' => 5000,
            'unit' => 'kg',
        ]);
    }
}

echo "Berhasil menambah 5000 kg stok RAW WHITE untuk semua material.\n";
