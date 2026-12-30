import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import SimplePagination from '@/Components/SimplePagination';
import Modal from '@/Components/Modal';

function IconProforma({ className = 'w-6 h-6' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
    );
}

export default function ProformaInvoices({ auth, proformas, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [piPaymentStatus, setPiPaymentStatus] = useState(filters.pi_payment_status || '');
    
    // Modal states
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedPO, setSelectedPO] = useState(null);
    
    // Status states
    const [newStatus, setNewStatus] = useState('unpaid');
    const [dpAmount, setDpAmount] = useState('');

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('finance.proforma-invoices.index'), { search, pi_payment_status: piPaymentStatus }, { preserveState: true });
    };

    const resetFilters = () => {
        setSearch('');
        setPiPaymentStatus('');
        router.get(route('finance.proforma-invoices.index'), {});
    };

    const openStatusModal = (po) => {
        setSelectedPO(po);
        setNewStatus(po.pi_payment_status);
        setDpAmount(Math.round(po.total_amount * 0.3)); // Suggest 30% DP
        setShowStatusModal(true);
    };

    const handleUpdateStatus = (e) => {
        e.preventDefault();
        if (selectedPO) {
            router.post(route('finance.proforma-invoices.update-status', selectedPO.id), {
                pi_payment_status: newStatus,
                dp_amount: newStatus === 'dp_paid' ? dpAmount : null
            }, {
                onSuccess: () => setShowStatusModal(false)
            });
        }
    };
    return (
        <AuthenticatedLayout>
            <Head title="Rekap Proforma Invoice (PI)" />
            
            <PageContainer>
                <PageHeader 
                    title="Rekap Proforma Invoice (PI)" 
                    description="Pantau pembayaran uang muka (DP) atau pelunasan PO dari buyer berdasarkan dokumen Proforma Invoice (PI) sebelum produksi berjalan."
                    icon={IconProforma}
                    colorFrom="from-purple-600"
                    colorTo="to-indigo-700"
                />

                {/* ─── Search & Filters ─── */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-6">
                    <form onSubmit={handleFilter} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-2 space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Cari Proforma</label>
                            <input 
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Cari No. PO atau Buyer..."
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Status PI</label>
                            <select 
                                value={piPaymentStatus}
                                onChange={e => setPiPaymentStatus(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">Semua Status</option>
                                <option value="unpaid">Belum Bayar</option>
                                <option value="dp_paid">DP Dibayar</option>
                                <option value="paid">Lunas</option>
                            </select>
                        </div>

                        <div className="flex gap-2">
                            <button 
                                type="button"
                                onClick={resetFilters}
                                className="w-1/2 md:w-auto px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition-colors text-center"
                            >
                                Reset
                            </button>
                            <button 
                                type="submit"
                                className="w-1/2 md:w-auto flex-1 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors text-center"
                            >
                                Cari
                            </button>
                        </div>
                    </form>
                </div>

                {/* ─── Proforma Invoices Table ─── */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-500">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3.5 font-bold">No. PO (Proforma)</th>
                                    <th className="px-6 py-3.5 font-bold">Buyer</th>
                                    <th className="px-6 py-3.5 font-bold">Tgl Order</th>
                                    <th className="px-6 py-3.5 font-bold text-right">Total Nilai PO</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Status Pembayaran</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {proformas.data.map((po) => (
                                    <tr key={po.id} className="hover:bg-slate-50/50">
                                        <td className="px-6 py-4 font-semibold text-slate-900 font-mono text-xs">{po.po_number}</td>
                                        <td className="px-6 py-4 text-xs font-semibold text-slate-800">
                                            {po.buyer?.company || po.buyer?.name || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-xs">
                                            {po.order_date ? new Date(po.order_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-right font-extrabold text-slate-955 tabular-nums">
                                            {formatCurrency(po.total_amount)}
                                        </td>

                                        <td className="px-6 py-4 text-center text-xs">
                                            {po.pi_payment_status === 'paid' ? (
                                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                                                    Lunas
                                                </span>
                                            ) : po.pi_payment_status === 'dp_paid' ? (
                                                <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-600/10">
                                                    DP Dibayar
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/10">
                                                    Belum Bayar
                                                </span>
                                            )}
                                            {po.pi_paid_at && po.pi_payment_status === 'paid' && (
                                                <span className="block text-[9px] text-slate-400 mt-1">
                                                    Lunas: {new Date(po.pi_paid_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-3">
                                                <button 
                                                    onClick={() => openStatusModal(po)}
                                                    className="text-indigo-600 hover:text-indigo-800 text-xs font-bold"
                                                >
                                                    Ubah Status
                                                </button>
                                                <span className="text-slate-300">|</span>
                                                <Link 
                                                    href={route('po.orders.show', po.id)} 
                                                    className="text-indigo-600 hover:text-indigo-800 text-xs font-bold"
                                                >
                                                    Detail PI
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {proformas.data.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="text-center py-12 text-slate-400 font-medium text-xs bg-slate-50/30">
                                            Tidak menemukan PO atau Proforma Invoice yang cocok.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                <SimplePagination links={proformas.links} />

                {/* ─── Modal Ubah Status Pembayaran PI ─── */}
                <Modal show={showStatusModal} onClose={() => setShowStatusModal(false)} maxWidth="md">
                    <form onSubmit={handleUpdateStatus} className="p-6">
                        <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                            Ubah Status Pembayaran PI: {selectedPO?.po_number}
                        </h3>

                        <div className="space-y-4">
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2">
                                <div className="flex justify-between text-xs text-slate-500">
                                    <span>Total Nilai PO:</span>
                                    <span className="font-bold text-slate-900">{formatCurrency(selectedPO?.total_amount || 0)}</span>
                                </div>
                                <div className="flex justify-between text-xs text-slate-500">
                                    <span>Status Saat Ini:</span>
                                    <span className="font-bold uppercase text-indigo-600">{selectedPO?.pi_payment_status}</span>
                                </div>
                            </div>

                            {/* Dropdown status baru */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Pilih Status Baru</label>
                                <select 
                                    value={newStatus}
                                    onChange={e => setNewStatus(e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="unpaid">Belum Bayar (Unpaid)</option>
                                    <option value="dp_paid">DP Dibayar (DP Paid)</option>
                                    <option value="paid">Lunas (Fully Paid)</option>
                                </select>
                            </div>

                            {/* DP Amount Input (Only when dp_paid selected) */}
                            {newStatus === 'dp_paid' && (
                                <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Jumlah DP (Rupiah)</label>
                                    <input 
                                        type="number"
                                        required
                                        value={dpAmount}
                                        onChange={e => setDpAmount(e.target.value)}
                                        placeholder="Masukkan jumlah DP yang dibayar..."
                                        className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    <p className="text-[10px] text-slate-400">Direkomendasikan 30% dari total: {formatCurrency(Math.round(selectedPO?.total_amount * 0.3))}</p>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
                            <button 
                                type="button"
                                onClick={() => setShowStatusModal(false)}
                                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button 
                                type="submit"
                                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </form>
                </Modal>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
