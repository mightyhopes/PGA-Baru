import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState, useMemo, useEffect } from 'react';
import SimplePagination from '@/Components/SimplePagination';

/* ─── Icons ─── */
function IconClock({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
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

function IconSearch({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
    );
}

function IconArrowUp({ className = 'h-3.5 w-3.5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
        </svg>
    );
}

function IconArrowDown({ className = 'h-3.5 w-3.5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" />
        </svg>
    );
}

function IconCalendar({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
        </svg>
    );
}

const COLOR_DOT = {
    white: 'bg-gray-400', putih: 'bg-gray-400',
    black: 'bg-gray-900', hitam: 'bg-gray-900',
    red: 'bg-red-500', merah: 'bg-red-500',
    green: 'bg-emerald-500', hijau: 'bg-emerald-500',
    blue: 'bg-blue-500', biru: 'bg-blue-500',
    yellow: 'bg-amber-500', kuning: 'bg-amber-500',
};



const MOVEMENT_CONFIG = {
    receipt: { label: 'Bahan Masuk', class: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', icon: 'up', color: 'text-emerald-600' },
    dyeing_out: { label: 'Kirim Celup', class: 'bg-amber-50 text-amber-700 ring-amber-600/20', icon: 'down', color: 'text-amber-600' },
    dyeing_in: { label: 'Terima Celup', class: 'bg-sky-50 text-sky-700 ring-sky-600/20', icon: 'up', color: 'text-sky-600' },
    loss: { label: 'Penyusutan', class: 'bg-rose-50 text-rose-700 ring-rose-600/20', icon: 'down', color: 'text-rose-600' },
    adjustment: { label: 'Penyesuaian', class: 'bg-slate-50 text-slate-600 ring-slate-500/20', icon: null, color: 'text-slate-500' },
};

function MovementBadge({ type }) {
    const c = MOVEMENT_CONFIG[type] || MOVEMENT_CONFIG.adjustment;
    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${c.class}`}>
            {c.icon === 'up' && <IconArrowUp className="h-2.5 w-2.5" />}
            {c.icon === 'down' && <IconArrowDown className="h-2.5 w-2.5" />}
            {c.label}
        </span>
    );
}

function QtyChange({ type, qty, unit }) {
    const c = MOVEMENT_CONFIG[type] || MOVEMENT_CONFIG.adjustment;
    const isPositive = ['receipt', 'dyeing_in'].includes(type);
    return (
        <span className={`font-bold tabular-nums ${c.color}`}>
            {isPositive ? '+' : '-'}{Number(qty).toLocaleString('id-ID')} <span className="text-xs font-normal text-slate-400">{unit}</span>
        </span>
    );
}

/* ─── Filter Tabs ─── */
const TABS = [
    { key: 'all', label: 'Semua' },
    { key: 'receipt', label: 'Masuk' },
    { key: 'dyeing_out', label: 'Kirim Celup' },
    { key: 'dyeing_in', label: 'Terima Celup' },
    { key: 'loss', label: 'Susut' },
];

export default function Index({ movements }) {
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const filtered = useMemo(() => {
        if (!movements?.data) return [];
        let list = movements.data;
        if (activeTab !== 'all') {
            list = list.filter(m => m.movement_type === activeTab);
        }
        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(m =>
                m.material?.name?.toLowerCase().includes(q) ||
                m.color?.toLowerCase().includes(q) ||
                m.style?.toLowerCase().includes(q) ||
                m.description?.toLowerCase().includes(q)
            );
        }
        if (startDate) {
            list = list.filter(m => new Date(m.created_at) >= new Date(startDate));
        }
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            list = list.filter(m => new Date(m.created_at) <= end);
        }
        return list;
    }, [movements, search, activeTab, startDate, endDate]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginatedMovements = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, activeTab, startDate, endDate]);

    return (
        <AuthenticatedLayout>
            <Head title="Riwayat Pergerakan Stok" />

            <PageContainer>

                    {/* Back */}
                    <Link
                        href={route('warehouse.operations')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Pusat Operasional
                    </Link>

                    {/* Header */}
                    <PageHeader 
                        title="Riwayat Pergerakan Stok"
                        description="Semua perubahan stok: bahan masuk, keluar celup, hasil celup & penyusutan"
                        icon={IconClock}
                    />

                    {/* Table Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                        <div className="h-1 bg-gradient-to-r from-violet-400 to-purple-500" />

                        {/* Tabs + Search */}
                        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex flex-wrap gap-1">
                                {TABS.map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                                            activeTab === tab.key
                                                ? 'bg-violet-100 text-violet-700 shadow-sm'
                                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 rounded-xl bg-slate-100/80 p-1.5 shadow-sm border border-slate-200">
                                    <div className="flex items-center gap-2">
                                        <div className="relative flex-1">
                                            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 flex items-center text-slate-400">
                                                <IconCalendar className="h-4 w-4" />
                                            </div>
                                            <input 
                                                type="date" 
                                                value={startDate} 
                                                max={endDate || undefined}
                                                onChange={e => setStartDate(e.target.value)}
                                                className="h-8 w-full sm:w-40 rounded-lg border-transparent bg-white pl-9 pr-3 text-xs font-medium text-slate-700 shadow-sm transition-all focus:border-violet-500 focus:ring-violet-500 hover:border-slate-300 cursor-pointer"
                                            />
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">s/d</span>
                                        <div className="relative flex-1">
                                            <input 
                                                type="date" 
                                                value={endDate} 
                                                min={startDate || undefined}
                                                onChange={e => setEndDate(e.target.value)}
                                                className="h-8 w-full sm:w-40 rounded-lg border-transparent bg-white px-3 text-xs font-medium text-slate-700 shadow-sm transition-all focus:border-violet-500 focus:ring-violet-500 hover:border-slate-300 cursor-pointer"
                                            />
                                        </div>
                                    </div>
                                    {(startDate || endDate) && (
                                        <button 
                                            onClick={() => { setStartDate(''); setEndDate(''); }}
                                            title="Reset Filter"
                                            className="flex h-8 w-full sm:w-auto items-center justify-center rounded-lg bg-white px-3 text-xs font-bold text-rose-500 shadow-sm transition-all hover:bg-rose-50 hover:text-rose-600 border border-transparent hover:border-rose-100"
                                        >
                                            Reset
                                        </button>
                                    )}
                                </div>
                                <div className="relative">
                                    <IconSearch className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Cari material..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-700 placeholder-slate-400 outline-none transition-colors focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-100 sm:w-48"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50/80">
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Waktu</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Material</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Tipe</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Perubahan</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Sebelum</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Sesudah</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Keterangan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan="7" className="px-5 py-12 text-center">
                                                <div className="flex flex-col items-center gap-2">
                                                    <IconClock className="h-8 w-8 text-slate-300" />
                                                    <p className="text-sm text-slate-500">
                                                        {search || activeTab !== 'all' ? 'Tidak ditemukan' : 'Belum ada riwayat stok'}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    {paginatedMovements.map((movement) => (
                                        <tr key={movement.id} className="group transition-colors hover:bg-slate-50">
                                            <td className="px-5 py-4 text-center text-xs text-slate-500 align-top">
                                                <div className="font-medium text-slate-700">{new Date(movement.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</div>
                                                <div className="text-[10px] text-slate-400">{new Date(movement.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
                                            </td>
                                            <td className="px-5 py-4 text-center align-top">
                                                <div className="flex items-center justify-center gap-2.5">
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800">{movement.material?.name}</p>
                                                        <p className="text-[11px] font-medium text-slate-500">
                                                            {movement.color || '-'} {movement.style && movement.style !== '-' ? `| ${movement.style}` : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center align-top">
                                                <div className="flex flex-col items-center gap-1.5">
                                                    <MovementBadge type={movement.movement_type} />
                                                    {(movement.reference?.supplier || movement.reference?.dyeing_order?.supplier) && (
                                                        <span className="max-w-[120px] truncate text-[10px] font-bold text-slate-500" title={(movement.reference?.supplier || movement.reference?.dyeing_order?.supplier).name}>
                                                            {(movement.reference?.supplier || movement.reference?.dyeing_order?.supplier).name}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center text-sm align-top">
                                                <QtyChange type={movement.movement_type} qty={movement.qty} unit={movement.unit} />
                                            </td>
                                            <td className="px-5 py-4 text-center text-sm font-bold tabular-nums text-slate-700 align-top">
                                                {Number(movement.stock_before).toLocaleString('id-ID')}
                                            </td>
                                            <td className="px-5 py-4 text-center text-sm font-extrabold tabular-nums text-slate-900 align-top">
                                                {Number(movement.stock_after).toLocaleString('id-ID')}
                                            </td>
                                            <td className="max-w-[200px] px-5 py-4 text-center align-top">
                                                <p className="truncate text-xs font-medium text-slate-600">{movement.description || '-'}</p>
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
        </AuthenticatedLayout>
    );
}
