import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import SimplePagination from '@/Components/SimplePagination';
import Modal from '@/Components/Modal';

function IconInvoice({ className = 'w-6 h-6' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
    );
}

export default function Invoices({ auth, invoices, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [paymentStatus, setPaymentStatus] = useState(filters.payment_status || '');
    
    // Modal states
    const [showPayConfirm, setShowPayConfirm] = useState(false);
    const [selectedDO, setSelectedDO] = useState(null);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('finance.invoices.index'), { search, payment_status: paymentStatus }, { preserveState: true });
    };

    const resetFilters = () => {
        setSearch('');
        setPaymentStatus('');
        router.get(route('finance.invoices.index'), {});
    };

    const confirmPay = (invoice) => {
        setSelectedDO(invoice);
        setShowPayConfirm(true);
    };

    const handlePayInvoice = () => {
        if (selectedDO) {
            router.post(route('finance.invoices.pay', selectedDO.id), {}, {
                onSuccess: () => setShowPayConfirm(false)
            });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Rekap Invoice Penjualan" />
            
            <PageContainer>
                <PageHeader 
                    title="Rekap Invoice Penjualan" 
                    description="Pantau penagihan ke buyer, periksa status pelunasan invoice, dan catat kas masuk secara otomatis ketika invoice lunas."
                    icon={IconInvoice}
                    colorFrom="from-blue-600"
                    colorTo="to-indigo-700"
                />

                {/* ─── Search & Filters ─── */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-6">
                    <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 space-y-1 w-full">
                            <label className="text-xs font-bold text-slate-500 uppercase">Cari Invoice</label>
                            <input 
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Cari No. Invoice, Surat Jalan, atau Buyer..."
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        <div className="w-full md:w-48 space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Status Pelunasan</label>
                            <select 
                                value={paymentStatus}
                                onChange={e => setPaymentStatus(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">Semua Status</option>
                                <option value="unpaid">Belum Bayar</option>
                                <option value="paid">Lunas</option>
                            </select>
                        </div>

                        <div className="flex gap-2 w-full md:w-auto">
                            <button 
                                type="button"
                                onClick={resetFilters}
                                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition-colors w-full md:w-auto"
                            >
                                Reset
                            </button>
                            <button 
                                type="submit"
                                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors w-full md:w-auto"
                            >
                                Cari
                            </button>
                        </div>
                    </form>
                </div>

                {/* ─── Invoices Table ─── */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-500">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3.5 font-bold">No. Invoice</th>
                                    <th className="px-6 py-3.5 font-bold">No. Surat Jalan</th>
                                    <th className="px-6 py-3.5 font-bold">Buyer</th>
                                    <th className="px-6 py-3.5 font-bold">Tgl Pengiriman</th>
                                    <th className="px-6 py-3.5 font-bold text-right">Nilai Tagihan</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Status Bayar</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {invoices.data.map((invoice) => (
                                    <tr key={invoice.id} className="hover:bg-slate-50/50">
                                        <td className="px-6 py-4 font-semibold text-slate-900 font-mono text-xs">{invoice.invoice_number}</td>
                                        <td className="px-6 py-4 text-xs font-mono">{invoice.do_number}</td>
                                        <td className="px-6 py-4 text-xs font-semibold text-slate-800">
                                            {invoice.buyer?.company || invoice.buyer?.name || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-xs">
                                            {new Date(invoice.delivery_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 text-right font-extrabold text-slate-955 tabular-nums">
                                            {formatCurrency(invoice.total_amount)}
                                        </td>

                                        <td className="px-6 py-4 text-center text-xs">
                                            {invoice.payment_status === 'paid' ? (
                                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                                                    Lunas
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/10">
                                                    Belum Bayar
                                                </span>
                                            )}
                                            {invoice.payment_status === 'paid' && invoice.paid_at && (
                                                <span className="block text-[9px] text-slate-400 mt-1">
                                                    Lunas: {new Date(invoice.paid_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-3">
                                                {invoice.payment_status === 'unpaid' && (
                                                    <button 
                                                        onClick={() => confirmPay(invoice)}
                                                        className="text-emerald-600 hover:text-emerald-800 text-xs font-bold"
                                                    >
                                                        Tandai Lunas
                                                    </button>
                                                )}
                                                {invoice.payment_status === 'paid' && (
                                                    <span className="text-[10px] text-emerald-600 font-bold">✓ Paid</span>
                                                )}
                                                <span className="text-slate-300">|</span>
                                                <Link 
                                                    href={route('po.delivery-orders.show', invoice.id) + '?back=finance'} 
                                                    className="text-indigo-600 hover:text-indigo-800 text-xs font-bold"
                                                >
                                                    Cetak/Detail
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {invoices.data.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="text-center py-12 text-slate-400 font-medium text-xs bg-slate-50/30">
                                            Tidak menemukan invoice pengiriman yang cocok.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                <SimplePagination links={invoices.links} />

                {/* ─── Modal Konfirmasi Pembayaran ─── */}
                <Modal show={showPayConfirm} onClose={() => setShowPayConfirm(false)} maxWidth="sm">
                    <div className="p-6 text-center">
                        <svg className="mx-auto mb-4 text-emerald-500 w-12 h-12" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                        </svg>
                        <h3 className="mb-2 text-base font-bold text-slate-900">Konfirmasi Pelunasan</h3>
                        <p className="text-xs text-slate-500 mb-6">
                            Apakah Anda yakin ingin menandai lunas invoice **{selectedDO?.invoice_number}**?<br/>
                            Tindakan ini akan otomatis mencatat kas masuk sejumlah **{formatCurrency(selectedDO?.total_amount || 0)}** ke buku kas utama.
                        </p>
                        <div className="flex justify-center gap-2">
                            <button 
                                onClick={() => setShowPayConfirm(false)}
                                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={handlePayInvoice}
                                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors"
                            >
                                Ya, Lunas
                            </button>
                        </div>
                    </div>
                </Modal>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
