import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState, useEffect } from 'react';
import SimplePagination from '@/Components/SimplePagination';

function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconShield({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" /></svg>);
}
function IconEye({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>);
}
function IconSearch({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>);
}

export default function Index({ orders, filters, counts }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [type, setType] = useState(filters?.type || 'buyer');

    useEffect(() => {
        const timer = setTimeout(() => {
            if (search !== (filters?.search || '') || status !== (filters?.status || '') || type !== (filters?.type || 'buyer')) {
                router.get(route('approvals.index'), { search, status, type }, { preserveState: true, preserveScroll: true, replace: true });
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [search, status, type]);
    const formatCurrency = (amount, currency = 'IDR') => {
        if (currency === 'USD') {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount);
        }
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 4 }).format(amount);
    };

    return (
        <AuthenticatedLayout>
            <Head title="Persetujuan PO" />

            <PageContainer>

                <Link
                    href={route('dashboard')}
                    className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                >
                    <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Dashboard
                </Link>

                {/* Header */}
                <PageHeader
                    title="Persetujuan Purchase Order"
                    description={
                        <>Daftar PO yang menunggu persetujuan Anda · <span className="font-bold text-amber-300">{(counts?.buyer || 0) + (counts?.supplier || 0)}</span> total menunggu</>
                    }
                    icon={IconShield}
                />

                {/* Main Tab Switcher */}
                <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
                    <button 
                        onClick={() => setType('buyer')}
                        className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all shadow-sm ${type === 'buyer' ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600'}`}
                    >
                        <span className={`flex h-7 w-7 items-center justify-center rounded-full ${type === 'buyer' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" /></svg>
                        </span>
                        <span>Persetujuan PO Buyer</span>
                        {counts?.buyer > 0 && (
                            <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white">{counts.buyer}</span>
                        )}
                    </button>
                    <button 
                        onClick={() => setType('supplier')}
                        className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all shadow-sm ${type === 'supplier' ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600'}`}
                    >
                        <span className={`flex h-7 w-7 items-center justify-center rounded-full ${type === 'supplier' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25v5.25a.75.75 0 0 1-.75.75h-9a.75.75 0 0 1-.75-.75v-5.25a.75.75 0 0 1 .75-.75h9a.75.75 0 0 1 .75.75Z" /></svg>
                        </span>
                        <span>Persetujuan PO Supplier</span>
                        {counts?.supplier > 0 && (
                            <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white">{counts.supplier}</span>
                        )}
                    </button>
                </div>

                {/* Search & Filter */}
                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="relative flex-1 sm:max-w-xs">
                        <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder={type === 'buyer' ? "Cari No. PO atau Buyer..." : "Cari No. PO atau Supplier..."}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm shadow-sm outline-none transition-colors focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>
                    {type === 'buyer' && (
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm outline-none transition-colors focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:w-48"
                        >
                            <option value="">Semua Status</option>
                            <option value="submitted">Menunggu ACC</option>
                            <option value="revision_requested">Minta Revisi</option>
                        </select>
                    )}
                </div>

                {/* Cards / Table List */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                    <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />

                    {(!orders?.data || orders.data.length === 0) ? (
                        <div className="p-12 text-center">
                            <IconShield className="mx-auto h-12 w-12 text-slate-300" />
                            <p className="mt-4 text-sm font-semibold text-slate-500">Tidak ada PO yang menunggu persetujuan</p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/80">
                                            <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">PO Number</th>
                                            <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">{type === 'buyer' ? 'Buyer' : 'Supplier'}</th>
                                            <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Detail</th>
                                            <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Total</th>
                                            <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {orders.data.map((order) => (
                                            <tr key={order.id} className="group transition-colors hover:bg-slate-50">
                                                <td className="px-5 py-4 text-center">
                                                    <div className="flex flex-col items-center justify-center gap-1.5">
                                                        <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">{order.po_number || order.order_number}</span>
                                                        {order.status === 'revision_requested' ? (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                                                                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                                                                Minta Revisi
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
                                                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                                Menunggu ACC
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <p className="text-sm font-bold text-slate-800">{type === 'buyer' ? (order.buyer?.company || order.buyer?.name) : (order.supplier?.name || '-')}</p>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <p className="text-xs font-semibold text-slate-600">{order.items?.length || 0} item</p>
                                                    <p className="text-xs text-slate-400">Oleh {order.creator?.name}</p>
                                                    <p className="text-[10px] text-slate-400">{(order.submitted_at || order.created_at) && new Date(order.submitted_at || order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <p className="text-sm font-extrabold tabular-nums text-indigo-600">{formatCurrency(order.total_amount || 0, order.currency || 'IDR')}</p>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <Link
                                                        href={type === 'buyer' ? route('approvals.show', order.id) : route('po.outgoing-orders.show', order.id)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-amber-200 transition-all hover:shadow-lg hover:-translate-y-0.5"
                                                    >
                                                        <IconEye className="h-4 w-4" />
                                                        Review
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {orders.last_page > 1 && (
                                <div className="border-t border-slate-100 p-4">
                                    <SimplePagination
                                        currentPage={orders.current_page}
                                        totalPages={orders.last_page}
                                        onPageChange={(page) => router.get(route('approvals.index'), { search, status, type, page }, { preserveScroll: true })}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
