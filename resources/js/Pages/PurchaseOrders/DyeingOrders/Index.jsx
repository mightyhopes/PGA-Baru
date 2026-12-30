import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState, useMemo, useEffect } from 'react';
import SimplePagination from '@/Components/SimplePagination';
import Modal from '@/Components/Modal';
import StatCard from '@/Components/StatCard';

/* ─── SVG Icons ─── */
function IconBeaker({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" /></svg>);
}
function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconPlus({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>);
}
function IconSearch({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>);
}
function IconEye({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>);
}
function IconCheck({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>);
}
function IconPencil({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" /></svg>);
}
function IconTrash({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>);
}
function IconXMark({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>);
}

/* ─── Status Badge ─── */
const STATUS_CONFIG = {
    draft: { label: 'Draf', cls: 'bg-slate-50 text-slate-700 ring-slate-500/20 border border-slate-200', dot: 'bg-slate-500' },
    sent: { label: 'Dalam Proses', cls: 'bg-amber-50 text-amber-700 ring-amber-500/20 border border-amber-200', dot: 'bg-amber-500 animate-pulse' },
    completed: { label: 'Selesai', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-500/20 border border-emerald-200', dot: 'bg-emerald-500' },
    cancelled: { label: 'Dibatalkan', cls: 'bg-rose-50 text-rose-700 ring-rose-500/20 border border-rose-200', dot: 'bg-rose-500' },
};
function StatusBadge({ status }) {
    const c = STATUS_CONFIG[status] || STATUS_CONFIG.sent;
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${c.cls}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
            {c.label}
        </span>
    );
}

/* ─── Tabs ─── */
const TABS = [
    { key: 'all', label: 'Semua' },
    { key: 'draft', label: 'Draf' },
    { key: 'sent', label: 'Dalam Proses' },
    { key: 'completed', label: 'Selesai' },
    { key: 'cancelled', label: 'Batal' },
];

export default function Index({ orders }) {
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [expandedRow, setExpandedRow] = useState(null);
    const itemsPerPage = 5;

    const { auth } = usePage().props;
    const userRole = auth.user.role;
    const isSuperAdmin = userRole === 'super_admin';
    const canManage = ['super_admin', 'admin_po', 'atasan'].includes(userRole);
    const canReceive = ['super_admin', 'admin_gudang', 'atasan'].includes(userRole);

    const [deleteOrder, setDeleteOrder] = useState(null);
    const openDeleteModal = (order) => setDeleteOrder(order);
    const closeDeleteModal = () => setDeleteOrder(null);
    const confirmDelete = () => {
        if (deleteOrder) {
            router.delete(route('po.dyeing-orders.destroy', deleteOrder.id), {
                onSuccess: () => closeDeleteModal(),
            });
        }
    };

    const [cancelOrder, setCancelOrder] = useState(null);
    const [cancelReason, setCancelReason] = useState('');
    const [isCancelling, setIsCancelling] = useState(false);
    
    const openCancelModal = (order) => {
        setCancelOrder(order);
        setCancelReason('');
    };
    const closeCancelModal = () => {
        setCancelOrder(null);
        setCancelReason('');
    };
    const submitCancel = () => {
        if (cancelOrder && cancelReason.length >= 5) {
            setIsCancelling(true);
            router.post(route('po.dyeing-orders.cancel', cancelOrder.id), {
                cancel_reason: cancelReason
            }, {
                onSuccess: () => {
                    closeCancelModal();
                    setIsCancelling(false);
                },
                onError: () => setIsCancelling(false)
            });
        }
    };

    const filtered = useMemo(() => {
        if (!orders?.data) return [];
        let list = orders.data;
        if (activeTab !== 'all') list = list.filter(o => o.status === activeTab);
        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(o =>
                o.dyeing_number?.toLowerCase().includes(q) ||
                o.purchase_order?.po_number?.toLowerCase().includes(q) ||
                o.items?.some(i => i.material?.name?.toLowerCase().includes(q)) ||
                o.items?.some(i => i.target_color?.toLowerCase().includes(q)) ||
                o.supplier?.name?.toLowerCase().includes(q)
            );
        }
        return list;
    }, [orders, search, activeTab]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginatedOrders = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    useEffect(() => { setCurrentPage(1); }, [search, activeTab]);

    const sentCount = useMemo(() => (orders?.data || []).filter(o => o.status === 'sent').length, [orders]);
    const completedCount = useMemo(() => (orders?.data || []).filter(o => o.status === 'completed').length, [orders]);

    return (
        <AuthenticatedLayout>
            <Head title="Daftar PO Celup" />

            <PageContainer>

                    {/* Back Button Removed for Unified Tab Interface */}

                    {/* Header + CTA */}
                    <PageHeader 
                        title="Daftar PO Celup"
                        description="Kelola pengiriman bahan ke PT celup dan penerimaan hasil maklon"
                        icon={IconBeaker}
                    >
                        {['super_admin', 'admin_po', 'atasan'].includes(auth.user?.role) && (
                            <Link
                                href={route('po.dyeing-orders.create')}
                                className="inline-flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-white/30 active:scale-95"
                            >
                                <IconPlus className="h-4 w-4" />
                                Buat Proses Celup
                            </Link>
                        )}
                    </PageHeader>

                    {/* Main PO Category Tabs */}
                    <div className="mb-6 flex flex-wrap items-center justify-center gap-3 mt-8">
                        <Link 
                            href={route('po.orders.index')} 
                            className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600 shadow-sm"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" /></svg>
                            </span>
                            <span>PO Buyer</span>
                        </Link>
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
                            href={route('po.dyeing-orders.index')} 
                            className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-indigo-600 text-white shadow-md shadow-indigo-200"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" /></svg>
                            </span>
                            <span>PO Celup</span>
                        </Link>
                    </div>

                    {/* Mini Stats */}
                    <div className="mb-6 grid grid-cols-3 gap-3">
                        <StatCard
                            title="Total"
                            value={orders?.data?.length || 0}
                            accentFrom="from-slate-500"
                            accentTo="to-slate-600"
                        />
                        <StatCard
                            title="Dalam Proses"
                            value={sentCount}
                            accentFrom="from-amber-400"
                            accentTo="to-orange-500"
                        />
                        <StatCard
                            title="Selesai"
                            value={completedCount}
                            accentFrom="from-emerald-400"
                            accentTo="to-teal-500"
                        />
                    </div>

                    {/* Table Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />

                        {/* Toolbar */}
                        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5">
                                {TABS.filter(tab => !(userRole === 'admin_gudang' && tab.key === 'draft')).map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${activeTab === tab.key
                                                ? 'bg-white text-slate-900 shadow-sm'
                                                : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                            <div className="relative">
                                <IconSearch className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Cari nomor, material, supplier..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-700 placeholder-slate-400 outline-none transition-all focus:border-amber-300 focus:bg-white focus:ring-2 focus:ring-amber-100 sm:w-64"
                                />
                            </div>
                        </div>

                        {/* Card List Container */}
                        <div className="p-5 bg-slate-50/50 space-y-4">
                            {filtered.length === 0 ? (
                                <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-sm">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
                                        <IconBeaker className="h-6 w-6 text-slate-300" />
                                    </div>
                                    <p className="mt-3 text-sm font-semibold text-slate-500">
                                        {search || activeTab !== 'all' ? 'Tidak ada data yang cocok' : 'Belum ada proses celup'}
                                    </p>
                                </div>
                            ) : (
                                paginatedOrders.map((order) => {
                                    const items = order.items || [];
                                    const totalQty = items.reduce((s, i) => s + Number(i.qty_sent), 0);
                                    const isExpanded = expandedRow === order.id;
                                    const firstItem = items[0];

                                    return (
                                        <div 
                                            key={order.id}
                                            className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 xl:gap-6"
                                        >
                                            {/* Left Section: PO & Supplier Info */}
                                            <div className="flex flex-col gap-2.5 shrink-0 xl:min-w-[220px]">
                                                {/* Header row on mobile (PO Number & Status side-by-side) */}
                                                <div className="flex items-center justify-between w-full xl:w-auto">
                                                    <div className="flex flex-col gap-1 shrink-0">
                                                        <span className="inline-flex rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1 font-mono text-xs font-bold text-indigo-700 w-fit">
                                                            {order.dyeing_number}
                                                        </span>
                                                        {order.purchase_order && (
                                                            <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded w-fit" title="Referensi PO Customer">
                                                                Ref: {order.purchase_order.po_number}
                                                            </span>
                                                        )}
                                                        {order.sub_orders && order.sub_orders.length > 0 && (
                                                            <span className="mt-0.5 rounded-full bg-rose-50 border border-rose-100 px-2 py-0.5 text-[9px] font-bold text-rose-600 w-fit">
                                                                Sub-PO: {order.sub_orders.length}
                                                            </span>
                                                        )}
                                                    </div>
                                                    
                                                    {/* Status Badge at the top on Mobile */}
                                                    <div className="xl:hidden">
                                                        <StatusBadge status={order.status} />
                                                    </div>
                                                </div>
                                                
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider hidden xl:inline">Mitra Maklon Celup</span>
                                                    <span className="text-sm font-black text-slate-800 tracking-tight mt-0.5">{order.supplier?.name || '-'}</span>
                                                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider inline xl:hidden mt-0.5">Mitra Maklon Celup</span>
                                                </div>
                                            </div>

                                            {/* Middle Section: Items details */}
                                            <div className="flex-1 flex flex-col gap-2 border-t border-slate-100/70 pt-3 xl:border-t-0 xl:pt-0">
                                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Item &amp; Target Warna</span>
                                                <div className="space-y-2">
                                                    {/* First Item */}
                                                    {firstItem && (
                                                        <div className="flex flex-wrap items-center gap-2 text-xs">
                                                            <span className="font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/50">{firstItem.material?.name}</span>
                                                            <span className="text-slate-300">→</span>
                                                            <span className="inline-flex items-center rounded-lg bg-violet-50 border border-violet-100 px-2.5 py-1 text-xs font-extrabold text-violet-700">
                                                                {firstItem.target_color}
                                                            </span>
                                                            {firstItem.target_style && firstItem.target_style !== '-' && (
                                                                <span className="inline-flex items-center rounded-lg bg-amber-50 border border-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700">
                                                                    Style: {firstItem.target_style}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* Expanded Items */}
                                                    {isExpanded && items.slice(1).map((item, idx) => (
                                                        <div key={idx} className="flex flex-wrap items-center gap-2 text-xs pt-1.5 border-t border-slate-50 animate-in fade-in duration-200">
                                                            <span className="font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/50">{item.material?.name}</span>
                                                            <span className="text-slate-300">→</span>
                                                            <span className="inline-flex items-center rounded-lg bg-violet-50 border border-violet-100 px-2.5 py-1 text-xs font-extrabold text-violet-700">
                                                                {item.target_color}
                                                            </span>
                                                            {item.target_style && item.target_style !== '-' && (
                                                                <span className="inline-flex items-center rounded-lg bg-amber-50 border border-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700">
                                                                    Style: {item.target_style}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))}

                                                    {/* Toggle button */}
                                                    {items.length > 1 && (
                                                        <button
                                                            onClick={() => setExpandedRow(isExpanded ? null : order.id)}
                                                            className="inline-flex items-center gap-1 text-[10px] font-black text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100/70 border border-amber-200/50 rounded-full px-3 py-1 transition-all shadow-sm w-fit"
                                                        >
                                                            {isExpanded ? 'Tutup Detail' : `+${items.length - 1} item lainnya`}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Metrics Section: Qty & Date */}
                                            <div className="flex flex-row xl:flex-col items-center xl:items-start justify-between xl:justify-center gap-4 xl:gap-3 border-t border-slate-100/70 pt-3 xl:border-t-0 xl:pt-0 shrink-0 xl:min-w-[120px]">
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Total Qty</span>
                                                    <div className="flex items-baseline gap-1 mt-0.5">
                                                        <span className="text-xl font-black text-slate-900 tabular-nums">{totalQty.toLocaleString('id-ID')}</span>
                                                        <span className="text-xs text-slate-400 font-bold uppercase">kg</span>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col items-end xl:items-start">
                                                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Tgl Kirim</span>
                                                    <span className="text-sm font-black text-slate-700 mt-0.5">
                                                        {order.sent_date ? new Date(order.sent_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Status & Actions Section */}
                                            <div className="flex xl:flex-col items-center xl:items-end xl:justify-end gap-3 border-t border-slate-100/70 pt-3 xl:border-t-0 xl:pt-0 shrink-0 xl:min-w-[180px] w-full xl:w-auto">
                                                {/* Status Badge is shown here ONLY on Desktop */}
                                                <div className="hidden xl:flex flex-col items-end gap-1">
                                                    <StatusBadge status={order.status} />
                                                </div>

                                                <div className="flex items-center justify-end gap-2 w-full xl:w-auto">
                                                    {order.status === 'sent' && canReceive && (
                                                        <Link
                                                            href={route('warehouse.dyeing-orders.receive.create', order.id)}
                                                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-100 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all"
                                                            title="Terima Hasil Celup"
                                                        >
                                                            <IconCheck className="h-3.5 w-3.5" />
                                                            <span>Penerimaan</span>
                                                        </Link>
                                                    )}
                                                    <div className="flex items-center gap-1">
                                                        <Link
                                                            href={route('po.dyeing-orders.show', order.id)}
                                                            className="inline-flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-slate-600 transition-all hover:bg-sky-50 hover:text-sky-600 hover:border-sky-200 shadow-sm"
                                                            title="Lihat Detail"
                                                        >
                                                            <IconEye className="h-4 w-4" />
                                                        </Link>
                                                        {canManage && (
                                                            <>
                                                                <Link
                                                                    href={route('po.dyeing-orders.edit', order.id)}
                                                                    className="inline-flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-slate-600 transition-all hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 shadow-sm"
                                                                    title="Edit"
                                                                >
                                                                    <IconPencil className="h-4 w-4" />
                                                                </Link>
                                                                {order.status === 'sent' && !order.receipts?.length && (
                                                                    <button
                                                                        onClick={() => openCancelModal(order)}
                                                                        className="inline-flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-slate-600 transition-all hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 shadow-sm"
                                                                        title="Batalkan PO"
                                                                    >
                                                                        <IconXMark className="h-4 w-4" />
                                                                    </button>
                                                                )}
                                                                {order.status !== 'sent' && order.status !== 'completed' && (
                                                                    <button
                                                                        onClick={() => openDeleteModal(order)}
                                                                        className="inline-flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-slate-600 transition-all hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 shadow-sm"
                                                                        title="Hapus"
                                                                    >
                                                                        <IconTrash className="h-4 w-4" />
                                                                    </button>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Pagination */}
                        <SimplePagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            totalItems={filtered.length}
                        />
                    </div>
            </PageContainer>

            {/* Delete Modal */}
            <Modal show={!!deleteOrder} onClose={closeDeleteModal} maxWidth="md">
                {deleteOrder && (
                    <div className="p-6 text-center text-slate-800">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100">
                            <IconTrash className="h-7 w-7 text-rose-600" />
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-slate-900">Konfirmasi Penghapusan</h3>
                        <p className="mt-2 text-sm text-slate-600">
                            Yakin ingin menghapus order celup <span className="font-bold text-slate-900">{deleteOrder.dyeing_number}</span>?
                        </p>
                        <div className="mt-4 rounded-xl bg-rose-50 p-3 text-left ring-1 ring-inset ring-rose-200/60">
                            <p className="text-xs font-semibold text-rose-700">Peringatan (Super Admin):</p>
                            <p className="mt-1 text-xs text-rose-600">Menghapus data ini akan membatalkan semua mutasi stok terkait secara otomatis.</p>
                        </div>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                            <button type="button" onClick={closeDeleteModal} className="w-full rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 sm:w-auto">Batal</button>
                            <button type="button" onClick={confirmDelete} className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition-all hover:shadow-lg sm:w-auto">Ya, Hapus Data</button>
                        </div>
                    </div>
                )}
            </Modal>
            {/* Cancel Modal */}
            <Modal show={!!cancelOrder} onClose={closeCancelModal} maxWidth="md">
                {cancelOrder && (
                    <div className="p-6 text-center text-slate-800">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100">
                            <IconXMark className="h-7 w-7 text-rose-600" />
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-slate-900">Konfirmasi Pembatalan PO Celup</h3>
                        <p className="mt-2 text-sm text-slate-600">
                            Yakin ingin membatalkan PO Celup <span className="font-bold text-slate-900">{cancelOrder.dyeing_number}</span>?
                        </p>
                        <div className="mt-4 text-left">
                            <label className="mb-2 block text-sm font-semibold text-slate-700">Alasan Batal <span className="text-rose-500">*</span></label>
                            <textarea
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                                rows="3"
                                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-rose-500 focus:ring-rose-500"
                                placeholder="Tulis alasan kenapa PO ini dibatalkan (min. 5 karakter)..."
                            />
                            {cancelReason.length > 0 && cancelReason.length < 5 && (
                                <p className="mt-1 text-xs text-rose-600">Alasan minimal 5 karakter.</p>
                            )}
                        </div>
                        <div className="mt-4 rounded-xl bg-rose-50 p-3 text-left ring-1 ring-inset ring-rose-200/60">
                            <p className="text-xs font-semibold text-rose-700">Peringatan:</p>
                            <p className="mt-1 text-xs text-rose-600">Membatalkan PO Celup akan mengembalikan semua stok bahan aslinya ke gudang dan status PO menjadi "Dibatalkan". Proses ini tidak dapat di-undo.</p>
                        </div>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                            <button type="button" onClick={closeCancelModal} disabled={isCancelling} className="w-full rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 sm:w-auto disabled:opacity-50">Tutup</button>
                            <button type="button" onClick={submitCancel} disabled={cancelReason.length < 5 || isCancelling} className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition-all hover:shadow-lg sm:w-auto disabled:opacity-50 disabled:hover:shadow-md disabled:cursor-not-allowed">
                                {isCancelling ? 'Membatalkan...' : 'Ya, Batalkan PO Celup'}
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
