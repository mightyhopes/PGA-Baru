import React, { useState, useMemo, useEffect, useRef } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import SimplePagination from '@/Components/SimplePagination';
import DeliveryTracker from '@/Components/DeliveryTracker';
import StatCard from '@/Components/StatCard';

// ─── Inline SVG Icons ─────────────────────────────────────────────────────────

const IcoTruck = ({ className = 'h-5 w-5' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
    </svg>
);

const IcoEye = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
);

const IcoSearch = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

const IcoChevron = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
);

const IcoClipboard = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
    </svg>
);

const IcoNotes = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
);

const IcoArchive = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
    </svg>
);

const IcoArrowRight = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
    </svg>
);

// ─── Status Config ────────────────────────────────────────────────────────────

const STATUS = {
    pending_approval: {
        label: 'Menunggu ACC',
        badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-300',
        dot: 'bg-amber-400 animate-pulse',
        iconBg: 'bg-amber-50',
        iconText: 'text-amber-500',
    },
    needs_revision: {
        label: 'Perlu Revisi',
        badge: 'bg-rose-50 text-rose-700 ring-1 ring-rose-300',
        dot: 'bg-rose-500',
        iconBg: 'bg-rose-50',
        iconText: 'text-rose-500',
    },
    approved: {
        label: 'Siap Dikirim',
        badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-300',
        dot: 'bg-indigo-500',
        iconBg: 'bg-indigo-50',
        iconText: 'text-indigo-600',
    },
    sedang_dikirim: {
        label: 'Sedang Dikirim',
        badge: 'bg-sky-50 text-sky-700 ring-1 ring-sky-300',
        dot: 'bg-sky-500 animate-pulse',
        iconBg: 'bg-sky-50',
        iconText: 'text-sky-600',
    },
    selesai: {
        label: 'Selesai',
        badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300',
        dot: 'bg-emerald-500',
        iconBg: 'bg-emerald-50',
        iconText: 'text-emerald-600',
    },
};

// ─── StatusBadge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
    const cfg = STATUS[status] || STATUS.pending_approval;
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cfg.badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
}

// ─── BuyerQueueRow ────────────────────────────────────────────────────────────
// Compact row for buyer queue — clean table-like feel

function BuyerQueueRow({ group, isGudang, isNew }) {
    const remaining = Number(group.total_remaining) || 0;
    const packed = Number(group.total_packed) || 0;
    const pct = packed > 0 ? Math.round((remaining / packed) * 100) : 100;
    const buyer = group.buyer;

    return (
        <div className={`group relative flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4 transition-colors hover:bg-slate-50/80 ${isNew ? 'bg-indigo-50/30' : ''}`}>
            {/* NEW badge */}
            {isNew && (
                <span className="absolute top-2 right-3 sm:static inline-flex items-center rounded-md bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                    Baru
                </span>
            )}

            {/* Buyer name & PO count */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-bold text-slate-800 truncate">
                        {buyer?.company || buyer?.name || '-'}
                    </h4>
                    <span className="shrink-0 inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {group.pos.length} PO
                    </span>
                </div>
                {/* PO numbers inline */}
                <div className="flex flex-wrap gap-1">
                    {group.pos.slice(0, 3).map(po => (
                        <span key={po.id} className="font-mono text-[11px] text-slate-500">
                            {po.po_number}
                            {group.pos.indexOf(po) < Math.min(2, group.pos.length - 1) && <span className="text-slate-300 mx-0.5">·</span>}
                        </span>
                    ))}
                    {group.pos.length > 3 && (
                        <span className="text-[11px] text-slate-400">+{group.pos.length - 3} lainnya</span>
                    )}
                </div>
            </div>

            {/* Progress bar mini */}
            <div className="w-full sm:w-36 shrink-0">
                <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-semibold text-indigo-600">{remaining.toLocaleString('id-ID')} Kg</span>
                    <span className="text-slate-400">sisa</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-400 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                    />
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
                <Link
                    href={route('po.delivery-orders.buyer-queue', buyer?.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition-all hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50"
                >
                    <IcoEye className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Rincian</span>
                </Link>
                {isGudang && (
                    <Link
                        href={`${route('po.delivery-orders.create', group.smallest_po_id)}?consolidation=true`}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-indigo-700 active:scale-[0.97]"
                    >
                        <IcoTruck className="h-3.5 w-3.5" />
                        Buat SJ
                    </Link>
                )}
            </div>
        </div>
    );
}

// ─── DeliveryOrderRow ─────────────────────────────────────────────────────────
// Clean card-style row for each SJ

function DeliveryOrderRow({ doItem }) {
    const [expanded, setExpanded] = useState(false);
    const cfg = STATUS[doItem.status] || STATUS.pending_approval;

    const dateStr = new Date(doItem.delivery_date).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric',
    });

    const barColors = {
        pending_approval: 'bg-amber-400',
        needs_revision: 'bg-rose-500',
        approved: 'bg-indigo-500',
        sedang_dikirim: 'bg-sky-500',
        selesai: 'bg-emerald-500',
    };

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
            <div className={`h-0.5 w-full ${barColors[doItem.status] || 'bg-slate-300'}`} />

            <div
                className="flex cursor-pointer select-none items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50/70 sm:px-5"
                onClick={() => setExpanded(v => !v)}
                role="button"
                aria-expanded={expanded}
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && setExpanded(v => !v)}
            >
                {/* Icon */}
                <div className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:flex ${cfg.iconBg}`}>
                    <IcoTruck className={`h-4 w-4 ${cfg.iconText}`} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span className="font-mono text-sm font-bold text-slate-900">{doItem.do_number}</span>
                        <StatusBadge status={doItem.status} />
                    </div>
                    <p className="truncate text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                            {doItem.purchase_order?.buyer?.company || doItem.purchase_order?.buyer?.name || '-'}
                        </span>
                        <span className="mx-1 text-slate-300">·</span>
                        <span className="font-mono">{doItem.purchase_order?.po_number || '-'}</span>
                        <span className="mx-1 text-slate-300">·</span>
                        {dateStr}
                        {doItem.driver_name && (
                            <>
                                <span className="mx-1 text-slate-300">·</span>
                                <span>{doItem.driver_name}</span>
                            </>
                        )}
                    </p>

                    {/* Revision note */}
                    {doItem.status === 'needs_revision' && doItem.revision_note && (
                        <div className="mt-1.5 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-700">
                            <svg className="mt-0.5 h-3 w-3 shrink-0 text-rose-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                            </svg>
                            <span><span className="font-semibold">Revisi: </span>{doItem.revision_note}</span>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1.5" onClick={e => e.stopPropagation()}>
                    <Link
                        href={route('po.delivery-orders.show', doItem.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                        <IcoEye className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Detail</span>
                    </Link>
                    <button
                        onClick={() => setExpanded(v => !v)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Toggle tracker"
                    >
                        <IcoChevron className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Tracker */}
            {expanded && (
                <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-4 sm:px-5 overflow-x-auto">
                    <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Status pengiriman</p>
                    <div className="min-w-[520px]">
                        <DeliveryTracker currentStatus={doItem.status} />
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Tab Button ───────────────────────────────────────────────────────────────

function TabButton({ active, onClick, icon: Icon, label, count, accent }) {
    return (
        <button
            onClick={onClick}
            className={`relative inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-all whitespace-nowrap ${
                active
                    ? 'text-indigo-700'
                    : 'text-slate-500 hover:text-slate-700'
            }`}
        >
            {Icon && <Icon className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />}
            {label}
            {count !== undefined && count > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    active
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-100 text-slate-500'
                }`}>
                    {count}
                </span>
            )}
            {active && (
                <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-indigo-600" />
            )}
        </button>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Index({ orders, deliveryOrders, completedOrders, doCounts, filters = {} }) {
    const { auth } = usePage().props;

    const isGudang = auth.user.role === 'admin_gudang' || auth.user.role === 'super_admin';
    const isPO = auth.user.role === 'admin_po' || auth.user.role === 'super_admin';

    // ── Tab state ──
    const [activeTab, setActiveTab] = useState('queue');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [poSearchQuery, setPoSearchQuery] = useState('');
    const [poCurrentPage, setPoCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const allDOs = deliveryOrders.data || [];
    const allPOs = orders || [];
    const pendingPOsRaw = allPOs.filter(po => po.remaining_qty > 0);

    const isInitialRender = useRef(true);

    useEffect(() => {
        if (isInitialRender.current) {
            isInitialRender.current = false;
            return;
        }

        const timeout = setTimeout(() => {
            router.get(
                route('po.delivery-orders.index'),
                { search: searchQuery, status: statusFilter },
                { preserveState: true, preserveScroll: true, replace: true }
            );
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchQuery, statusFilter]);

    // Auto-switch to SJ tab if no pending POs
    useEffect(() => {
        if (pendingPOsRaw.length === 0 && activeTab === 'queue') {
            setActiveTab('surat-jalan');
        }
    }, []);

    // Group pending POs by Buyer — sorted newest first (backend already orders by latest packing)
    const groupedPOs = useMemo(() => {
        const groups = {};
        pendingPOsRaw.forEach(po => {
            const buyerId = po.buyer_id;
            if (!buyerId) return;

            if (!groups[buyerId]) {
                groups[buyerId] = {
                    buyer: po.buyer,
                    pos: [],
                    total_remaining: 0,
                    total_packed: 0,
                    total_delivered: 0,
                    smallest_po_id: po.id,
                    smallest_po_number: po.po_number || '',
                };
            }
            if ((po.po_number || '').localeCompare(groups[buyerId].smallest_po_number) < 0) {
                groups[buyerId].smallest_po_id = po.id;
                groups[buyerId].smallest_po_number = po.po_number || '';
            }
            groups[buyerId].pos.push(po);
            groups[buyerId].total_remaining += Number(po.remaining_qty) || 0;
            groups[buyerId].total_packed += Number(po.packed_qty) || 0;
            groups[buyerId].total_delivered += (Number(po.packed_qty) || 0) - (Number(po.remaining_qty) || 0);
        });
        // Sort by total_remaining DESC so buyer with most stock appears first
        return Object.values(groups).sort((a, b) => b.total_remaining - a.total_remaining);
    }, [pendingPOsRaw]);

    // Filter pending POs based on search query
    const filteredGroupedPOs = useMemo(() => {
        if (!poSearchQuery) return groupedPOs;
        const q = poSearchQuery.toLowerCase();
        return groupedPOs.filter(group =>
            group.buyer?.name?.toLowerCase().includes(q) ||
            group.buyer?.company?.toLowerCase().includes(q) ||
            group.pos.some(po => po.po_number?.toLowerCase().includes(q))
        );
    }, [groupedPOs, poSearchQuery]);

    // Paginate pending POs
    const totalPoPages = Math.ceil(filteredGroupedPOs.length / itemsPerPage);
    const paginatedPOs = filteredGroupedPOs.slice((poCurrentPage - 1) * itemsPerPage, poCurrentPage * itemsPerPage);

    const paginatedDOs = allDOs;

    // Reset pagination when filter changes
    useEffect(() => { setPoCurrentPage(1); }, [poSearchQuery]);

    const counts = doCounts || {};
    const totalDOs = counts['all'] || 0;
    const menungguDOs = (counts['pending_approval'] || 0) + (counts['needs_revision'] || 0);
    const siapDOs = counts['approved'] || 0;
    const sedangDikirimDOs = counts['sedang_dikirim'] || 0;
    const selesaiDOs = counts['selesai'] || 0;

    const filterOptions = [
        { value: 'all', label: 'Semua' },
        { value: 'pending_approval', label: 'Menunggu ACC' },
        { value: 'needs_revision', label: 'Perlu Revisi' },
        { value: 'approved', label: 'Siap Dikirim' },
        { value: 'sedang_dikirim', label: 'Dikirim' },
        { value: 'selesai', label: 'Selesai' },
    ];

    const statItems = [
        { title: 'Antrean', value: groupedPOs.length, description: 'Buyer siap kirim', accentFrom: 'from-indigo-400', accentTo: 'to-blue-500' },
        { title: 'Menunggu ACC', value: menungguDOs, description: 'Butuh persetujuan', accentFrom: 'from-amber-400', accentTo: 'to-orange-500' },
        { title: 'Siap Kirim', value: siapDOs, description: 'Sudah di-ACC', accentFrom: 'from-violet-400', accentTo: 'to-purple-500' },
        { title: 'Dalam Perjalanan', value: sedangDikirimDOs, description: 'Sedang dikirim', accentFrom: 'from-sky-400', accentTo: 'to-cyan-500' },
        { title: 'Selesai', value: selesaiDOs, description: 'Terkirim', accentFrom: 'from-emerald-400', accentTo: 'to-teal-500' },
    ];

    return (
        <AuthenticatedLayout>
            <Head title="Pengiriman Surat Jalan" />

            <PageContainer>

                {/* ── Page header ── */}
                <PageHeader
                    title="Pengiriman & Surat Jalan"
                    description={auth.user.role === 'admin_po'
                        ? 'Kelola persetujuan (ACC) Surat Jalan dan pantau pengiriman'
                        : 'Kelola antrean pengiriman dan penerbitan Surat Jalan'}
                    icon={IcoTruck}
                />

                {/* ── Stats ── */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                    {statItems.map(s => (
                        <StatCard
                            key={s.title}
                            title={s.title}
                            value={s.value}
                            description={s.description}
                            accentFrom={s.accentFrom}
                            accentTo={s.accentTo}
                        />
                    ))}
                </div>

                {/* ── Tab Navigation ── */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {/* Tab bar */}
                    <div className="flex border-b border-slate-200 bg-slate-50/50 overflow-x-auto">
                        {pendingPOsRaw.length > 0 && (
                            <TabButton
                                active={activeTab === 'queue'}
                                onClick={() => setActiveTab('queue')}
                                icon={IcoClipboard}
                                label="Antrean Kirim"
                                count={groupedPOs.length}
                            />
                        )}
                        <TabButton
                            active={activeTab === 'surat-jalan'}
                            onClick={() => setActiveTab('surat-jalan')}
                            icon={IcoNotes}
                            label="Surat Jalan"
                            count={totalDOs}
                        />
                        {completedOrders?.length > 0 && (
                            <TabButton
                                active={activeTab === 'arsip'}
                                onClick={() => setActiveTab('arsip')}
                                icon={IcoArchive}
                                label="Arsip Selesai"
                                count={completedOrders.length}
                            />
                        )}
                    </div>

                    {/* ────────────────────────────────────────────────────────── */}
                    {/* TAB: Antrean Kirim                                        */}
                    {/* ────────────────────────────────────────────────────────── */}
                    {activeTab === 'queue' && (
                        <div>
                            {/* Subtitle + Search */}
                            <div className="border-b border-slate-100 bg-white px-4 sm:px-5 py-3">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                    <p className="text-xs text-slate-500 flex-1">
                                        <span className="font-bold text-slate-700">{pendingPOsRaw.length} PO</span> dari{' '}
                                        <span className="font-bold text-slate-700">{groupedPOs.length} Buyer</span>{' '}
                                        memiliki stok packing yang belum dibuatkan Surat Jalan.
                                    </p>
                                    <div className="relative shrink-0 sm:w-64">
                                        <IcoSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Cari buyer atau PO..."
                                            value={poSearchQuery}
                                            onChange={e => setPoSearchQuery(e.target.value)}
                                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Buyer list */}
                            <div className="divide-y divide-slate-100">
                                {paginatedPOs.length === 0 ? (
                                    <div className="py-12 text-center">
                                        <IcoClipboard className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                                        <p className="text-sm font-semibold text-slate-600">Tidak ditemukan</p>
                                        <p className="text-xs text-slate-400 mt-0.5">Coba ubah kata kunci pencarian.</p>
                                    </div>
                                ) : (
                                    paginatedPOs.map((group, idx) => (
                                        <BuyerQueueRow
                                            key={group.buyer?.id}
                                            group={group}
                                            isGudang={isGudang}
                                            isNew={idx === 0 && poCurrentPage === 1 && !poSearchQuery}
                                        />
                                    ))
                                )}
                            </div>

                            {totalPoPages > 1 && (
                                <SimplePagination
                                    currentPage={poCurrentPage}
                                    totalPages={totalPoPages}
                                    onPageChange={setPoCurrentPage}
                                    totalItems={filteredGroupedPOs.length}
                                />
                            )}
                        </div>
                    )}

                    {/* ────────────────────────────────────────────────────────── */}
                    {/* TAB: Surat Jalan                                          */}
                    {/* ────────────────────────────────────────────────────────── */}
                    {activeTab === 'surat-jalan' && (
                        <div>
                            {/* Filter bar */}
                            <div className="space-y-2.5 border-b border-slate-100 bg-white px-4 sm:px-5 py-3">
                                {/* Search */}
                                <div className="relative">
                                    <IcoSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Cari nomor SJ, PO, atau nama pembeli..."
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
                                    />
                                </div>

                                {/* Status pills */}
                                <div className="flex flex-wrap gap-1.5">
                                    {filterOptions.map(opt => {
                                        const cnt = opt.value === 'all' ? totalDOs : (counts[opt.value] || 0);
                                        const active = statusFilter === opt.value;
                                        return (
                                            <button
                                                key={opt.value}
                                                onClick={() => setStatusFilter(opt.value)}
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${active
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600'
                                                }`}
                                            >
                                                {opt.label}
                                                {cnt > 0 && (
                                                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${active ? 'bg-indigo-500 text-indigo-100' : 'bg-slate-100 text-slate-500'
                                                    }`}>
                                                        {cnt}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* SJ List */}
                            <div className="space-y-2.5 p-4">
                                {paginatedDOs.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 py-14 text-center">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                                            <IcoNotes className="h-6 w-6 text-slate-300" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-700">
                                                {searchQuery || statusFilter !== 'all'
                                                    ? 'Tidak ada SJ yang cocok'
                                                    : 'Belum ada Surat Jalan'}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-400">
                                                {searchQuery || statusFilter !== 'all'
                                                    ? 'Coba ubah filter atau kata kunci pencarian.'
                                                    : 'SJ akan muncul setelah dibuat dari tab "Antrean Kirim".'}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    paginatedDOs.map(doItem => (
                                        <DeliveryOrderRow key={doItem.id} doItem={doItem} />
                                    ))
                                )}
                            </div>

                            <SimplePagination
                                currentPage={deliveryOrders.current_page}
                                lastPage={deliveryOrders.last_page}
                                links={deliveryOrders.links}
                            />
                        </div>
                    )}

                    {/* ────────────────────────────────────────────────────────── */}
                    {/* TAB: Arsip PO Selesai                                     */}
                    {/* ────────────────────────────────────────────────────────── */}
                    {activeTab === 'arsip' && (
                        <div>
                            <div className="border-b border-slate-100 bg-white px-5 py-3">
                                <p className="text-xs text-slate-500">
                                    PO yang semua barangnya sudah terkirim seluruhnya.
                                </p>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {(completedOrders || []).map(po => (
                                    <div
                                        key={po.id}
                                        className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-slate-50"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="shrink-0 font-mono text-sm font-bold text-slate-800">
                                                {po.po_number}
                                            </span>
                                            <span className="truncate text-sm text-slate-500">
                                                {po.buyer?.company || po.buyer?.name || '-'}
                                            </span>
                                        </div>
                                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                            </svg>
                                            Selesai
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

            </PageContainer>
        </AuthenticatedLayout>
    );
}