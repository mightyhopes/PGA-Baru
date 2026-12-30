import React from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import FormField, { inputClass } from '@/Components/UI/FormField';

export default function AddMaterialModal({ show, onClose }) {
    const form = useForm({ name: '', category: 'benang' });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('warehouse.materials.store'), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                onClose();
                form.reset({ name: '', category: 'benang' });
            },
        });
    };

    return (
        <Modal show={show} onClose={() => { onClose(); form.reset({ name: '', category: 'benang' }); form.clearErrors(); }}>
            <form onSubmit={submit} className="p-6">
                <h2 className="text-lg font-bold text-slate-900 font-sans tracking-tight">Tambah Material Baru</h2>
                <div className="mt-4 space-y-4">
                    <FormField label="Nama Material" error={form.errors.name} required>
                        <input
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className={inputClass}
                            placeholder="Contoh: Benang Katun"
                            autoFocus
                        />
                    </FormField>

                    <FormField label="Kategori" error={form.errors.category} required>
                        <select
                            value={form.data.category}
                            onChange={(e) => form.setData('category', e.target.value)}
                            className={inputClass}
                        >
                            <option value="benang">Bahan Baku (Benang, Spandex, Latex, dsb.)</option>
                            <option value="alat_kirim">Alat Pengiriman & Logistik (Kardus, Lakban, Jarum, dsb.)</option>
                        </select>
                    </FormField>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => { onClose(); form.reset({ name: '', category: 'benang' }); form.clearErrors(); }} className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Batal</button>
                    <button type="submit" disabled={form.processing} className="rounded-xl bg-pga-blue px-4 py-2 text-sm font-semibold text-white hover:bg-pga-blue/90 disabled:opacity-50">Simpan</button>
                </div>
            </form>
        </Modal>
    );
}
