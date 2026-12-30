import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import FormField, { inputClass } from '@/Components/UI/FormField';

export default function AddSupplierModal({ show, onClose, type = 'supplier' }) {
    const form = useForm({ name: '', phone: '', npwp: '', address: '', type });

    useEffect(() => {
        form.setData('type', type);
    }, [type]);

    const submit = (e) => {
        e.preventDefault();
        form.post(route('warehouse.suppliers.store'), {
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
                    Tambah {type === 'dyeing_partner' ? 'PT Celup' : 'Supplier'} Baru
                </h2>
                <div className="mt-4 space-y-4">
                    <FormField label="Nama Supplier" error={form.errors.name} required>
                        <input
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className={inputClass}
                            placeholder={type === 'dyeing_partner' ? "Contoh: PT Warna Jaya" : "Contoh: PT Benang Mas"}
                            autoFocus
                        />
                    </FormField>
                    <FormField label="Telepon" error={form.errors.phone}>
                        <input
                            value={form.data.phone}
                            onChange={(e) => form.setData('phone', e.target.value)}
                            className={inputClass}
                            placeholder="Opsional"
                        />
                    </FormField>
                    <FormField label="NPWP" error={form.errors.npwp}>
                        <input
                            value={form.data.npwp}
                            onChange={(e) => form.setData('npwp', e.target.value)}
                            className={inputClass}
                            placeholder="Opsional"
                        />
                    </FormField>
                    <FormField label="Alamat" error={form.errors.address}>
                        <textarea
                            value={form.data.address}
                            onChange={(e) => form.setData('address', e.target.value)}
                            className={inputClass}
                            rows="2"
                            placeholder="Opsional"
                        />
                    </FormField>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => { onClose(); form.reset(); form.clearErrors(); }} className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Batal</button>
                    <button type="submit" disabled={form.processing} className="rounded-xl bg-pga-blue px-4 py-2 text-sm font-semibold text-white hover:bg-pga-blue/90 disabled:opacity-50">Simpan</button>
                </div>
            </form>
        </Modal>
    );
}
