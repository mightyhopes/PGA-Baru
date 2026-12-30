<?php

namespace App\Http\Controllers\MasterData;

use App\Http\Controllers\Controller;
use App\Models\Buyer;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BuyerController extends Controller
{
    public function index()
    {
        return Inertia::render('MasterData/Buyers/Index', [
            'buyers' => Buyer::latest()->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string'],
            'npwp' => ['nullable', 'string', 'max:50'],
        ]);

        Buyer::create($validated);

        return back()->with('success', 'Buyer berhasil ditambahkan.');
    }

    public function update(Request $request, Buyer $buyer)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string'],
            'npwp' => ['nullable', 'string', 'max:50'],
        ]);

        $buyer->update($validated);

        return back()->with('success', 'Buyer berhasil diperbarui.');
    }

    public function destroy(Buyer $buyer)
    {
        $buyer->delete();
        return back()->with('success', 'Buyer berhasil dihapus.');
    }
}
