import React from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import FormField, { inputClass } from '@/Components/UI/FormField';

export default function AddProductModal({ show, onClose }) {
    const form = useForm({ name: '', category: '', unit: 'yds' });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('products.store'), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                onClose();
                form.reset();
            },
        });
    };

    return (
        <Modal show={show} onClose={() => { onClose(); form.reset(); form.clearErrors(); }}>
            <form onSubmit={submit} className="p-6">
                <h2 className="text-lg font-bold text-slate-900">
                    Tambah Produk Baru
                </h2>
                <div className="mt-4 space-y-4">
                    <FormField label="Nama Produk" error={form.errors.name} required>
                        <input
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className={inputClass}
                            placeholder="Contoh: Elastic Band"
                            autoFocus
                        />
                    </FormField>
                    <FormField label="Kategori" error={form.errors.category}>
                        <input
                            value={form.data.category}
                            onChange={(e) => form.setData('category', e.target.value)}
                            className={inputClass}
                            placeholder="Contoh: Elastic"
                        />
                    </FormField>
                    <FormField label="Satuan Dasar" error={form.errors.unit} required>
                        <select
                            value={form.data.unit}
                            onChange={(e) => form.setData('unit', e.target.value)}
                            className={inputClass}
                        >
                            <option value="yds">Yard (yds)</option>
                            <option value="m">Meter (m)</option>
                            <option value="pcs">Pieces (pcs)</option>
                            <option value="kg">Kilogram (kg)</option>
                        </select>
                    </FormField>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => { onClose(); form.reset(); form.clearErrors(); }} className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Batal</button>
                    <button type="submit" disabled={form.processing} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">Simpan</button>
                </div>
            </form>
        </Modal>
    );
}
