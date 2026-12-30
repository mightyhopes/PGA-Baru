<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$stocks = \App\Models\MaterialStock::with('material')->get();
echo "All Stocks:\n";
foreach($stocks as $stock) {
    echo "ID: {$stock->id}, Material: {$stock->material->name}, Color: {$stock->color}, Style: {$stock->style}, Qty: {$stock->qty}\n";
}
