import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState, useMemo, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend,
    PieChart, Pie, Cell
} from 'recharts';

import {
    IconPackage, IconTruck, IconBeaker, IconCheck, IconScale,
    IconCube, IconArrowRight, IconSearch, IconClock, IconExclamation
} from '@/Components/UI/Icons';
import StatCard from '@/Components/StatCard';



/* ─────────────── Sub Components ─────────────── */

function MovementBadge({ type }) {
    const config = {
        receipt: { label: 'Masuk', className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
        dyeing_out: { label: 'Kirim Celup', className: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
        dyeing_in: { label: 'Terima Celup', className: 'bg-sky-50 text-sky-700 ring-sky-600/20' },
        loss: { label: 'Susut', className: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
        production_in: { label: 'Produksi', className: 'bg-violet-50 text-violet-700 ring-violet-600/20' },
        production_return: { label: 'Retur Prod', className: 'bg-orange-50 text-orange-700 ring-orange-600/20' },
        adjustment: { label: 'Penyesuaian', className: 'bg-slate-50 text-slate-600 ring-slate-500/20' },
    };

    const c = config[type] || config.adjustment;
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${c.className}`}>
            {c.label}
        </span>
    );
}



function StockLevelBar({ qty, maxQty }) {
    const pct = maxQty > 0 ? Math.min((qty / maxQty) * 100, 100) : 0;
    let barColor = 'bg-emerald-500';
    if (pct < 25) barColor = 'bg-rose-500';
    else if (pct < 50) barColor = 'bg-amber-500';

    return (
        <div className="flex items-center gap-3">
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                <div
                    className={`h-full rounded-full ${barColor} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    );
}

/* ─────────────── Main Dashboard ─────────────── */

export default function Dashboard({ summary, allStocks, latestStocks, latestMovements, activeDyeingOrders, trendData, compositionData, shrinkageByPartner, shrinkageByMaterial, filters = {} }) {
    const { auth, flash } = usePage().props;
    const canManageMasterData = ['super_admin', 'admin_gudang'].includes(auth.user.role);
    const [showFlash, setShowFlash] = useState(false);

    const [stockPage, setStockPage] = useState(1);
    const [dyeingPage, setDyeingPage] = useState(1);
    const itemsPerPage = 5;

    const [period, setPeriod] = useState(filters.period || 'all_time');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const handleFilterChange = (e) => {
        const val = e.target.value;
        setPeriod(val);
        if (val !== 'custom') {
            router.get(route('warehouse.dashboard'), { period: val }, { preserveState: true, preserveScroll: true });
        }
    };

    const handleCustomFilter = () => {
        if (startDate && endDate) {
            router.get(route('warehouse.dashboard'), { period: 'custom', start_date: startDate, end_date: endDate }, { preserveState: true, preserveScroll: true });
        }
    };

    useEffect(() => {
        if (flash?.success) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash?.success]);

    const maxQty = useMemo(() => {
        if (!allStocks || allStocks.length === 0) return 0;
        return Math.max(...allStocks.map(s => Number(s.qty)));
    }, [allStocks]);

    const lowStockItems = useMemo(() => {
        if (!allStocks) return [];
        return allStocks.filter(s => Number(s.qty) > 0 && Number(s.qty) < 10);
    }, [allStocks]);

    const totalStockPages = allStocks ? Math.ceil(allStocks.length / itemsPerPage) : 0;
    const paginatedStocks = allStocks ? allStocks.slice((stockPage - 1) * itemsPerPage, stockPage * itemsPerPage) : [];

    const totalDyeingPages = activeDyeingOrders ? Math.ceil(activeDyeingOrders.length / itemsPerPage) : 0;
    const paginatedDyeing = activeDyeingOrders ? activeDyeingOrders.slice((dyeingPage - 1) * itemsPerPage, dyeingPage * itemsPerPage) : [];

    const trendTitle = useMemo(() => {
        switch (period) {
            case '30_days': return '30 Hari Terakhir';
            case 'this_month': return 'Bulan Ini';
            case 'custom': return 'Periode Kustom';
            case '7_days':
            case 'all_time':
            default:
                return '7 Hari Terakhir';
        }
    }, [period]);

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard Gudang" />

            {/* Flash Message Toast */}
            {showFlash && flash?.success && (
                <div className="fixed right-4 top-20 z-50 animate-[slideIn_0.3s_ease-out]">
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-5 py-3.5 shadow-xl shadow-emerald-100/50">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                            <svg className="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-900">Berhasil!</p>
                            <p className="text-xs text-slate-500">{flash.success}</p>
                        </div>
                        <button onClick={() => setShowFlash(false)} className="ml-2 text-slate-400 hover:text-slate-600">
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            <PageContainer>

                {/* ─── Header ─── */}
                <PageHeader
                    title="Dashboard Gudang"
                    description="Pantau stok, bahan masuk, proses celup & riwayat aktivitas"
                    icon={IconCube}
                >
                    {/* Filter Section */}
                    <div className="flex flex-col sm:flex-row items-end gap-3 shrink-0">
                        {period === 'custom' && (
                            <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={e => setStartDate(e.target.value)}
                                    className="rounded-lg border-0 bg-transparent text-sm focus:ring-0"
                                />
                                <span className="text-slate-400">-</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={e => setEndDate(e.target.value)}
                                    className="rounded-lg border-0 bg-transparent text-sm focus:ring-0"
                                />
                                <button
                                    onClick={handleCustomFilter}
                                    disabled={!startDate || !endDate}
                                    className="rounded-lg bg-cyan-600 px-3 py-1.5 text-sm font-bold text-white shadow-sm hover:bg-cyan-700 disabled:opacity-50 transition-colors"
                                >
                                    Terapkan
                                </button>
                            </div>
                        )}
                        <select
                            value={period}
                            onChange={handleFilterChange}
                            className="rounded-xl border-slate-200 bg-white py-2 pl-3 pr-10 text-sm font-semibold text-slate-600 shadow-sm focus:border-cyan-500 focus:ring-cyan-500"
                        >
                            <option value="7_days">7 Hari Terakhir</option>
                            <option value="30_days">30 Hari Terakhir</option>
                            <option value="this_month">Bulan Ini</option>
                            <option value="all_time">Semua Waktu</option>
                            <option value="custom">Pilih Tanggal...</option>
                        </select>
                    </div>
                </PageHeader>

                {/* ─── Stat Cards ─── */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
                    <StatCard
                        title="Item Stok"
                        value={summary.total_stock_items}
                        description="Kombinasi bahan & warna"
                        accentFrom="from-sky-400"
                        accentTo="to-blue-500"
                    />
                    <StatCard
                        title="Bahan Masuk"
                        value={summary.total_receipts}
                        description="Total transaksi penerimaan"
                        accentFrom="from-emerald-400"
                        accentTo="to-teal-500"
                    />
                    <StatCard
                        title="Sedang Dicelup"
                        value={summary.dyeing_sent}
                        description="Bahan di PT celup"
                        accentFrom="from-amber-400"
                        accentTo="to-orange-500"
                    />
                    <StatCard
                        title="Celup Selesai"
                        value={summary.dyeing_completed}
                        description="Hasil celup diterima"
                        accentFrom="from-violet-400"
                        accentTo="to-purple-500"
                    />
                    <StatCard
                        title="Total Penyusutan"
                        value={Number(summary.total_shrinkage || 0).toLocaleString('id-ID')}
                        unit="kg"
                        description="Akumulasi dari PT Celup"
                        accentFrom="from-rose-400"
                        accentTo="to-red-500"
                    />
                    <StatCard
                        title="Total Reject"
                        value={Number(summary.total_rejects || 0).toLocaleString('id-ID')}
                        unit="kg"
                        description="Akumulasi reject produksi"
                        accentFrom="from-amber-500"
                        accentTo="to-yellow-600"
                    />
                </div>


                {/* ─── Low Stock Alert ─── */}
                {lowStockItems.length > 0 && (
                    <div className="mt-5 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
                        <div className="flex items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 shadow-sm">
                                <IconExclamation className="h-4 w-4 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-amber-900">
                                    Peringatan Stok Rendah
                                </p>
                                <p className="mt-0.5 text-xs text-amber-800">
                                    {lowStockItems.map(s => `${s.material?.name} (${s.color || '-'}): ${Number(s.qty)} ${s.unit}`).join(' · ')}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* ─── Data Visualization ─── */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Trend Chart (Bar) */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
                        <div className="border-b border-slate-100 bg-slate-50 p-5">
                            <h3 className="flex items-center gap-2 font-bold text-slate-900">
                                Tren Pergerakan Stok ({trendTitle})
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">Volume barang masuk vs keluar (dalam kg)</p>
                        </div>
                        <div className="h-72 w-full p-4">
                            <ResponsiveContainer width="100%" height="100%" debounce={50}>
                                <BarChart data={trendData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <RechartsTooltip
                                        contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#f1f5f9' }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                    <Bar dataKey="qty_in" name="Barang Masuk" fill="#14b8a6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                    <Bar dataKey="qty_out" name="Barang Keluar" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Composition Chart (Pie) */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
                        <div className="border-b border-slate-100 bg-slate-50 p-5">
                            <h3 className="flex items-center gap-2 font-bold text-slate-900">
                                Komposisi Stok Teratas
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">5 material penyumbang stok terbesar</p>
                        </div>
                        <div className="h-72 w-full p-4 pb-2">
                            <ResponsiveContainer width="100%" height="100%" debounce={50}>
                                <PieChart>
                                    <Pie
                                        data={compositionData?.map(d => ({ ...d, total: Number(d.total) }))}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="total"
                                        nameKey="name"
                                        stroke="none"
                                    >
                                        {compositionData?.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={['#6366f1', '#8b5cf6', '#14b8a6', '#f59e0b', '#ec4899'][index % 5]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        formatter={(value) => [`${Number(value).toLocaleString('id-ID')} kg`, 'Total']}
                                        contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* ─── Shrinkage Analysis ─── */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Shrinkage by PT Celup (Bar Chart) */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
                        <div className="border-b border-slate-100 bg-slate-50 p-5">
                            <h3 className="flex items-center gap-2 font-bold text-slate-900">
                                Perbandingan Penyusutan per PT Celup
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">Total penyusutan bahan (kg) di masing-masing supplier</p>
                        </div>
                        <div className="h-72 w-full p-4">
                            <ResponsiveContainer width="100%" height="100%" debounce={50}>
                                <BarChart data={shrinkageByPartner} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <RechartsTooltip
                                        contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#f1f5f9' }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                    <Bar dataKey="total_loss" name="Total Susut (kg)" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Shrinkage by Material (Leaderboard) */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
                        <div className="border-b border-slate-100 bg-slate-50 p-5">
                            <h3 className="flex items-center gap-2 font-bold text-slate-900">
                                Leaderboard Penyusutan Material
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">Bahan dengan susut terbanyak</p>
                        </div>
                        <div className="flex-1 p-4">
                            {(!shrinkageByMaterial || shrinkageByMaterial.length === 0) ? (
                                <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400 py-8">
                                    <IconScale className="h-8 w-8" />
                                    <p className="text-sm">Data penyusutan belum tersedia</p>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    {shrinkageByMaterial.slice(0, 5).map((mat, i) => (
                                        <div key={i} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-300">
                                            <div className="flex items-center gap-3 min-w-0 flex-1 pr-4">
                                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">
                                                    {i + 1}
                                                </div>
                                                <p className="text-sm font-semibold text-slate-800 truncate" title={mat.name}>{mat.name}</p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <p className="text-sm font-bold text-rose-600 truncate max-w-[100px]" title={`${Number(mat.total_loss).toLocaleString('id-ID')} kg`}>{Number(mat.total_loss).toLocaleString('id-ID')} <span className="text-[10px] font-normal text-rose-400">kg</span></p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">

                    {/* ── Summary Stock List ── */}
                    <div className="flex h-full min-h-[400px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
                                    <IconScale className="h-4 w-4 text-indigo-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">Ringkasan Stok Tertinggi</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">Total berat: {Number(summary.total_stock_weight).toLocaleString('id-ID')} kg</p>
                                </div>
                            </div>
                            <Link
                                href={route('warehouse.stocks.index')}
                                className="text-xs font-semibold text-indigo-600 transition-colors hover:text-indigo-800"
                            >
                                Selengkapnya
                            </Link>
                        </div>

                        <div className="flex-1 divide-y divide-slate-50 overflow-y-auto">
                            {(!allStocks || allStocks.length === 0) && (
                                <div className="flex flex-col items-center gap-2 px-5 py-8">
                                    <IconPackage className="h-7 w-7 text-slate-300" />
                                    <p className="text-xs text-slate-400">Belum ada stok</p>
                                </div>
                            )}

                            {paginatedStocks.map((stock) => (
                                <div key={stock.id} className="px-5 py-3.5 transition-colors hover:bg-slate-50/50">
                                    <div className="flex items-center justify-between">
                                        <div className="min-w-0 flex-1 pr-4">
                                            <p className="text-sm font-bold text-slate-800 truncate" title={stock.material?.name}>{stock.material?.name}</p>
                                            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 truncate">
                                                <span className="truncate" title={stock.color || '-'}>{stock.color || '-'}</span>
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-sm font-extrabold text-indigo-600 truncate max-w-[120px]" title={`${Number(stock.qty).toLocaleString('id-ID')} ${stock.unit}`}>
                                                {Number(stock.qty).toLocaleString('id-ID')} <span className="text-xs font-medium text-slate-400">{stock.unit}</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination Controls - Stocks */}
                        <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3">
                            <button
                                onClick={() => setStockPage(p => Math.max(1, p - 1))}
                                disabled={stockPage === 1}
                                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white hover:text-indigo-600 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                Sebelumnya
                            </button>
                            <span className="text-xs text-slate-500 font-medium">Halaman {stockPage} dari {Math.max(1, totalStockPages)}</span>
                            <button
                                onClick={() => setStockPage(p => Math.min(totalStockPages, p + 1))}
                                disabled={stockPage >= totalStockPages || totalStockPages === 0}
                                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white hover:text-indigo-600 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                Berikutnya
                            </button>
                        </div>
                    </div>

                    {/* ── Active Dyeing Orders Summary ── */}
                    <div className="flex h-full min-h-[400px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-amber-50/50 px-5 py-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                                    <IconBeaker className="h-4 w-4 text-amber-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">Ringkasan Proses Celup Aktif</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">Bahan yang sedang di PT celup</p>
                                </div>
                            </div>
                            <Link
                                href={route('po.dyeing-orders.index')}
                                className="text-xs font-semibold text-amber-600 transition-colors hover:text-amber-800"
                            >
                                Selengkapnya
                            </Link>
                        </div>

                        <div className="flex-1 divide-y divide-slate-50 overflow-y-auto">
                            {(!activeDyeingOrders || activeDyeingOrders.length === 0) && (
                                <div className="flex flex-col items-center gap-2 px-5 py-8">
                                    <IconBeaker className="h-7 w-7 text-slate-300" />
                                    <p className="text-xs text-slate-400">Tidak ada proses celup aktif</p>
                                </div>
                            )}

                            {paginatedDyeing.map((order) => {
                                const items = order.items || [];
                                const totalQty = items.reduce((sum, item) => sum + Number(item.qty_sent), 0);
                                return (
                                    <div key={order.id} className="px-5 py-3.5 transition-colors hover:bg-slate-50/50">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-bold text-slate-800 font-mono">{order.dyeing_number}</p>
                                            <span className="inline-flex items-center gap-1 shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
                                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                                                Proses
                                            </span>
                                        </div>
                                        <div className="mt-2 space-y-1.5">
                                            {items.map((item, idx) => (
                                                <div key={idx} className="flex items-center justify-between text-xs">
                                                    <span className="font-semibold text-slate-700 truncate max-w-[150px]">{item.material?.name}</span>
                                                    <div className="flex items-center gap-1 text-slate-500">
                                                        <span>{item.original_color}</span>
                                                        <IconArrowRight className="h-3 w-3 text-slate-300" />
                                                        <span className="font-semibold text-indigo-600">{item.target_color}</span>
                                                    </div>
                                                    <span className="font-bold text-slate-900 tabular-nums">{Number(item.qty_sent).toLocaleString('id-ID')} {item.unit}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-2.5 flex items-center justify-between border-t border-dashed border-slate-200 pt-2 text-xs">
                                            <span className="font-bold text-slate-900">Total: {totalQty.toLocaleString('id-ID')} kg</span>
                                            <span className="text-slate-500 truncate ml-2" title={order.supplier?.name || '-'}>{order.supplier?.name || '-'}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Pagination Controls - Dyeing */}
                        <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3">
                            <button
                                onClick={() => setDyeingPage(p => Math.max(1, p - 1))}
                                disabled={dyeingPage === 1}
                                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white hover:text-amber-600 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                Sebelumnya
                            </button>
                            <span className="text-xs text-slate-500 font-medium">Halaman {dyeingPage} dari {Math.max(1, totalDyeingPages)}</span>
                            <button
                                onClick={() => setDyeingPage(p => Math.min(totalDyeingPages, p + 1))}
                                disabled={dyeingPage >= totalDyeingPages || totalDyeingPages === 0}
                                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white hover:text-amber-600 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                Berikutnya
                            </button>
                        </div>
                    </div>

                </div>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
