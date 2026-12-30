import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import SimplePagination from '@/Components/SimplePagination';
import Modal from '@/Components/Modal';

function IconDyeing({ className = 'w-6 h-6' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" />
        </svg>
    );
}
function IconEye({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>);
}
function IconCheck({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>);
}

export default function DyeingOrders({ auth, dyeingOrders, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [paymentStatus, setPaymentStatus] = useState(filters.payment_status || '');
    
    // Modal states
    const [showPayConfirm, setShowPayConfirm] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('finance.dyeing-orders.index'), { search, payment_status: paymentStatus }, { preserveState: true });
    };

    const resetFilters = () => {
        setSearch('');
        setPaymentStatus('');
        router.get(route('finance.dyeing-orders.index'), {});
    };

    const confirmPay = (order) => {
        setSelectedOrder(order);
        setShowPayConfirm(true);
    };

    const handlePayOrder = () => {
        if (selectedOrder) {
            router.post(route('finance.dyeing-orders.pay', selectedOrder.id), {}, {
                onSuccess: () => setShowPayConfirm(false)
            });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Rekap Tagihan Celup Maklon" />
            
            <PageContainer>
                <PageHeader 
                    title="Rekap Tagihan Celup Maklon" 
                    description="Pantau pengeluaran biaya jasa celup benang ke supplier maklon celup, periksa status pembayaran, dan catat kas keluar otomatis."
                    icon={IconDyeing}
                    colorFrom="from-rose-600"
                    colorTo="to-purple-700"
                />

                {/* Main PO Category Tabs */}
                <div className="mb-6 flex flex-wrap items-center justify-center gap-3 mt-8">
                    <Link 
                        href={route('po.outgoing-orders.index')} 
                        className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600 shadow-sm"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25v5.25a.75.75 0 0 1-.75.75h-9a.75.75 0 0 1-.75-.75v-5.25a.75.75 0 0 1 .75-.75h9a.75.75 0 0 1 .75.75Z" /></svg>
                        </span>
                        <span>PO Supplier</span>
                    </Link>
                    <Link 
                        href={route('finance.dyeing-orders.index')} 
                        className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-indigo-600 text-white shadow-md shadow-indigo-200"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white">
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" /></svg>
                        </span>
                        <span>PO Celup</span>
                    </Link>
                </div>

                {/* ─── Search & Filters ─── */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-6">
                    <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 space-y-1 w-full">
                            <label className="text-xs font-bold text-slate-500 uppercase">Cari PO Celup</label>
                            <input 
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Cari No. PO Celup atau nama Supplier..."
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        <div className="w-full md:w-48 space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Status Bayar</label>
                            <select 
                                value={paymentStatus}
                                onChange={e => setPaymentStatus(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">Semua Status</option>
                                <option value="unpaid">Belum Lunas</option>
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

                {/* ─── Dyeing Orders Table ─── */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-center text-slate-500">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3.5 font-bold text-center">No. PO Celup</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Supplier Celup</th>
                                    <th className="px-6 py-3.5 font-bold text-center">No. PO Referensi</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Tgl Kirim Celup</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Total Tagihan</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Status Bayar</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {dyeingOrders.data.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-900 font-mono text-xs text-center">{order.dyeing_number}</td>
                                        <td className="px-6 py-4 text-xs font-semibold text-slate-800 text-center">
                                            {order.supplier?.name || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-mono text-center">
                                            {order.purchase_order?.po_number || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-center">
                                            {order.sent_date ? new Date(order.sent_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-center font-extrabold text-slate-900 tabular-nums">
                                            {formatCurrency(order.total_amount)}
                                        </td>
                                        <td className="px-6 py-4 text-center text-xs">
                                            {order.payment_status === 'paid' ? (
                                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                                                    Lunas
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/10">
                                                    Belum Lunas
                                                </span>
                                            )}
                                            {order.payment_status === 'paid' && order.paid_at && (
                                                <span className="block text-[9px] text-slate-400 mt-1">
                                                    Lunas: {new Date(order.paid_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <Link 
                                                    href={route('finance.dyeing-orders.show', order.id)} 
                                                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition-colors hover:bg-indigo-100 hover:text-indigo-800"
                                                    title="Detail PO Celup"
                                                >
                                                    <IconEye className="h-4 w-4" />
                                                </Link>
                                                {order.payment_status === 'unpaid' && (
                                                    <button 
                                                        onClick={() => confirmPay(order)}
                                                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition-colors hover:bg-emerald-100 hover:text-emerald-800"
                                                        title="Tandai Lunas"
                                                    >
                                                        <IconCheck className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {dyeingOrders.data.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="text-center py-12 text-slate-400 font-medium text-xs bg-slate-50/30">
                                            Tidak menemukan PO Celup yang cocok.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                <SimplePagination links={dyeingOrders.links} />

                {/* ─── Modal Konfirmasi Pembayaran Tagihan Celup ─── */}
                <Modal show={showPayConfirm} onClose={() => setShowPayConfirm(false)} maxWidth="sm">
                    <div className="p-6 text-center">
                        <svg className="mx-auto mb-4 text-emerald-500 w-12 h-12" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                        </svg>
                        <h3 className="mb-2 text-base font-bold text-slate-900">Konfirmasi Pembayaran Jasa</h3>
                        <p className="text-xs text-slate-500 mb-6">
                            Apakah Anda yakin ingin melunasi tagihan maklon celup **{selectedOrder?.dyeing_number}**?<br/>
                            Tindakan ini akan otomatis mencatat kas keluar sejumlah **{formatCurrency(selectedOrder?.total_amount || 0)}** ke buku kas utama.
                        </p>
                        <div className="flex justify-center gap-2">
                            <button 
                                onClick={() => setShowPayConfirm(false)}
                                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={handlePayOrder}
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
