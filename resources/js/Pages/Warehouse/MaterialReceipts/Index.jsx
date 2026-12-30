import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState, useMemo, useEffect } from 'react';
import SimplePagination from '@/Components/SimplePagination';
import ConfirmDeleteModal from '@/Components/UI/ConfirmDeleteModal';
import { IconPencil, IconTrash } from '@/Components/UI/Icons';

/* ─── Icons ─── */
function IconTruck({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.136-.504 1.136-1.125v-4.876a3 3 0 0 0-.752-1.986l-2.508-2.888A3 3 0 0 0 15.618 6H12m-9 8.25h9m-9 0V6.375c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v11.25" />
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

function IconPlus({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    );
}

function IconSearch({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
    );
}

function IconDocument({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
    );
}





export default function Index({ receipts }) {
    const { auth } = usePage().props;
    const isSuperAdmin = auth.user.role === 'super_admin';
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [supplierFilter, setSupplierFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDeleteUrl, setItemToDeleteUrl] = useState('');

    const handleDelete = (id) => {
        setItemToDeleteUrl(route('warehouse.material-receipts.destroy', id));
        setIsDeleteModalOpen(true);
    };

    const uniqueSuppliers = useMemo(() => {
        if (!receipts?.data) return [];
        const sups = receipts.data.map(r => r.supplier?.name).filter(Boolean);
        return [...new Set(sups)].sort();
    }, [receipts]);

    const filtered = useMemo(() => {
        if (!receipts?.data) return [];
        let result = receipts.data;

        if (typeFilter !== 'all') {
            result = result.filter(r => r.received_type === typeFilter);
        }

        if (supplierFilter !== 'all') {
            result = result.filter(r => r.supplier?.name === supplierFilter);
        }

        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(r =>
                r.receipt_number?.toLowerCase().includes(q) ||
                r.material?.name?.toLowerCase().includes(q) ||
                r.color?.toLowerCase().includes(q) ||
                r.style?.toLowerCase().includes(q)
            );
        }

        return result;
    }, [receipts, search, typeFilter, supplierFilter]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginatedReceipts = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, typeFilter, supplierFilter]);

    return (
        <AuthenticatedLayout>
            <Head title="Bahan Masuk" />

            <PageContainer>

                    {/* Back */}
                    <Link
                        href={route('warehouse.operations')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Pusat Operasional
                    </Link>

                    {/* Header */}
                    <PageHeader 
                        title="Riwayat Bahan Masuk"
                        description="Catatan semua pembelian bahan baku yang masuk ke gudang"
                        icon={IconDocument}
                    >
                        <Link
                            href={route('warehouse.material-receipts.create')}
                            className="inline-flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-white/30 transition-colors"
                        >
                            <IconPlus className="h-5 w-5" />
                            Input Bahan Masuk
                        </Link>
                    </PageHeader>

                    {/* Table Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                        <div className="h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />

                        {/* Search Bar & Filters */}
                        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs font-semibold text-slate-400">
                                {filtered.length} transaksi
                            </p>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none transition-colors focus:border-emerald-300 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                                >
                                    <option value="all">Semua Tipe</option>
                                    <option value="raw_white">Raw White</option>
                                    <option value="raw_black">Raw Black</option>
                                    <option value="color">Benang Warna</option>
                                    <option value="logistik">Logistik</option>
                                </select>
                                <select
                                    value={supplierFilter}
                                    onChange={(e) => setSupplierFilter(e.target.value)}
                                    className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none transition-colors focus:border-emerald-300 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                                >
                                    <option value="all">Semua Supplier</option>
                                    {uniqueSuppliers.map(s => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                                <div className="relative">
                                    <IconSearch className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Cari nomor / material..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-700 placeholder-slate-400 outline-none transition-colors focus:border-emerald-300 focus:bg-white focus:ring-2 focus:ring-emerald-100 sm:w-56"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50/80">
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">No. SJ / PO</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Tipe</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Material</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Warna</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Qty</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Tanggal</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Supplier</th>
                                        {isSuperAdmin && (
                                            <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Aksi</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan="8" className="px-5 py-12 text-center">
                                                <div className="flex flex-col items-center gap-2">
                                                    <IconDocument className="h-8 w-8 text-slate-300" />
                                                    <p className="text-sm text-slate-500">
                                                        {search ? 'Tidak ditemukan' : 'Belum ada bahan masuk'}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    {paginatedReceipts.map((receipt) => (
                                        <tr key={receipt.id} className="group transition-colors hover:bg-slate-50">
                                            <td className="px-5 py-4 text-center">
                                                <div className="flex flex-col items-center gap-1">
                                                    <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                                                        {receipt.receipt_number}
                                                    </span>
                                                    {receipt.surat_jalan && (
                                                        <span className="text-[10px] font-semibold text-slate-400">
                                                            SJ: {receipt.surat_jalan}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                {receipt.received_type === 'raw_white' ? (
                                                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                                        Raw White
                                                    </span>
                                                ) : receipt.received_type === 'raw_black' ? (
                                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800 ring-1 ring-inset ring-slate-800/10">
                                                        Raw Black
                                                    </span>
                                                ) : receipt.received_type === 'logistik' ? (
                                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-700/10">
                                                        Logistik
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700 ring-1 ring-inset ring-purple-700/10">
                                                        Benang Warna
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <p className="text-sm font-bold text-slate-800">{receipt.material?.name}</p>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <span className="text-sm font-medium text-slate-700">
                                                        {receipt.color || '-'}
                                                        {receipt.style && receipt.style !== '-' ? ` | ${receipt.style}` : ''}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <span className="text-sm font-extrabold tabular-nums text-emerald-600">
                                                    {Number(receipt.qty).toLocaleString('id-ID')}
                                                </span>
                                                <span className="ml-1 text-xs font-medium text-slate-500">{receipt.unit}</span>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <span className="text-sm font-medium text-slate-700">
                                                    {new Date(receipt.receipt_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <span className="text-sm font-medium text-slate-800">{receipt.supplier?.name || '-'}</span>
                                            </td>
                                            {isSuperAdmin && (
                                                <td className="px-5 py-3 text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <Link
                                                            href={route('warehouse.material-receipts.edit', receipt.id)}
                                                            className="inline-flex items-center rounded-lg bg-amber-50 p-1.5 text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700"
                                                            title="Edit"
                                                        >
                                                            <IconPencil className="h-4 w-4" />
                                                        </Link>
                                                        <button
                                                            onClick={() => handleDelete(receipt.id)}
                                                            className="inline-flex items-center rounded-lg bg-rose-50 p-1.5 text-rose-600 transition-all hover:bg-rose-100 hover:text-rose-700"
                                                            title="Hapus"
                                                        >
                                                            <IconTrash className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <SimplePagination 
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            totalItems={filtered.length}
                        />
                    </div>
            </PageContainer>

            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Hapus Bahan Masuk"
                message="Yakin ingin menghapus data ini? Peringatan: Stok bahan akan otomatis dikurangi."
                deleteUrl={itemToDeleteUrl}
            />
        </AuthenticatedLayout>
    );
}
