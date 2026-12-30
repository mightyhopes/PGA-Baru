<?php

namespace App\Http\Controllers\Warehouse;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class MaterialController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $materials = \App\Models\Material::latest()->get();
        return inertia('Warehouse/Materials/Index', [
            'materials' => $materials,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'nullable|string|max:100',
        ]);

        if (empty($validated['category'])) {
            $validated['category'] = 'benang';
        }

        $existing = \App\Models\Material::withTrashed()->where('name', $validated['name'])->first();

        if ($existing) {
            if ($existing->trashed()) {
                $existing->restore();
                $existing->update($validated);
            } else {
                return back()->withErrors(['name' => 'Material dengan nama ini sudah ada.'])->withInput();
            }
        } else {
            \App\Models\Material::create($validated);
        }

        return back()->with('success', 'Material berhasil ditambahkan.');
    }

    public function update(Request $request, string $id)
    {
        $material = \App\Models\Material::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:materials,name,' . $material->id,
            'category' => 'nullable|string|max:100',
        ]);

        if (empty($validated['category'])) {
            $validated['category'] = 'benang';
        }

        $material->update($validated);

        return back()->with('success', 'Material berhasil diperbarui.');
    }

    public function destroy(string $id)
    {
        $material = \App\Models\Material::findOrFail($id);
        $material->delete();

        return back()->with('success', 'Material berhasil dihapus.');
    }
}
