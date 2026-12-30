import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState } from 'react';
import Modal from '@/Components/Modal';
import FormField, { inputClass } from '@/Components/UI/FormField';
import ConfirmDeleteModal from '@/Components/UI/ConfirmDeleteModal';
import { IconPackage, IconPlus, IconPencil, IconTrash } from '@/Components/UI/Icons';

export default function Index({ products }) {
    const [search, setSearch] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [deletingProduct, setDeletingProduct] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '', category: '', unit: 'yds'
    });

    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase()) || 
        (p.category && p.category.toLowerCase().includes(search.toLowerCase()))
    );

    const openCreate = () => { reset(); clearErrors(); setIsCreateModalOpen(true); };
    const openEdit = (p) => {
        setData({ name: p.name, category: p.category || '', unit: p.unit });
        clearErrors();
        setEditingProduct(p);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingProduct) {
            put(route('products.update', editingProduct.id), { onSuccess: () => setEditingProduct(null) });
        } else {
            post(route('products.store'), { onSuccess: () => setIsCreateModalOpen(false) });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Master Produk" />

            <PageContainer>
                    
                    {/* Header */}
                    <PageHeader 
                        title="Daftar Produk"
                        description="Kelola master data produk, kategori, dan satuan dasar"
                        icon={IconPackage}
                    >
                        <div className="flex flex-col sm:flex-row items-end gap-3 shrink-0">
                            <div className="relative w-full sm:w-72">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                </div>
                                <input type="text" placeholder="Cari produk..." value={search} onChange={e => setSearch(e.target.value)} className="w-full rounded-xl border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
                            </div>
                            <button onClick={openCreate} className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-white/30 transition-colors">
                                <IconPlus className="h-4 w-4" /> Tambah Produk
                            </button>
                        </div>
                    </PageHeader>

                    <div className="overflow-hidden bg-white shadow-sm rounded-2xl border border-slate-200">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Produk</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Kategori</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Satuan Dasar</th>
                                        <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {filteredProducts.length === 0 ? (
                                        <tr><td colSpan="4" className="px-6 py-12 text-center text-slate-500 text-sm">Tidak ada data produk yang sesuai dengan pencarian Anda.</td></tr>
                                    ) : (
                                        filteredProducts.map((p) => (
                                            <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap"><p className="text-sm font-bold text-slate-800">{p.name}</p></td>
                                                <td className="px-6 py-4 whitespace-nowrap"><span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">{p.category || 'Tanpa Kategori'}</span></td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{p.unit}</td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button onClick={() => openEdit(p)} className="inline-flex items-center rounded-lg bg-amber-50 p-1.5 text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700" title="Edit">
                                                            <IconPencil className="h-4 w-4" />
                                                        </button>
                                                        <button onClick={() => setDeletingProduct(p)} className="inline-flex items-center rounded-lg bg-rose-50 p-1.5 text-rose-600 transition-all hover:bg-rose-100 hover:text-rose-700" title="Hapus">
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

            <Modal show={isCreateModalOpen || !!editingProduct} onClose={() => { setIsCreateModalOpen(false); setEditingProduct(null); }} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-bold text-slate-900 mb-4">{editingProduct ? 'Edit Produk' : 'Tambah Produk'}</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <FormField label="Nama Produk" error={errors.name} required><input type="text" value={data.name} onChange={e => setData('name', e.target.value)} className={inputClass} placeholder="Misal: Elastic Band" /></FormField>
                        <FormField label="Kategori" error={errors.category}><input type="text" value={data.category} onChange={e => setData('category', e.target.value)} className={inputClass} placeholder="Misal: Elastic" /></FormField>
                        <FormField label="Satuan Dasar" error={errors.unit} required>
                            <select value={data.unit} onChange={e => setData('unit', e.target.value)} className={inputClass}>
                                <option value="yds">Yard (yds)</option>
                                <option value="m">Meter (m)</option>
                                <option value="pcs">Pieces (pcs)</option>
                                <option value="kg">Kilogram (kg)</option>
                            </select>
                        </FormField>
                        
                        <div className="flex justify-end gap-3 mt-6">
                            <button type="button" onClick={() => { setIsCreateModalOpen(false); setEditingProduct(null); }} className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">Batal</button>
                            <button type="submit" disabled={processing} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors">Simpan</button>
                        </div>
                    </form>
                </div>
            </Modal>

            <ConfirmDeleteModal 
                isOpen={!!deletingProduct} 
                onClose={() => setDeletingProduct(null)}
                title="Hapus Produk"
                message={`Yakin ingin menghapus produk ${deletingProduct?.name}?`}
                deleteUrl={deletingProduct ? route('products.destroy', deletingProduct.id) : ''}
            />
        </AuthenticatedLayout>
    );
}
