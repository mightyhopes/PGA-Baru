import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, Link } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import SimplePagination from '@/Components/SimplePagination';
import Modal from '@/Components/Modal';

function IconLedger({ className = 'w-6 h-6' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
        </svg>
    );
}

export default function Transactions({ auth, transactions, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [type, setType] = useState(filters.type || 'all');
    const [category, setCategory] = useState(filters.category || 'all');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    // Modal state for manual adding/editing
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [selectedTx, setSelectedTx] = useState(null);

    // Form states
    const [formType, setFormType] = useState('in');
    const [formAmount, setFormAmount] = useState('');
    const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
    const [formCategory, setFormCategory] = useState('operational');
    const [formDescription, setFormDescription] = useState('');

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [txToDelete, setTxToDelete] = useState(null);
    const [selectedTxDetail, setSelectedTxDetail] = useState(null);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const getCategoryLabel = (cat) => {
        const labels = {
            'invoice_payment': 'Pembayaran Invoice',
            'dyeing_payment': 'Maklon Jasa Celup',
            'operational': 'Operasional Kantor',
            'salary': 'Gaji Karyawan',
            'other': 'Lain-lain',
        };
        return labels[cat] || cat;
    };

    const handleFilter = (e) => {
        if (e) e.preventDefault();
        router.get(route('finance.transactions.index'), {
            search,
            type,
            category,
            start_date: startDate,
            end_date: endDate
        }, { preserveState: true });
    };

    const resetFilters = () => {
        setSearch('');
        setType('all');
        setCategory('all');
        setStartDate('');
        setEndDate('');
        router.get(route('finance.transactions.index'), {});
    };

    const openAddModal = () => {
        setIsEdit(false);
        setSelectedTx(null);
        setFormType('in');
        setFormAmount('');
        setFormDate(new Date().toISOString().split('T')[0]);
        setFormCategory('operational');
        setFormDescription('');
        setShowModal(true);
    };

    const openEditModal = (tx) => {
        setIsEdit(true);
        setSelectedTx(tx);
        setFormType(tx.type);
        setFormAmount(tx.amount);
        setFormDate(new Date(tx.transaction_date).toISOString().split('T')[0]);
        setFormCategory(tx.category);
        setFormDescription(tx.description);
        setShowModal(true);
    };

    const handleSave = (e) => {
        e.preventDefault();
        const payload = {
            type: formType,
            amount: formAmount,
            transaction_date: formDate,
            category: formCategory,
            description: formDescription,
        };

        if (isEdit && selectedTx) {
            router.put(route('finance.transactions.update', selectedTx.id), payload, {
                onSuccess: () => setShowModal(false)
            });
        } else {
            router.post(route('finance.transactions.store'), payload, {
                onSuccess: () => setShowModal(false)
            });
        }
    };

    const confirmDelete = (tx) => {
        setTxToDelete(tx);
        setShowDeleteConfirm(true);
    };

    const handleDelete = () => {
        if (txToDelete) {
            router.delete(route('finance.transactions.destroy', txToDelete.id), {
                onSuccess: () => setShowDeleteConfirm(false)
            });
        }
    };

    const handleExport = () => {
        const queryParams = new URLSearchParams({
            type,
            category,
            start_date: startDate,
            end_date: endDate
        }).toString();
        window.location.href = route('finance.transactions.export') + '?' + queryParams;
    };

    return (
        <AuthenticatedLayout>
            <Head title="Buku Kas (Ledger)" />
            
            <PageContainer>
                <PageHeader 
                    title="Buku Kas & Arus Kas" 
                    description="Kelola pencatatan kas masuk dan keluar secara manual, ekspor laporan ke Excel/CSV, serta edit entri buku besar."
                    icon={IconLedger}
                    colorFrom="from-purple-600"
                    colorTo="to-indigo-700"
                >
                    <button 
                        onClick={openAddModal}
                        className="bg-white text-indigo-600 hover:bg-slate-50 font-bold px-4 py-2 rounded-xl shadow-sm text-xs border border-slate-200 transition-colors"
                    >
                        + Catat Kas Baru
                    </button>
                    <button 
                        onClick={handleExport}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl shadow-sm text-xs transition-colors"
                    >
                        📥 Ekspor CSV
                    </button>
                </PageHeader>

                {/* ─── Pencarian & Filter ─── */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-6">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search Bar */}
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Cari Transaksi</label>
                            <input 
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="No. Transaksi, keterangan, kategori..."
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        {/* Filter Tipe */}
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Tipe Kas</label>
                            <select 
                                value={type}
                                onChange={e => setType(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="all">Semua Tipe</option>
                                <option value="in">Kas Masuk</option>
                                <option value="out">Kas Keluar</option>
                            </select>
                        </div>

                        {/* Filter Kategori */}
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Kategori</label>
                            <select 
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="all">Semua Kategori</option>
                                <option value="invoice_payment">Pembayaran Invoice</option>
                                <option value="dyeing_payment">Maklon Jasa Celup</option>
                                <option value="operational">Operasional Kantor</option>
                                <option value="salary">Gaji Karyawan</option>
                                <option value="other">Lain-lain</option>
                            </select>
                        </div>

                        {/* Filter Tanggal */}
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Dari Tanggal</label>
                            <input 
                                type="date"
                                value={startDate}
                                onChange={e => setStartDate(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Sampai Tanggal</label>
                            <input 
                                type="date"
                                value={endDate}
                                onChange={e => setEndDate(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-end justify-end gap-2 pt-2 md:pt-0">
                            <button 
                                type="button"
                                onClick={resetFilters}
                                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition-colors w-full sm:w-auto text-center"
                            >
                                Reset Filter
                            </button>
                            <button 
                                type="submit"
                                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors w-full sm:w-auto text-center"
                            >
                                Terapkan Pencarian
                            </button>
                        </div>
                    </form>
                </div>

                {/* ─── Tabel Buku Besar ─── */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-center text-slate-500">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3.5 font-bold text-center">No. Transaksi</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Tanggal</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Kategori</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Tipe</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Jumlah</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Keterangan</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {transactions.data.map((tx) => (
                                    <tr 
                                        key={tx.id} 
                                        onClick={() => setSelectedTxDetail(tx)}
                                        className="hover:bg-slate-50/80 cursor-pointer transition-colors group"
                                    >
                                        <td className="px-6 py-4 font-semibold text-slate-900 font-mono text-xs text-center">{tx.transaction_number}</td>
                                        <td className="px-6 py-4 text-xs font-medium text-center">
                                            {new Date(tx.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-semibold text-slate-700 text-center">
                                            {getCategoryLabel(tx.category)}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-center">
                                            {tx.type === 'in' ? (
                                                <span className="inline-flex items-center justify-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                                                    Masuk
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center justify-center rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-inset ring-rose-600/10">
                                                    Keluar
                                                </span>
                                            )}
                                        </td>
                                        <td className={`px-6 py-4 text-center font-extrabold tabular-nums ${tx.type === 'in' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {tx.type === 'in' ? '+' : '-'}{formatCurrency(tx.amount)}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-slate-600 max-w-xs truncate text-center mx-auto" title={tx.description}>
                                            {tx.description}
                                        </td>
                                        <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-center gap-2">
                                                <button 
                                                    onClick={() => setSelectedTxDetail(tx)}
                                                    className="text-indigo-600 hover:text-indigo-800 p-1.5 rounded-full hover:bg-indigo-50 transition-colors"
                                                    title="Lihat Detail"
                                                >
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                                    </svg>
                                                </button>
                                                {tx.reference_type === null && (
                                                    <>
                                                        <span className="text-slate-300">|</span>
                                                        <button 
                                                            onClick={() => openEditModal(tx)}
                                                            className="text-amber-600 hover:text-amber-800 text-xs font-bold"
                                                        >
                                                            Edit
                                                        </button>
                                                        <span className="text-slate-300">|</span>
                                                        <button 
                                                            onClick={() => confirmDelete(tx)}
                                                            className="text-rose-600 hover:text-rose-800 text-xs font-bold"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {transactions.data.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="text-center py-12 text-slate-400 font-medium text-xs bg-slate-50/30">
                                            Tidak menemukan riwayat transaksi yang cocok dengan filter Anda.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                <SimplePagination links={transactions.links} />

                {/* ─── Modal Form Kas Baru / Edit ─── */}
                <Modal show={showModal} onClose={() => setShowModal(false)} maxWidth="md">
                    <form onSubmit={handleSave} className="p-6">
                        <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                            {isEdit ? 'Ubah Transaksi Kas' : 'Catat Kas Baru (Manual)'}
                        </h3>

                        <div className="space-y-4">
                            {/* Type */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Tipe Transaksi</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="form_type" 
                                            value="in" 
                                            checked={formType === 'in'}
                                            disabled={isEdit}
                                            onChange={() => setFormType('in')}
                                            className="text-indigo-600 focus:ring-indigo-500"
                                        />
                                        Kas Masuk (Pendapatan)
                                    </label>
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="form_type" 
                                            value="out" 
                                            checked={formType === 'out'}
                                            disabled={isEdit}
                                            onChange={() => setFormType('out')}
                                            className="text-indigo-600 focus:ring-indigo-500"
                                        />
                                        Kas Keluar (Pengeluaran)
                                    </label>
                                </div>
                            </div>

                            {/* Amount */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Jumlah Uang (Rupiah)</label>
                                <input 
                                    type="number"
                                    step="0.01"
                                    required
                                    value={formAmount}
                                    onChange={e => setFormAmount(e.target.value)}
                                    placeholder="Contoh: 150000"
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>

                            {/* Date */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Tanggal Transaksi</label>
                                <input 
                                    type="date"
                                    required
                                    value={formDate}
                                    onChange={e => setFormDate(e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>

                            {/* Category */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Kategori</label>
                                <select 
                                    value={formCategory}
                                    onChange={e => setFormCategory(e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="operational">Operasional Kantor</option>
                                    <option value="salary">Gaji Karyawan</option>
                                    <option value="other">Lain-lain</option>
                                </select>
                            </div>

                            {/* Description */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Keterangan / Rincian</label>
                                <textarea 
                                    required
                                    value={formDescription}
                                    onChange={e => setFormDescription(e.target.value)}
                                    placeholder="Tuliskan keterangan detail transaksi..."
                                    rows="3"
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
                            <button 
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button 
                                type="submit"
                                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
                            >
                                Simpan Transaksi
                            </button>
                        </div>
                    </form>
                </Modal>

                {/* ─── Konfirmasi Hapus ─── */}
                <Modal show={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} maxWidth="sm">
                    <div className="p-6 text-center">
                        <svg className="mx-auto mb-4 text-slate-400 w-12 h-12" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <h3 className="mb-2 text-base font-bold text-slate-900">Hapus Transaksi Kas</h3>
                        <p className="text-xs text-slate-500 mb-6">Apakah Anda yakin ingin menghapus catatan transaksi {txToDelete?.transaction_number} ini? Tindakan ini tidak dapat dibatalkan.</p>
                        <div className="flex justify-center gap-2">
                            <button 
                                onClick={() => setShowDeleteConfirm(false)}
                                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={handleDelete}
                                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </Modal>

                {/* ─── Modal Detail Transaksi ─── */}
                <Modal show={!!selectedTxDetail} onClose={() => setSelectedTxDetail(null)} maxWidth="lg">
                    <div className="p-6">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                                <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                </svg>
                                Detail Transaksi Buku Kas
                            </h3>
                            <button 
                                onClick={() => setSelectedTxDetail(null)}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {selectedTxDetail && (
                            <div className="space-y-6">
                                {/* Top Amount Card */}
                                <div className={`p-5 rounded-2xl border text-center ${
                                    selectedTxDetail.type === 'in' 
                                        ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800' 
                                        : 'bg-rose-50/50 border-rose-100 text-rose-800'
                                }`}>
                                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                                        Jumlah Kas {selectedTxDetail.type === 'in' ? 'Masuk' : 'Keluar'}
                                    </span>
                                    <div className="text-3xl font-black tabular-nums mt-1">
                                        {selectedTxDetail.type === 'in' ? '+' : '-'}{formatCurrency(selectedTxDetail.amount)}
                                    </div>
                                </div>

                                {/* Information Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                    <div className="space-y-1 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                                        <span className="font-bold text-slate-400 uppercase tracking-wide block text-[10px]">No. Transaksi</span>
                                        <span className="font-black text-slate-800 font-mono text-sm">{selectedTxDetail.transaction_number}</span>
                                    </div>
                                    <div className="space-y-1 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                                        <span className="font-bold text-slate-400 uppercase tracking-wide block text-[10px]">Tanggal Transaksi</span>
                                        <span className="font-bold text-slate-800 text-sm">
                                            {new Date(selectedTxDetail.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                        </span>
                                    </div>
                                    <div className="space-y-1 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                                        <span className="font-bold text-slate-400 uppercase tracking-wide block text-[10px]">Kategori</span>
                                        <span className="font-bold text-slate-800 text-sm">{getCategoryLabel(selectedTxDetail.category)}</span>
                                    </div>
                                    <div className="space-y-1 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                                        <span className="font-bold text-slate-400 uppercase tracking-wide block text-[10px]">Dicatat Oleh</span>
                                        <span className="font-bold text-slate-800 text-sm">
                                            {selectedTxDetail.creator?.name || 'Sistem'} <span className="text-slate-400 font-medium">({selectedTxDetail.creator?.role || 'System'})</span>
                                        </span>
                                    </div>
                                </div>

                                {/* System Reference Card */}
                                {selectedTxDetail.reference_type && (
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-wider block mb-2">
                                            🔗 Transaksi Otomatis Sistem
                                        </span>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                            <div>
                                                <span className="text-slate-400 font-semibold">Tipe Referensi: </span>
                                                <span className="font-bold text-slate-800">
                                                    {selectedTxDetail.reference_type === 'App\\Models\\DeliveryOrder' ? 'Surat Jalan (Invoice Lunas)' :
                                                     selectedTxDetail.reference_type === 'App\\Models\\PurchaseOrder' ? 'Proforma Invoice (PI DP/Lunas)' :
                                                     selectedTxDetail.reference_type === 'App\\Models\\DyeingOrder' ? 'Tagihan PO Celup (Jasa Maklon)' : 'Dokumen Bisnis'}
                                                </span>
                                            </div>
                                            <div>
                                                {selectedTxDetail.reference ? (
                                                    <Link 
                                                        href={
                                                            selectedTxDetail.reference_type === 'App\\Models\\DeliveryOrder' ? route('po.delivery-orders.show', selectedTxDetail.reference_id) + '?back=finance' :
                                                            selectedTxDetail.reference_type === 'App\\Models\\PurchaseOrder' ? route('po.orders.show', selectedTxDetail.reference_id) + '?back=finance' :
                                                            selectedTxDetail.reference_type === 'App\\Models\\DyeingOrder' ? route('finance.dyeing-orders.show', selectedTxDetail.reference_id) : '#'
                                                        }
                                                        className="inline-flex items-center gap-1 bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-[10px] font-extrabold text-indigo-600 hover:bg-indigo-50 hover:text-indigo-800 transition-colors shadow-sm"
                                                    >
                                                        Lihat Dokumen: {
                                                            selectedTxDetail.reference.do_number || 
                                                            selectedTxDetail.reference.po_number || 
                                                            selectedTxDetail.reference.dyeing_number || 
                                                            `ID #${selectedTxDetail.reference_id}`
                                                        }
                                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                                                        </svg>
                                                    </Link>
                                                ) : (
                                                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded">Dokumen Terkait Dihapus</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Description */}
                                <div className="space-y-1.5">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide block">Keterangan Lengkap</span>
                                    <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-xs font-semibold text-slate-700 leading-relaxed whitespace-pre-wrap">
                                        {selectedTxDetail.description}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
                            <button 
                                onClick={() => setSelectedTxDetail(null)}
                                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </Modal>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
