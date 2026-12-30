import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState } from 'react';
import SimplePagination from '@/Components/SimplePagination';
import Modal from '@/Components/Modal';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';

/* ─── SVG Icons ─── */
function IconDocument({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>);
}
function IconPlus({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>);
}
function IconSearch({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>);
}
function IconTrash({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>);
}
function IconEye({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>);
}
function IconPencil({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" /></svg>);
}

export default function Index({ orders, filters }) {
    const { auth } = usePage().props;
    const userRole = auth.user.role;
    const canManage = ['super_admin', 'admin_po', 'atasan'].includes(userRole);
    const canPay = ['super_admin', 'finance', 'atasan'].includes(userRole);

    const [search, setSearch] = useState(filters.search || '');
    const [paymentStatus, setPaymentStatus] = useState(filters.payment_status || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [deleteOrder, setDeleteOrder] = useState(null);
    const [confirmPayOrder, setConfirmPayOrder] = useState(null);
    const [confirmApproveOrder, setConfirmApproveOrder] = useState(null);

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('po.outgoing-orders.index'), { search, payment_status: paymentStatus, start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    const handleStatusChange = (status) => {
        setPaymentStatus(status);
        router.get(route('po.outgoing-orders.index'), { search, payment_status: status, start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    const handleDateFilter = (type, value) => {
        const newStartDate = type === 'start' ? value : startDate;
        const newEndDate = type === 'end' ? value : endDate;
        if (type === 'start') setStartDate(value);
        if (type === 'end') setEndDate(value);
        router.get(route('po.outgoing-orders.index'), { search, payment_status: paymentStatus, start_date: newStartDate, end_date: newEndDate }, { preserveState: true });
    };

    const resetDateFilter = () => {
        setStartDate('');
        setEndDate('');
        router.get(route('po.outgoing-orders.index'), { search, payment_status: paymentStatus }, { preserveState: true });
    };

    const confirmDelete = () => {
        if (deleteOrder) {
            router.delete(route('po.outgoing-orders.destroy', deleteOrder.id), {
                onSuccess: () => setDeleteOrder(null),
            });
        }
    };

    const formatCurrency = (amount, currency = 'IDR') => {
        return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'id-ID', {
            style: 'currency',
            currency: currency || 'IDR',
            minimumFractionDigits: currency === 'USD' ? 2 : 0
        }).format(amount);
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Daftar PO Supplier" />

            <PageContainer>
                <PageHeader
                    title="Daftar PO Supplier"
                    description="Kelola pesanan pembelian ke supplier untuk bahan baku (yarn, spandex, latex) dan perlengkapan logistik."
                    icon={IconDocument}
                >
                    {['super_admin', 'admin_po', 'atasan'].includes(auth.user?.role) && (
                        <Link
                            href={route('po.outgoing-orders.create')}
                            className="inline-flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-white/30 active:scale-95"
                        >
                            <IconPlus className="h-4 w-4" />
                            Input PO Supplier
                        </Link>
                    )}
                </PageHeader>

                {/* Main PO Category Tabs */}
                <div className="mb-6 flex flex-wrap items-center justify-center gap-3 mt-8">
                    {auth.user?.role !== 'finance' && (
                        <Link 
                            href={route('po.orders.index')} 
                            className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600 shadow-sm"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" /></svg>
                            </span>
                            <span>PO Buyer</span>
                        </Link>
                    )}
                    <Link 
                        href={route('po.outgoing-orders.index')} 
                        className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-indigo-600 text-white shadow-md shadow-indigo-200"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white">
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25v5.25a.75.75 0 0 1-.75.75h-9a.75.75 0 0 1-.75-.75v-5.25a.75.75 0 0 1 .75-.75h9a.75.75 0 0 1 .75.75Z" /></svg>
                        </span>
                        <span>PO Supplier</span>
                    </Link>
                    <Link 
                        href={auth.user?.role === 'finance' ? route('finance.dyeing-orders.index') : route('po.dyeing-orders.index')} 
                        className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600 shadow-sm"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" /></svg>
                        </span>
                        <span>PO Celup</span>
                    </Link>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                    <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />

                    {/* Filter and Search Bar */}
                    <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={paymentStatus}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                className="rounded-xl border-slate-200 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            >
                                <option value="">Semua Status Bayar</option>
                                <option value="unpaid">Belum Lunas</option>
                                <option value="paid">Lunas</option>
                            </select>

                            <div className="hidden sm:block h-5 w-px bg-slate-200 mx-1" />

                            <div className="flex items-center gap-2">
                                <input 
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => handleDateFilter('start', e.target.value)}
                                    className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-sm"
                                />
                                <span className="text-xs text-slate-400">-</span>
                                <input 
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => handleDateFilter('end', e.target.value)}
                                    className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-sm"
                                />
                            </div>
                            {(startDate || endDate) && (
                                <button
                                    onClick={resetDateFilter}
                                    className="inline-flex h-9 items-center justify-center rounded-xl bg-rose-50 px-3 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 hover:text-rose-700"
                                    title="Reset Tanggal"
                                >
                                    <svg className="mr-1.5 h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                    Reset
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSearch} className="relative w-full max-w-md sm:ml-auto">
                            <input
                                type="text"
                                placeholder="Cari No. PO Supplier atau nama Supplier..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-xl border-slate-200 pl-10 pr-4 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            />
                            <button type="submit" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors">
                                <IconSearch className="h-4 w-4" />
                            </button>
                        </form>
                    </div>

                    {/* Table View */}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] border-collapse text-left text-xs text-slate-700">
                            <thead className="bg-slate-55 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5 font-bold">No. PO Supplier</th>
                                    <th className="px-6 py-3.5 font-bold">Supplier</th>
                                    <th className="px-6 py-3.5 font-bold">Tanggal PO</th>
                                    <th className="px-6 py-3.5 font-bold">Term of Payment</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Status Pemenuhan</th>
                                    <th className="px-6 py-3.5 font-bold text-right">Total Belanja</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Status Bayar</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {orders.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-slate-400">
                                                <IconDocument className="mb-3 h-12 w-12 text-slate-300" />
                                                <p className="text-sm font-medium">Tidak ada data PO Supplier ditemukan.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    orders.data.map((order) => (
                                        <tr key={order.id} className={`hover:bg-slate-50/50 ${order.parent_id ? 'bg-slate-50 border-l-4 border-l-indigo-300' : ''}`}>
                                            <td className="px-6 py-4 font-semibold text-slate-900 font-mono text-xs">
                                                {order.parent_id ? (
                                                    <div className="flex items-center gap-2 text-indigo-600 pl-4">
                                                        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
                                                        {order.order_number}
                                                    </div>
                                                ) : (
                                                    order.order_number
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-xs font-semibold text-slate-800">
                                                {order.supplier?.name || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-xs">
                                                {formatDate(order.order_date)}
                                            </td>
                                            <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                                                {order.term_of_payment || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 text-center text-xs">
                                                {order.status === 'completed' && (
                                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">Selesai</span>
                                                )}
                                                {order.status === 'partial' && (
                                                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/10">Parsial</span>
                                                )}
                                                {order.status === 'approved' && (
                                                    <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 ring-1 ring-inset ring-sky-600/10">Belum Terima</span>
                                                )}
                                                {order.status === 'draft' && (
                                                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/10">Menunggu ACC</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right font-extrabold text-slate-950 tabular-nums">
                                                {formatCurrency(order.total_amount, order.currency)}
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
                                                        Lunas: {formatDate(order.paid_at)}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Link
                                                        href={route('po.outgoing-orders.show', order.id)}
                                                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition-colors hover:bg-indigo-100 hover:text-indigo-800"
                                                        title="Detail"
                                                    >
                                                        <IconEye className="h-4 w-4" />
                                                    </Link>
                                                    {canPay && order.payment_status !== 'paid' && order.status !== 'draft' && (
                                                        <button
                                                            onClick={() => setConfirmPayOrder(order)}
                                                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition-colors hover:bg-emerald-100 hover:text-emerald-800"
                                                            title="Tandai Lunas (Bayar)"
                                                        >
                                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                    {canManage && order.status === 'draft' && (
                                                        <button
                                                            onClick={() => setConfirmApproveOrder(order)}
                                                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition-colors hover:bg-emerald-100 hover:text-emerald-800"
                                                            title="Setujui PO"
                                                        >
                                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                                                        </button>
                                                    )}
                                                    {canManage && order.payment_status !== 'paid' && order.status === 'draft' && (
                                                        <>
                                                            <Link
                                                                href={route('po.outgoing-orders.edit', order.id)}
                                                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition-colors hover:bg-amber-100 hover:text-amber-800"
                                                                title="Edit"
                                                            >
                                                                <IconPencil className="h-4 w-4" />
                                                            </Link>
                                                            <button
                                                                onClick={() => setDeleteOrder(order)}
                                                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100 hover:text-rose-800"
                                                                title="Hapus"
                                                            >
                                                                <IconTrash className="h-4 w-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <SimplePagination links={orders.links} currentPage={orders.current_page} lastPage={orders.last_page} />
                </div>
            </PageContainer>

            {/* Modal Konfirmasi Hapus */}
            <Modal show={!!deleteOrder} onClose={() => setDeleteOrder(null)} maxWidth="sm">
                <div className="p-6">
                    <h3 className="text-base font-bold text-slate-900">Konfirmasi Hapus PO Supplier</h3>
                    <div className="mt-2 text-sm text-slate-500">
                        Apakah Anda yakin ingin menghapus PO Supplier <span className="font-semibold text-slate-700">#{deleteOrder?.order_number}</span>? Tindakan ini tidak dapat dibatalkan.
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setDeleteOrder(null)}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-sm transition-all hover:bg-slate-50 active:scale-95"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={confirmDelete}
                            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-200 transition-all hover:bg-rose-700 active:scale-95"
                        >
                            Hapus
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Modal Konfirmasi Pembayaran */}
            <ConfirmActionModal
                isOpen={!!confirmPayOrder}
                onClose={() => setConfirmPayOrder(null)}
                title="Tandai Lunas Tagihan"
                message="Tandai tagihan PO Supplier ini sebagai Lunas?"
                actionUrl={confirmPayOrder ? route('po.outgoing-orders.pay', confirmPayOrder.id) : ''}
                actionMethod="post"
                actionText="Ya, Lunas"
                actionColor="emerald"
            />

            {/* Modal Konfirmasi Setujui */}
            <ConfirmActionModal
                isOpen={!!confirmApproveOrder}
                onClose={() => setConfirmApproveOrder(null)}
                title="Setujui PO Supplier"
                message="Setujui PO ini? PO akan aktif dan siap diterima gudang."
                actionUrl={confirmApproveOrder ? route('po.outgoing-orders.approve', confirmApproveOrder.id) : ''}
                actionMethod="post"
                actionText="Setujui"
                actionColor="indigo"
            />
        </AuthenticatedLayout>
    );
}
