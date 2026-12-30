import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState } from 'react';
import Modal from '@/Components/Modal';
import FormField, { inputClass } from '@/Components/UI/FormField';
import ConfirmDeleteModal from '@/Components/UI/ConfirmDeleteModal';
import { IconUsers, IconPlus, IconPencil, IconTrash } from '@/Components/UI/Icons';

export default function Index({ buyers }) {
    const [search, setSearch] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingBuyer, setEditingBuyer] = useState(null);
    const [deletingBuyer, setDeletingBuyer] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '', company: '', phone: '', email: '', address: '', npwp: ''
    });

    const filteredBuyers = buyers.filter(b => 
        b.name.toLowerCase().includes(search.toLowerCase()) || 
        (b.company && b.company.toLowerCase().includes(search.toLowerCase()))
    );

    const openCreate = () => { reset(); clearErrors(); setIsCreateModalOpen(true); };
    const openEdit = (b) => {
        setData({ name: b.name, company: b.company || '', phone: b.phone || '', email: b.email || '', address: b.address || '', npwp: b.npwp || '' });
        clearErrors();
        setEditingBuyer(b);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingBuyer) {
            put(route('buyers.update', editingBuyer.id), { onSuccess: () => setEditingBuyer(null) });
        } else {
            post(route('buyers.store'), { onSuccess: () => setIsCreateModalOpen(false) });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Master Buyer" />

            <PageContainer>
                    
                    {/* Header */}
                    <PageHeader 
                        title="Daftar Buyer"
                        description="Kelola data pelanggan, kontak, dan informasi perpajakan"
                        icon={IconUsers}
                    >
                        <div className="flex flex-col sm:flex-row items-end gap-3 shrink-0">
                            <div className="relative w-full sm:w-72">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                </div>
                                <input type="text" placeholder="Cari buyer..." value={search} onChange={e => setSearch(e.target.value)} className="w-full rounded-xl border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
                            </div>
                            <button onClick={openCreate} className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-white/30 transition-colors">
                                <IconPlus className="h-4 w-4" /> Tambah Buyer
                            </button>
                        </div>
                    </PageHeader>

                    <div className="overflow-hidden bg-white shadow-sm rounded-2xl border border-slate-200">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Nama & Perusahaan</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">NPWP</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Kontak</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Alamat</th>
                                        <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {filteredBuyers.length === 0 ? (
                                        <tr><td colSpan="5" className="px-6 py-12 text-center text-slate-500 text-sm">Tidak ada data buyer yang sesuai dengan pencarian Anda.</td></tr>
                                    ) : (
                                        filteredBuyers.map((b) => (
                                            <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <p className="text-sm font-bold text-slate-800">{b.name}</p>
                                                    <p className="text-xs text-slate-500">{b.company || '-'}</p>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <p className="text-sm text-slate-700 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100 inline-block">{b.npwp || '-'}</p>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <p className="text-sm text-slate-600">{b.phone || '-'}</p>
                                                    <p className="text-xs text-slate-500">{b.email || '-'}</p>
                                                </td>
                                                <td className="px-6 py-4"><p className="text-sm text-slate-600 truncate max-w-xs">{b.address || '-'}</p></td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button onClick={() => openEdit(b)} className="inline-flex items-center rounded-lg bg-amber-50 p-1.5 text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700" title="Edit">
                                                            <IconPencil className="h-4 w-4" />
                                                        </button>
                                                        <button onClick={() => setDeletingBuyer(b)} className="inline-flex items-center rounded-lg bg-rose-50 p-1.5 text-rose-600 transition-all hover:bg-rose-100 hover:text-rose-700" title="Hapus">
                                                            <IconTrash className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
            </PageContainer>

            <Modal show={isCreateModalOpen || !!editingBuyer} onClose={() => { setIsCreateModalOpen(false); setEditingBuyer(null); }} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-bold text-slate-900 mb-4">{editingBuyer ? 'Edit Buyer' : 'Tambah Buyer'}</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <FormField label="Nama Kontak" error={errors.name} required><input type="text" value={data.name} onChange={e => setData('name', e.target.value)} className={inputClass} /></FormField>
                        <FormField label="Nama Perusahaan" error={errors.company}><input type="text" value={data.company} onChange={e => setData('company', e.target.value)} className={inputClass} /></FormField>
                        <FormField label="No. Telepon" error={errors.phone}><input type="text" value={data.phone} onChange={e => setData('phone', e.target.value)} className={inputClass} /></FormField>
                        <FormField label="NPWP" error={errors.npwp}><input type="text" value={data.npwp} onChange={e => setData('npwp', e.target.value)} className={inputClass} placeholder="Contoh: 01.234.567.8-401.000" /></FormField>
                        <FormField label="Email" error={errors.email}><input type="email" value={data.email} onChange={e => setData('email', e.target.value)} className={inputClass} /></FormField>
                        <FormField label="Alamat" error={errors.address}><textarea value={data.address} onChange={e => setData('address', e.target.value)} rows="3" className={inputClass} /></FormField>
                        
                        <div className="flex justify-end gap-3 mt-6">
                            <button type="button" onClick={() => { setIsCreateModalOpen(false); setEditingBuyer(null); }} className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">Batal</button>
                            <button type="submit" disabled={processing} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors">Simpan</button>
                        </div>
                    </form>
                </div>
            </Modal>

            <ConfirmDeleteModal 
                isOpen={!!deletingBuyer} 
                onClose={() => setDeletingBuyer(null)}
                title="Hapus Buyer"
                message={`Yakin ingin menghapus buyer ${deletingBuyer?.name}?`}
                deleteUrl={deletingBuyer ? route('buyers.destroy', deletingBuyer.id) : ''}
            />
        </AuthenticatedLayout>
    );
}
