import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState } from 'react';
import Modal from '@/Components/Modal';
import SimplePagination from '@/Components/SimplePagination';
import { IconPencil, IconTrash } from '@/Components/UI/Icons';

function IconCube({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
        </svg>
    );
}

function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
    );
}

const inputClass = 'mt-1 w-full rounded-xl border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition-all focus:border-pga-blue focus:ring-2 focus:ring-blue-100 hover:border-slate-300';

export default function Index({ materials }) {
    const { props } = usePage();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editMaterial, setEditMaterial] = useState(null);
    const [deleteMaterial, setDeleteMaterial] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const totalPages = Math.ceil((materials?.length || 0) / itemsPerPage);
    const paginatedMaterials = (materials || []).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const form = useForm({
        name: '',
        category: '',
    });

    const openCreateModal = () => {
        form.reset();
        form.clearErrors();
        setIsCreateModalOpen(true);
    };

    const openEditModal = (material) => {
        form.reset();
        form.clearErrors();
        form.setData({
            name: material.name,
            category: material.category || '',
        });
        setEditMaterial(material);
    };

    const openDeleteModal = (material) => {
        setDeleteMaterial(material);
    };

    const submit = (e) => {
        e.preventDefault();
        if (editMaterial) {
            form.put(route('warehouse.materials.update', editMaterial.id), {
                preserveScroll: true,
                onSuccess: () => setEditMaterial(null),
            });
        } else {
            form.post(route('warehouse.materials.store'), {
                preserveScroll: true,
                onSuccess: () => setIsCreateModalOpen(false),
            });
        }
    };

    const confirmDelete = () => {
        form.delete(route('warehouse.materials.destroy', deleteMaterial.id), {
            preserveScroll: true,
            onSuccess: () => setDeleteMaterial(null),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Manajemen Material" />

            <PageContainer>
                    
                    {/* Back */}
                    <Link
                        href={route('warehouse.dashboard')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-pga-blue hover:shadow hover:ring-blue-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Dashboard
                    </Link>

                    {/* Header */}
                    <PageHeader 
                        title="Material Bahan Baku"
                        description="Kelola daftar material dan jenis bahan."
                        icon={IconCube}
                    >
                        <button
                            onClick={openCreateModal}
                            className="inline-flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-white/30 active:scale-95"
                        >
                            + Tambah Baru
                        </button>
                    </PageHeader>

                    {/* Table Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Nama Material
                                        </th>
                                        <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Kategori
                                        </th>
                                        <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 bg-white">
                                    {paginatedMaterials.length > 0 ? (
                                        paginatedMaterials.map((material) => (
                                            <tr key={material.id} className="transition-colors hover:bg-slate-50">
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="font-semibold text-slate-900">{material.name}</div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                                                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 uppercase">
                                                        {material.category || 'BENANG'}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-center text-sm font-medium">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <button onClick={() => openEditModal(material)} className="inline-flex items-center rounded-lg bg-amber-50 p-1.5 text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700" title="Edit">
                                                            <IconPencil className="h-4 w-4" />
                                                        </button>
                                                        <button onClick={() => openDeleteModal(material)} className="inline-flex items-center rounded-lg bg-rose-50 p-1.5 text-rose-600 transition-all hover:bg-rose-100 hover:text-rose-700" title="Hapus">
                                                            <IconTrash className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" className="px-6 py-12 text-center text-sm text-slate-500">
                                                Belum ada data material.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {totalPages > 1 && (
                            <SimplePagination 
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                            />
                        )}
                    </div>
            </PageContainer>

            {/* Create/Edit Modal */}
            <Modal show={isCreateModalOpen || !!editMaterial} onClose={() => { setIsCreateModalOpen(false); setEditMaterial(null); }}>
                <form onSubmit={submit} className="p-6">
                    <h2 className="text-xl font-bold text-slate-900">
                        {editMaterial ? 'Edit Material' : 'Tambah Material Baru'}
                    </h2>
                    
                    <div className="mt-6 space-y-5">
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">Nama Material <span className="text-rose-500">*</span></label>
                            <input
                                value={form.data.name}
                                onChange={e => form.setData('name', e.target.value)}
                                className={inputClass}
                                placeholder="Contoh: Benang 150D/48"
                                required
                            />
                            {form.errors.name && <p className="mt-1 text-sm text-rose-500">{form.errors.name}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">Kategori</label>
                            <select
                                value={form.data.category}
                                onChange={e => form.setData('category', e.target.value)}
                                className="w-full rounded-xl border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition-all focus:border-pga-blue focus:ring-2 focus:ring-blue-100 hover:border-slate-300"
                            >
                                <option value="benang">Bahan Baku (Benang, Spandex, Latex, dsb.)</option>
                                <option value="alat_kirim">Alat Pengiriman & Logistik (Kardus, Lakban, Jarum, dsb.)</option>
                            </select>
                            {form.errors.category && <p className="mt-1 text-sm text-rose-500">{form.errors.category}</p>}
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button type="button" onClick={() => { setIsCreateModalOpen(false); setEditMaterial(null); }} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
                            Batal
                        </button>
                        <button type="submit" disabled={form.processing} className="rounded-xl bg-pga-blue px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-pga-blue/90 disabled:opacity-50 transition-colors">
                            Simpan
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Modal */}
            <Modal show={!!deleteMaterial} onClose={() => setDeleteMaterial(null)} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-bold text-slate-900">Konfirmasi Hapus</h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Apakah Anda yakin ingin menghapus <strong>{deleteMaterial?.name}</strong>? Data riwayat yang terkait dengan material ini tetap akan dipertahankan.
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <button type="button" onClick={() => setDeleteMaterial(null)} className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
                            Batal
                        </button>
                        <button onClick={confirmDelete} disabled={form.processing} className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600">
                            Ya, Hapus
                        </button>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
