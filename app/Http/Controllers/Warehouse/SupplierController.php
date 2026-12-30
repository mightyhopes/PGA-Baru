<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $suppliers = \App\Models\Supplier::latest()->get();
        return inertia('Warehouse/Suppliers/Index', [
            'suppliers' => $suppliers,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|in:supplier,dyeing_partner',
            'phone' => 'nullable|string|max:20',
            'npwp' => 'nullable|string|max:50',
            'address' => 'nullable|string',
        ]);

        $existing = \App\Models\Supplier::withTrashed()
            ->where('name', $validated['name'])
            ->where('type', $validated['type'])
            ->first();

        if ($existing) {
            if ($existing->trashed()) {
                $existing->restore();
                $existing->update($validated);
            } else {
                return back()->withErrors(['name' => 'Supplier dengan nama ini sudah ada.'])->withInput();
            }
        } else {
            \App\Models\Supplier::create($validated);
        }

        return back()->with('success', 'Supplier berhasil ditambahkan.');
    }

    public function update(Request $request, string $id)
    {
        $supplier = \App\Models\Supplier::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|in:supplier,dyeing_partner',
            'phone' => 'nullable|string|max:20',
            'npwp' => 'nullable|string|max:50',
            'address' => 'nullable|string',
        ]);

        $supplier->update($validated);

        return back()->with('success', 'Supplier berhasil diperbarui.');
    }

    public function destroy(string $id)
    {
        $supplier = \App\Models\Supplier::findOrFail($id);
        $supplier->delete();

        return back()->with('success', 'Supplier berhasil dihapus.');
    }
}
