import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState, useMemo, useEffect } from 'react';
import SimplePagination from '@/Components/SimplePagination';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';

/* ─── Icons ─── */
function IconClipboard({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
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

function IconEye({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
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

function IconPencil({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>);
}

function IconTrash({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>);
}

const STATUS_CONFIG = {
    draft: { label: 'Draft', class: 'bg-slate-100 text-slate-600 ring-slate-500/20', dot: 'bg-slate-400' },
    submitted: { label: 'Menunggu ACC', class: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500 animate-pulse' },
    revision: { label: 'Perlu Revisi', class: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500' },
    approved: { label: 'Disetujui', class: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
    in_production: { label: 'Produksi', class: 'bg-blue-50 text-blue-700 ring-blue-600/20', dot: 'bg-blue-500' },
    completed: { label: 'Selesai', class: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20', dot: 'bg-indigo-500' },
    cancelled: { label: 'Dibatalkan', class: 'bg-red-50 text-red-700 ring-red-600/20', dot: 'bg-red-500' },
};

function StatusBadge({ status }) {
    const c = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${c.class}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
            {c.label}
        </span>
    );
}

const TABS = [
    { id: 'all', label: 'Semua', status: '' },
    { id: 'draft', label: 'Draft', status: 'draft' },
    { id: 'submitted', label: 'Menunggu ACC', status: 'submitted' },
    { id: 'revision', label: 'Revisi', status: 'revision' },
    { id: 'approved', label: 'Disetujui', status: 'approved' },
    { id: 'in_production', label: 'Produksi', status: 'in_production' },
    { id: 'completed', label: 'Selesai', status: 'completed' },
    { id: 'cancelled', label: 'Dibatalkan', status: 'cancelled' }
];

export default function Index({ orders }) {
    const { auth } = usePage().props;
    const isSuperAdmin = auth.user?.role === 'super_admin';
    const isAtasan = auth.user?.role === 'atasan';

    const [search, setSearch] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [orderToDelete, setOrderToDelete] = useState(null);
    const itemsPerPage = 5;

    const filtered = useMemo(() => {
        if (!orders?.data) return [];
        let list = orders.data;
        const currentTabConfig = TABS.find(t => t.id === activeTab);
        if (currentTabConfig && currentTabConfig.status !== '') {
            list = list.filter(o => o.status === currentTabConfig.status);
        }
        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(o =>
                o.po_number?.toLowerCase().includes(q) ||
                o.buyer?.name?.toLowerCase().includes(q)
            );
        }
        if (startDate) {
            list = list.filter(o => new Date(o.order_date) >= new Date(startDate));
        }
        if (endDate) {
            list = list.filter(o => new Date(o.order_date) <= new Date(endDate));
        }
        return list;
    }, [orders, search, activeTab, startDate, endDate]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginatedOrders = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    useEffect(() => { setCurrentPage(1); }, [search, activeTab, startDate, endDate]);

    const formatCurrency = (amount, currency = 'IDR') => {
        if (currency === 'USD') {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount);
        }
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 4 }).format(amount);
    };

    return (
        <AuthenticatedLayout>
            <Head title="Daftar PO Buyer" />

            <PageContainer>

                    {/* Header */}
                    <PageHeader 
                        title="Daftar PO Buyer"
                        description="Kelola semua pesanan pembelian dari buyer dan dokumen SC/SPK/PI"
                        icon={IconClipboard}
                    >
                        {['super_admin', 'admin_po', 'atasan'].includes(auth.user?.role) && (
                            <Link
                                href={route('po.orders.create')}
                                className="inline-flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-white/30 active:scale-95"
                            >
                                <IconPlus className="h-4 w-4" />
                                Input PO Buyer
                            </Link>
                        )}
                    </PageHeader>

                    {/* Main PO Category Tabs */}
                    <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
                        <Link 
                            href={route('po.orders.index')} 
                            className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-indigo-600 text-white shadow-md shadow-indigo-200"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white">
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
                            className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600 shadow-sm"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" /></svg>
                            </span>
                            <span>PO Celup</span>
                        </Link>
                    </div>

                    {/* Table Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                        <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />

                        {/* Status Tabs + Search */}
                        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3 xl:flex-row xl:items-center flex-wrap">
                            <div className="flex flex-wrap items-center gap-1">
                                {TABS.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${activeTab === tab.id
                                            ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                            
                            <div className="hidden xl:block h-5 w-px bg-slate-200 mx-1" />

                            <div className="flex flex-wrap items-center gap-2">
                                <div className="flex items-center gap-2">
                                    <input 
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none transition-colors focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                                    />
                                    <span className="text-xs text-slate-400">-</span>
                                    <input 
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none transition-colors focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                                    />
                                </div>
                                {(startDate || endDate) && (
                                    <button
                                        onClick={() => { setStartDate(''); setEndDate(''); }}
                                        className="inline-flex h-8 items-center justify-center rounded-lg bg-rose-50 px-3 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 hover:text-rose-700"
                                        title="Reset Tanggal"
                                    >
                                        <svg className="mr-1.5 h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        Reset
                                    </button>
                                )}
                            </div>

                            <div className="relative xl:ml-auto w-full xl:w-auto">
                                    <IconSearch className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Cari PO / buyer..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-700 placeholder-slate-400 outline-none transition-colors focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100 sm:w-56"
                                    />
                                </div>
                            </div>

                            {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr className="bg-slate-100">
                                        <th className="whitespace-nowrap px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">No. PO</th>
                                        <th className="whitespace-nowrap px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Buyer</th>
                                        <th className="whitespace-nowrap px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Items</th>
                                        <th className="whitespace-nowrap px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Total</th>
                                        <th className="whitespace-nowrap px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Tanggal</th>
                                        <th className="whitespace-nowrap px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                                        <th className="whitespace-nowrap px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan="7" className="px-5 py-12 text-center">
                                                <div className="flex flex-col items-center gap-2">
                                                    <IconClipboard className="h-8 w-8 text-slate-300" />
                                                    <p className="text-sm text-slate-500">
                                                        {search || activeTab !== 'all' ? 'Tidak ditemukan' : 'Belum ada Purchase Order'}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    {paginatedOrders.map((order) => (
                                        <tr key={order.id} className="group transition-colors hover:bg-slate-50">
                                            <td className="whitespace-nowrap px-5 py-4 text-center">
                                                <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                                                    {order.po_number}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <p className="text-sm font-bold text-slate-800 text-center">{order.buyer?.company || '-'}</p>
                                                <p className="text-[11px] text-slate-500 text-center">{order.buyer?.name || ''}</p>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-center">
                                                <span className="text-sm font-semibold text-slate-700">{order.items?.length || 0}</span>
                                                <span className="ml-1 text-xs text-slate-400">item</span>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-center">
                                                <span className="text-sm font-extrabold tabular-nums text-slate-900">
                                                    {formatCurrency(order.total_amount, order.currency)}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-center">
                                                <span className="text-sm font-medium text-slate-700">
                                                    {new Date(order.order_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-center">
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Link
                                                        href={route('po.orders.show', order.id)}
                                                        className="inline-flex items-center rounded-lg bg-sky-50 p-1.5 text-sky-600 transition-all hover:bg-sky-100 hover:text-sky-700"
                                                        title="Detail"
                                                    >
                                                        <IconEye className="h-4 w-4" />
                                                    </Link>
                                                    {(order.status === 'draft' || order.status === 'submitted' || order.status === 'revision' || isSuperAdmin) && auth.user?.role !== 'atasan' && (
                                                        <Link
                                                            href={route('po.orders.edit', order.id)}
                                                            className="inline-flex items-center rounded-lg bg-amber-50 p-1.5 text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700"
                                                            title="Edit"
                                                        >
                                                            <IconPencil className="h-4 w-4" />
                                                        </Link>
                                                    )}
                                                    {(order.status === 'draft' || order.status === 'submitted' || isSuperAdmin) && auth.user?.role !== 'atasan' && (
                                                        <button
                                                            onClick={() => setOrderToDelete(order.id)}
                                                            className="inline-flex items-center rounded-lg bg-rose-50 p-1.5 text-rose-600 transition-all hover:bg-rose-100 hover:text-rose-700"
                                                            title="Hapus"
                                                        >
                                                            <IconTrash className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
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

            {/* Confirm Delete Modal */}
            <ConfirmActionModal
                isOpen={!!orderToDelete}
                onClose={() => setOrderToDelete(null)}
                title="Hapus PO"
                message="Yakin ingin menghapus PO ini? Data yang sudah dihapus tidak dapat dikembalikan."
                actionUrl={orderToDelete ? route('po.orders.destroy', orderToDelete) : ''}
                actionMethod="delete"
                actionText="Hapus PO"
                actionColor="rose"
                icon={<IconTrash className="w-6 h-6 text-rose-600" />}
            />
        </AuthenticatedLayout>
    );
}
