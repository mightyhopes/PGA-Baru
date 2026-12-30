import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import MaterialReceiptTabs from '@/Components/Warehouse/MaterialReceiptTabs';
import SimplePagination from '@/Components/SimplePagination';
import { IconTruck, IconSearch, IconArrowLeft, IconCheck, IconClock, IconExclamation } from '@/Components/UI/Icons';

function IconChevronDown({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
    );
}

function StatusBadge({ status }) {
    if (status === 'completed') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Selesai
            </span>
        );
    }
    if (status === 'partial') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                Parsial / Sebagian
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 ring-1 ring-inset ring-sky-600/20">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
            Belum Diterima
        </span>
    );
}

export default function Index({ orders, summary, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [expandedRows, setExpandedRows] = useState({});

    const toggleRow = (id) => {
        setExpandedRows((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        router.get(
            route('warehouse.outgoing-orders.index'),
            { search, status: statusFilter },
            { preserveState: true }
        );
    };

    const handleStatusChange = (val) => {
        setStatusFilter(val);
        router.get(
            route('warehouse.outgoing-orders.index'),
            { search, status: val },
            { preserveState: true }
        );
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatNumber = (val) => {
        const num = parseFloat(val) || 0;
        return num.toLocaleString('id-ID', { maximumFractionDigits: 2 });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Penerimaan PO Supplier" />

            <PageContainer>
                {/* Back Link */}
                <Link
                    href={route('warehouse.operations')}
                    className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                >
                    <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Pusat Operasional
                </Link>

                {/* Page Header */}
                <PageHeader
                    title="Penerimaan PO Supplier"
                    description="Pantau progres pemenuhan sisa kuantitas barang dari supplier dan catat penerimaan barang ke gudang."
                    icon={IconTruck}
                />

                {/* Tabs Navigasi Penerimaan */}
                <MaterialReceiptTabs />

                {/* Table Container */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                    <div className="h-1 bg-gradient-to-r from-sky-400 via-indigo-500 to-teal-500" />

                    {/* Filter & Search Bar */}
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between bg-slate-50/50">
                        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
                            <IconSearch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Cari No. PO, Supplier, Material..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-xl border-slate-200 pl-10 pr-4 text-xs font-semibold text-slate-800 placeholder-slate-400 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </form>

                        <div className="flex items-center gap-2">
                            <label className="text-xs font-bold text-slate-500">Status:</label>
                            <select
                                value={statusFilter}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                className="rounded-xl border-slate-200 text-xs font-bold text-slate-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="all">Semua Status Penerimaan</option>
                                <option value="approved">Belum Diterima (Approved)</option>
                                <option value="partial">Sebagian Diterima (Partial)</option>
                                <option value="completed">Penerimaan Selesai (Completed)</option>
                            </select>
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-xs text-slate-700">
                            <thead className="border-b border-slate-200 bg-slate-100/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="w-10 px-4 py-3.5 text-center"></th>
                                    <th className="px-5 py-3.5">No. PO Supplier</th>
                                    <th className="px-5 py-3.5">Supplier</th>
                                    <th className="px-5 py-3.5">Tanggal PO</th>
                                    <th className="px-5 py-3.5 text-center">Progres Pemenuhan</th>
                                    <th className="px-5 py-3.5 text-center">Status</th>
                                    <th className="px-5 py-3.5 text-center">Aksi Gudang</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {orders?.data?.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="py-12 text-center text-slate-400">
                                            <div className="flex flex-col items-center gap-2">
                                                <IconTruck className="h-10 w-10 text-slate-300" />
                                                <p className="text-sm font-semibold text-slate-500">
                                                    Tidak ada data PO Supplier ditemukan.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    orders.data.map((order) => {
                                        const isExpanded = !!expandedRows[order.id];
                                        return (
                                            <React.Fragment key={order.id}>
                                                <tr className={`hover:bg-slate-50/80 transition-colors ${isExpanded ? 'bg-indigo-50/20' : ''}`}>
                                                    <td className="px-4 py-4 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleRow(order.id)}
                                                            className={`flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:bg-indigo-50 hover:text-indigo-600 ${isExpanded ? 'rotate-180 bg-indigo-50 text-indigo-600 border-indigo-200' : ''}`}
                                                            title="Lihat Rincian Sisa Per Item"
                                                        >
                                                            <IconChevronDown className="h-4 w-4" />
                                                        </button>
                                                    </td>
                                                    <td className="px-5 py-4 font-mono font-bold text-slate-900">
                                                        {order.order_number}
                                                        {order.parent_id && (
                                                            <span className="ml-2 inline-flex items-center rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                                                                Retur Sub-PO
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4 font-semibold text-slate-800">
                                                        {order.supplier?.name || '-'}
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-600 font-medium">
                                                        {formatDate(order.order_date)}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <div className="flex flex-col items-center gap-1">
                                                            <div className="flex w-full max-w-[140px] items-center justify-between text-[10px] font-bold text-slate-600">
                                                                <span>{order.progress_pct}%</span>
                                                                <span>{formatNumber(order.total_received_qty)} / {formatNumber(order.total_ordered_qty)}</span>
                                                            </div>
                                                            <div className="h-2 w-full max-w-[140px] overflow-hidden rounded-full bg-slate-100">
                                                                <div
                                                                    className={`h-full rounded-full transition-all duration-500 ${order.progress_pct >= 100 ? 'bg-emerald-500' : order.progress_pct > 0 ? 'bg-indigo-500' : 'bg-sky-400'}`}
                                                                    style={{ width: `${order.progress_pct}%` }}
                                                                />
                                                            </div>
                                                            {order.total_remaining_qty > 0 && (
                                                                <span className="text-[10px] font-bold text-amber-600">
                                                                    Sisa: {formatNumber(order.total_remaining_qty)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4 text-center">
                                                        <StatusBadge status={order.status} />
                                                    </td>
                                                    <td className="px-5 py-4 text-center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            {order.status !== 'completed' ? (
                                                                <Link
                                                                    href={route('warehouse.material-receipts.create-po-keluar', { po: order.order_number })}
                                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-95"
                                                                >
                                                                    <IconTruck className="h-3.5 w-3.5" />
                                                                    Terima Barang
                                                                </Link>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                                                                    <IconCheck className="h-3.5 w-3.5" /> Lengkap
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>

                                                {/* Expanded Item Breakdown Accordion */}
                                                {isExpanded && (
                                                    <tr className="bg-slate-50/70 border-b border-slate-200">
                                                        <td colSpan="7" className="px-6 py-4">
                                                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                                                                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                                                                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700 flex items-center gap-2">
                                                                        <span>Rincian Item & Sisa Belum Diterima</span>
                                                                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] text-indigo-700 font-bold">
                                                                            {order.items?.length || 0} Item
                                                                        </span>
                                                                    </h4>
                                                                    <span className="text-[11px] text-slate-400">
                                                                        Klik tombol "Terima Barang" di atas untuk memproses masuk ke gudang
                                                                    </span>
                                                                </div>

                                                                <div className="overflow-x-auto">
                                                                    <table className="w-full text-left text-xs">
                                                                        <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-100">
                                                                            <tr>
                                                                                <th className="px-3 py-2">Material / Barang</th>
                                                                                <th className="px-3 py-2">Variasi (Warna / Ukuran)</th>
                                                                                <th className="px-3 py-2 text-right">Qty PO (Dipesan)</th>
                                                                                <th className="px-3 py-2 text-right">Qty Diterima</th>
                                                                                <th className="px-3 py-2 text-right">Sisa Belum Diterima</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody className="divide-y divide-slate-100">
                                                                            {order.items?.map((item) => {
                                                                                const remaining = item.remaining_qty ?? Math.max(0, (item.qty || 0) - (item.received_qty || 0));
                                                                                const variantLabel = [item.type_variant, item.color_variant, item.size ? `${item.size} ${item.size_unit || ''}`.trim() : null].filter(Boolean).join(' / ') || '-';

                                                                                return (
                                                                                    <tr key={item.id} className="hover:bg-slate-50">
                                                                                        <td className="px-3 py-2.5 font-bold text-slate-800">
                                                                                            {item.material?.name || '-'}
                                                                                        </td>
                                                                                        <td className="px-3 py-2.5 text-slate-600 font-medium">
                                                                                            {variantLabel}
                                                                                        </td>
                                                                                        <td className="px-3 py-2.5 text-right font-semibold text-slate-700 tabular-nums">
                                                                                            {formatNumber(item.ordered_qty || item.qty)} {item.unit}
                                                                                        </td>
                                                                                        <td className="px-3 py-2.5 text-right font-semibold text-emerald-600 tabular-nums">
                                                                                            {formatNumber(item.net_received_qty || item.received_qty || 0)} {item.unit}
                                                                                        </td>
                                                                                        <td className="px-3 py-2.5 text-right font-bold tabular-nums">
                                                                                            {remaining > 0 ? (
                                                                                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs text-amber-700 border border-amber-200">
                                                                                                    {formatNumber(remaining)} {item.unit}
                                                                                                </span>
                                                                                            ) : (
                                                                                                <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                                                                                                    <IconCheck className="h-3.5 w-3.5" /> 0 {item.unit} (Lengkap)
                                                                                                </span>
                                                                                            )}
                                                                                        </td>
                                                                                    </tr>
                                                                                );
                                                                            })}
                                                                        </tbody>
                                                                    </table>
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {orders?.links && (
                        <div className="border-t border-slate-100 p-4">
                            <SimplePagination
                                links={orders.links}
                                currentPage={orders.current_page}
                                lastPage={orders.last_page}
                            />
                        </div>
                    )}
                </div>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
