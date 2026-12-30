import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState } from 'react';
import Modal from '@/Components/Modal';
import SimplePagination from '@/Components/SimplePagination';
import { IconPencil, IconTrash } from '@/Components/UI/Icons';

function IconBuilding({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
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

export default function Index({ suppliers }) {
    const { props } = usePage();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editSupplier, setEditSupplier] = useState(null);
    const [deleteSupplier, setDeleteSupplier] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');

    const filteredSuppliers = (suppliers || []).filter(supplier => {
        const matchSearch = supplier.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchType = typeFilter === 'all' || supplier.type === typeFilter;
        return matchSearch && matchType;
    });

    const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);
    const paginatedSuppliers = filteredSuppliers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const form = useForm({
        name: '',
        type: 'supplier',
        phone: '',
        npwp: '',
        address: ''
    });

    const openCreateModal = () => {
        form.reset();
        form.clearErrors();
        setIsCreateModalOpen(true);
    };

    const openEditModal = (supplier) => {
        form.reset();
        form.clearErrors();
        form.setData({
            name: supplier.name,
            type: supplier.type || 'supplier',
            phone: supplier.phone || '',
            npwp: supplier.npwp || '',
            address: supplier.address || '',
        });
        setEditSupplier(supplier);
    };

    const openDeleteModal = (supplier) => {
        setDeleteSupplier(supplier);
    };

    const submit = (e) => {
        e.preventDefault();
        if (editSupplier) {
            form.put(route('warehouse.suppliers.update', editSupplier.id), {
                preserveScroll: true,
                onSuccess: () => setEditSupplier(null),
            });
        } else {
            form.post(route('warehouse.suppliers.store'), {
                preserveScroll: true,
                onSuccess: () => setIsCreateModalOpen(false),
            });
        }
    };

    const confirmDelete = () => {
        form.delete(route('warehouse.suppliers.destroy', deleteSupplier.id), {
            preserveScroll: true,
            onSuccess: () => setDeleteSupplier(null),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Manajemen Supplier / PT Celup" />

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
                    title="Supplier & PT Celup"
                    description="Kelola master data supplier bahan baku dan PT celup."
                    icon={IconBuilding}
                >
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-white/30 active:scale-95"
                    >
                        + Tambah Baru
                    </button>
                </PageHeader>

                {/* Filters */}
                <div className="mb-4 flex flex-col sm:flex-row gap-4">
                    <input
                        type="text"
                        placeholder="Cari nama supplier..."
                        value={searchQuery}
                        onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                        className="rounded-xl border-slate-200 px-4 py-2 text-sm shadow-sm focus:border-pga-blue focus:ring-pga-blue sm:w-64"
                    />
                    <select
                        value={typeFilter}
                        onChange={e => { setTypeFilter(e.target.value); setCurrentPage(1); }}
                        className="rounded-xl border-slate-200 px-4 py-2 text-sm shadow-sm focus:border-pga-blue focus:ring-pga-blue"
                    >
                        <option value="all">Semua Tipe</option>
                        <option value="supplier">Supplier Bahan</option>
                        <option value="dyeing_partner">PT Celup</option>
                    </select>
                </div>

                {/* Table Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Nama
                                    </th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Tipe
                                    </th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Telepon
                                    </th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        NPWP
                                    </th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Alamat
                                    </th>
                                    <th scope="col" className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 bg-white">
                                {paginatedSuppliers.length > 0 ? (
                                    paginatedSuppliers.map((supplier) => (
                                        <tr key={supplier.id} className="transition-colors hover:bg-slate-50">
                                            <td className="whitespace-nowrap px-6 py-4 text-left text-sm">
                                                <div className="font-semibold text-slate-900">{supplier.name}</div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-center text-sm">
                                                <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${supplier.type === 'dyeing_partner' ? 'bg-purple-50 text-purple-700 ring-purple-700/10' : 'bg-emerald-50 text-emerald-700 ring-emerald-700/10'}`}>
                                                    {supplier.type === 'dyeing_partner' ? 'PT Celup' : 'Supplier Bahan'}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-center text-sm text-slate-600">
                                                {supplier.phone || '-'}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-center text-sm text-slate-600">
                                                {supplier.npwp || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-center text-sm text-slate-600 max-w-xs truncate" title={supplier.address}>
                                                {supplier.address || '-'}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-center text-sm font-medium">
                                                <div className="flex items-center justify-center gap-1">
                                                    <button onClick={() => openEditModal(supplier)} className="inline-flex items-center rounded-lg bg-amber-50 p-1.5 text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700" title="Edit">
                                                        <IconPencil className="h-4 w-4" />
                                                    </button>
                                                    <button onClick={() => openDeleteModal(supplier)} className="inline-flex items-center rounded-lg bg-rose-50 p-1.5 text-rose-600 transition-all hover:bg-rose-100 hover:text-rose-700" title="Hapus">
                                                        <IconTrash className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-sm text-slate-500">
                                            Belum ada data supplier.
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
            <Modal show={isCreateModalOpen || !!editSupplier} onClose={() => { setIsCreateModalOpen(false); setEditSupplier(null); }}>
                <form onSubmit={submit} className="p-6">
                    <h2 className="text-xl font-bold text-slate-900">
                        {editSupplier ? 'Edit Supplier' : 'Tambah Supplier Baru'}
                    </h2>

                    <div className="mt-6 space-y-5">
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">Nama <span className="text-rose-500">*</span></label>
                            <input
                                value={form.data.name}
                                onChange={e => form.setData('name', e.target.value)}
                                className={inputClass}
                                required
                            />
                            {form.errors.name && <p className="mt-1 text-sm text-rose-500">{form.errors.name}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">Tipe <span className="text-rose-500">*</span></label>
                            <select
                                value={form.data.type}
                                onChange={e => form.setData('type', e.target.value)}
                                className={inputClass}
                                required
                            >
                                <option value="supplier">Supplier Bahan Baku</option>
                                <option value="dyeing_partner">PT Celup</option>
                            </select>
                            {form.errors.type && <p className="mt-1 text-sm text-rose-500">{form.errors.type}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">Telepon</label>
                            <input
                                value={form.data.phone}
                                onChange={e => form.setData('phone', e.target.value)}
                                className={inputClass}
                            />
                            {form.errors.phone && <p className="mt-1 text-sm text-rose-500">{form.errors.phone}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">NPWP</label>
                            <input
                                value={form.data.npwp}
                                onChange={e => form.setData('npwp', e.target.value)}
                                className={inputClass}
                                placeholder="Opsional"
                            />
                            {form.errors.npwp && <p className="mt-1 text-sm text-rose-500">{form.errors.npwp}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">Alamat</label>
                            <textarea
                                value={form.data.address}
                                onChange={e => form.setData('address', e.target.value)}
                                className={inputClass}
                                rows="3"
                            />
                            {form.errors.address && <p className="mt-1 text-sm text-rose-500">{form.errors.address}</p>}
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button type="button" onClick={() => { setIsCreateModalOpen(false); setEditSupplier(null); }} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
                            Batal
                        </button>
                        <button type="submit" disabled={form.processing} className="rounded-xl bg-pga-blue px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-pga-blue/90 disabled:opacity-50 transition-colors">
                            Simpan
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Modal */}
            <Modal show={!!deleteSupplier} onClose={() => setDeleteSupplier(null)} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-bold text-slate-900">Konfirmasi Hapus</h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Apakah Anda yakin ingin menghapus <strong>{deleteSupplier?.name}</strong>? Data riwayat transaksi yang menggunakan supplier ini tidak akan terpengaruh.
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <button type="button" onClick={() => setDeleteSupplier(null)} className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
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
