import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState, useMemo, useEffect } from 'react';
import SimplePagination from '@/Components/SimplePagination';
import StatCard from '@/Components/StatCard';

/* ─── Icons ─── */
function IconPackage({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0-3-3m3 3 3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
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



function StockLevelBar({ qty, maxQty }) {
    const pct = maxQty > 0 ? Math.min((qty / maxQty) * 100, 100) : 0;
    let barColor = 'bg-emerald-500';
    if (pct < 25) barColor = 'bg-rose-500';
    else if (pct < 50) barColor = 'bg-amber-500';

    return (
        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
        </div>
    );
}

export default function Index({ stocks }) {
    const [activeTab, setActiveTab] = useState('bahan_baku'); // 'bahan_baku' or 'barang_jadi'
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [sourceFilter, setSourceFilter] = useState('all');
    const [hideEmpty, setHideEmpty] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const maxQty = useMemo(() => {
        if (!stocks || stocks.length === 0) return 0;
        return Math.max(...stocks.map(s => Number(s.qty)));
    }, [stocks]);

    const baseListForTab = useMemo(() => {
        if (!stocks) return [];
        if (activeTab === 'bahan_baku') {
            return stocks.filter(s => s.source_category !== 'produksi' && s.source_category !== 'logistik');
        } else if (activeTab === 'barang_jadi') {
            return stocks.filter(s => s.source_category === 'produksi');
        } else if (activeTab === 'logistik') {
            return stocks.filter(s => s.source_category === 'logistik');
        }
        return [];
    }, [stocks, activeTab]);

    const availableCategories = useMemo(() => {
        const cats = new Set(baseListForTab.map(s => (s.material?.category || 'benang').toLowerCase()));
        return Array.from(cats).sort();
    }, [baseListForTab]);

    const availableSources = useMemo(() => {
        const srcs = new Set(baseListForTab.map(s => s.source_category).filter(Boolean));
        return Array.from(srcs).sort();
    }, [baseListForTab]);

    const filtered = useMemo(() => {
        let list = baseListForTab;

        if (filterCategory !== 'all') {
            list = list.filter(s => (s.material?.category || 'benang').toLowerCase() === filterCategory.toLowerCase());
        }

        if (sourceFilter !== 'all') {
            list = list.filter(s => s.source_category === sourceFilter);
        }

        if (hideEmpty) {
            list = list.filter(s => Number(s.qty) > 0);
        }

        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(s =>
                s.material?.name?.toLowerCase().includes(q) ||
                s.color?.toLowerCase().includes(q) ||
                s.style?.toLowerCase().includes(q)
            );
        }
        return list;
    }, [baseListForTab, search, filterCategory, sourceFilter, hideEmpty]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginatedStocks = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterCategory, sourceFilter, hideEmpty, activeTab]);

    const totalWeight = useMemo(() => {
        return (stocks || []).reduce((sum, s) => sum + Number(s.qty), 0);
    }, [stocks]);

    const tabTotalCount = useMemo(() => {
        if (!stocks) return 0;
        if (activeTab === 'bahan_baku') {
            return stocks.filter(s => s.source_category !== 'produksi' && s.source_category !== 'logistik').length;
        } else if (activeTab === 'barang_jadi') {
            return stocks.filter(s => s.source_category === 'produksi').length;
        } else if (activeTab === 'logistik') {
            return stocks.filter(s => s.source_category === 'logistik').length;
        }
        return 0;
    }, [stocks, activeTab]);

    const rawMaterialWeight = useMemo(() => {
        return (stocks || []).filter(s => s.source_category === 'raw_material').reduce((sum, s) => sum + Number(s.qty), 0);
    }, [stocks]);

    const beliJadiWeight = useMemo(() => {
        return (stocks || []).filter(s => s.source_category === 'beli_jadi').reduce((sum, s) => sum + Number(s.qty), 0);
    }, [stocks]);

    const terimaCelupWeight = useMemo(() => {
        return (stocks || []).filter(s => s.source_category === 'terima_celup').reduce((sum, s) => sum + Number(s.qty), 0);
    }, [stocks]);

    const produksiWeight = useMemo(() => {
        return (stocks || []).filter(s => s.source_category === 'produksi').reduce((sum, s) => sum + Number(s.qty), 0);
    }, [stocks]);

    return (
        <AuthenticatedLayout>
            <Head title="Stok Bahan" />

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
                        title="Stok Bahan Gudang"
                        description="Stok akhir semua bahan di gudang berdasarkan jenis dan warna."
                        icon={IconPackage}
                    />

                    {/* Summary Cards */}
                    <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <StatCard
                            title="Total Item"
                            value={stocks?.length || 0}
                            accentFrom="from-indigo-500"
                            accentTo="to-purple-600"
                        />
                        <StatCard
                            title="Total Raw Material"
                            value={rawMaterialWeight.toLocaleString('id-ID')}
                            unit="kg"
                            accentFrom="from-amber-400"
                            accentTo="to-orange-500"
                        />
                        <StatCard
                            title="Total Beli Jadi (Warna)"
                            value={beliJadiWeight.toLocaleString('id-ID')}
                            unit="kg"
                            accentFrom="from-sky-400"
                            accentTo="to-blue-500"
                        />
                        <StatCard
                            title="Total Terima Celup"
                            value={terimaCelupWeight.toLocaleString('id-ID')}
                            unit="kg"
                            accentFrom="from-fuchsia-400"
                            accentTo="to-pink-500"
                        />
                        <StatCard
                            title="Total Hasil Produksi"
                            value={produksiWeight.toLocaleString('id-ID')}
                            unit="kg"
                            accentFrom="from-emerald-400"
                            accentTo="to-teal-500"
                        />
                    </div>

                    {/* Tabs */}
                    <div className="mb-6 flex border-b border-slate-200">
                        <button
                            onClick={() => {
                                setActiveTab('bahan_baku');
                                setSourceFilter('all');
                                setFilterCategory('all');
                            }}
                            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-200 ${
                                activeTab === 'bahan_baku'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Bahan Baku / Raw Materials
                        </button>
                        <button
                            onClick={() => {
                                setActiveTab('barang_jadi');
                                setSourceFilter('all');
                                setFilterCategory('all');
                            }}
                            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-200 ${
                                activeTab === 'barang_jadi'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Barang Jadi / Finished Goods
                        </button>
                        <button
                            onClick={() => {
                                setActiveTab('logistik');
                                setSourceFilter('all');
                                setFilterCategory('all');
                            }}
                            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all duration-200 ${
                                activeTab === 'logistik'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Peralatan & Logistik
                        </button>
                    </div>

                    {/* Table Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                        <div className="h-1 bg-gradient-to-r from-indigo-400 to-violet-500" />

                        {/* Filters & Search */}
                        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs font-semibold text-slate-400">
                                {filtered.length} dari {tabTotalCount} item
                            </p>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <label className="flex items-center gap-2 cursor-pointer rounded-xl px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50">
                                    <input 
                                        type="checkbox" 
                                        checked={hideEmpty}
                                        onChange={(e) => setHideEmpty(e.target.checked)}
                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 shadow-sm"
                                    />
                                    <span className="font-semibold">Sembunyikan Stok Kosong</span>
                                </label>
                                
                                {availableCategories.length > 0 && (
                                    <select
                                        value={filterCategory}
                                        onChange={(e) => setFilterCategory(e.target.value)}
                                        className="rounded-xl border-slate-200 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm min-w-[120px]"
                                    >
                                        <option value="all">Semua Tipe</option>
                                        {availableCategories.map(c => (
                                            <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                                        ))}
                                    </select>
                                )}
                                
                                {availableSources.length > 0 && (
                                    <select
                                        value={sourceFilter}
                                        onChange={(e) => setSourceFilter(e.target.value)}
                                        className="rounded-xl border-slate-200 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm min-w-[140px]"
                                    >
                                        <option value="all">Semua Sumber</option>
                                        {availableSources.map(s => {
                                            const label = s.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                                            return <option key={s} value={s}>{label}</option>;
                                        })}
                                    </select>
                                )}

                                <div className="relative">
                                    <IconSearch className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Cari bahan / warna..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm sm:w-56"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr className="bg-slate-100 border-b border-slate-200">
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                                            {activeTab === 'bahan_baku' ? 'Material' : 'Nama Produk'}
                                        </th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Warna</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Style</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Kategori</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Stok</th>
                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="px-5 py-12 text-center">
                                                <div className="flex flex-col items-center gap-2">
                                                    <IconPackage className="h-8 w-8 text-slate-300" />
                                                    <p className="text-sm text-slate-500">
                                                        {search ? 'Tidak ditemukan' : 'Belum ada stok'}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    {paginatedStocks.map((stock) => {
                                        const qty = Number(stock.qty);
                                        let statusLabel, statusClass;
                                        if (qty <= 0) {
                                            statusLabel = 'Kosong';
                                            statusClass = 'bg-rose-50 text-rose-700 ring-rose-600/20';
                                        } else if (qty < 10) {
                                            statusLabel = 'Rendah';
                                            statusClass = 'bg-amber-50 text-amber-700 ring-amber-600/20';
                                        } else {
                                            statusLabel = 'Tersedia';
                                            statusClass = 'bg-emerald-50 text-emerald-700 ring-emerald-600/20';
                                        }
                                        
                                        const categoryLabels = {
                                            raw_material: { text: 'Raw Material', bg: 'bg-amber-100 text-amber-800' },
                                            beli_jadi: { text: 'Beli Jadi', bg: 'bg-sky-100 text-sky-800' },
                                            terima_celup: { text: 'Terima Celup', bg: 'bg-fuchsia-100 text-fuchsia-800' },
                                            produksi: { text: 'Hasil Produksi', bg: 'bg-emerald-100 text-emerald-800' },
                                            logistik: { text: 'Logistik Gudang', bg: 'bg-indigo-100 text-indigo-800' }
                                        };
                                        const cat = categoryLabels[stock.source_category] || { text: 'Unknown', bg: 'bg-slate-100 text-slate-600' };

                                        return (
                                            <tr key={stock.id} className="group transition-colors hover:bg-slate-50">
                                                <td className="px-5 py-4 text-center">
                                                    <p className="text-sm font-bold text-slate-800">{stock.material?.name}</p>
                                                    <p className="text-[11px] text-slate-500">{stock.material?.specification || stock.material?.category || ''}</p>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span className="text-sm font-medium text-slate-700">{stock.color || '-'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <span className="text-sm font-medium text-slate-700">{stock.style || '-'}</span>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${cat.bg}`}>
                                                        {cat.text}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <span className="text-sm font-extrabold tabular-nums text-slate-900">
                                                        {qty.toLocaleString('id-ID')}
                                                    </span>
                                                    <span className="ml-1 text-xs font-medium text-slate-500">{stock.unit}</span>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${statusClass}`}>
                                                        {statusLabel}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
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
