import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import StatCard from '@/Components/StatCard';

function IconFinance({ className = 'w-6 h-6' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75V7.5A2.25 2.25 0 0 1 4.5 5.25h15a2.25 2.25 0 0 1 2.25 2.25v11.25m-19.5 0A2.25 2.25 0 0 0 4.5 21h15a2.25 2.25 0 0 0 2.25-2.25m-19.5 0v-1.5A2.25 2.25 0 0 1 4.5 15h15a2.25 2.25 0 0 1 2.25 2.25v1.5m-16.5-10.5h13.5M6 10.5h12m-8.25 3h4.5" />
        </svg>
    );
}

function PieChart({ data, total, showTooltip, hideTooltip, moveTooltip }) {
    if (!data || data.length === 0 || total === 0) return <div className="text-center text-xs text-slate-400 py-10">Belum ada data</div>;

    let currentAngle = 0;
    const radius = 50;
    const circumference = 2 * Math.PI * radius;

    const colors = ['text-rose-500', 'text-amber-500', 'text-indigo-500', 'text-emerald-500', 'text-cyan-500', 'text-fuchsia-500'];
    const bgColors = ['bg-rose-500', 'bg-amber-500', 'bg-indigo-500', 'bg-emerald-500', 'bg-cyan-500', 'bg-fuchsia-500'];

    return (
        <div className="flex flex-col md:flex-row items-center gap-8 py-4">
            <div className="relative w-36 h-36 flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90 drop-shadow-md" viewBox="0 0 120 120">
                    {data.map((item, i) => {
                        const percentage = item.total / total;
                        const dashArray = `${percentage * circumference} ${circumference}`;
                        const dashOffset = -currentAngle * circumference;
                        currentAngle += percentage;
                        return (
                            <circle
                                key={i}
                                cx="60" cy="60" r={radius}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="20"
                                className={colors[i % colors.length] + " transition-all duration-1000 ease-out hover:opacity-80 cursor-pointer"}
                                strokeDasharray={dashArray}
                                strokeDashoffset={dashOffset}
                                onMouseEnter={(e) => showTooltip(e, `${item.category}<br/><span class="font-normal">${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(item.total)}</span> (${(percentage * 100).toFixed(1)}%)`)}
                                onMouseMove={moveTooltip}
                                onMouseLeave={hideTooltip}
                            />
                        );
                    })}
                </svg>
            </div>
            <div className="flex-1 space-y-3 w-full">
                {data.map((item, i) => (
                    <div key={i} className="flex flex-col gap-1">
                        <div className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2">
                                <span className={`w-2.5 h-2.5 rounded-full ${bgColors[i % bgColors.length]}`}></span>
                                <span className="text-slate-700 font-medium">{item.category}</span>
                            </div>
                            <span className="text-slate-900 font-bold">
                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(item.total)}
                            </span>
                        </div>
                        <div className="pl-4.5 text-[10px] text-slate-400 font-medium">
                            {((item.total / total) * 100).toFixed(1)}%
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Dashboard({ auth, stats, cashFlowChart, expenseCategories, incomeCategories, recentTransactions, filters = {} }) {
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    
    // Custom Tooltip State
    const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: '' });

    const showTooltip = (e, content) => {
        setTooltip({ visible: true, x: e.clientX, y: e.clientY, content });
    };
    const hideTooltip = () => {
        setTooltip(prev => ({ ...prev, visible: false }));
    };
    const moveTooltip = (e) => {
        if (tooltip.visible) {
            setTooltip(prev => ({ ...prev, x: e.clientX, y: e.clientY }));
        }
    };

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('finance.dashboard'), { start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    const resetFilter = () => {
        setStartDate('');
        setEndDate('');
        router.get(route('finance.dashboard'));
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    // Calculate maximum value for chart scaling
    const maxVal = Math.max(
        ...cashFlowChart.map(d => Math.max(d.income, d.expense)),
        1000000 // avoid division by zero
    ) * 1.15; // 15% padding at top

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard Finansial" />
            
            {/* Tooltip Overlay */}
            {tooltip.visible && (
                <div 
                    className="fixed z-50 px-3 py-2 text-xs font-bold text-white bg-slate-800/95 backdrop-blur-sm rounded-lg shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full mt-[-15px] border border-white/10"
                    style={{ left: tooltip.x, top: tooltip.y }}
                    dangerouslySetInnerHTML={{ __html: tooltip.content }}
                />
            )}

            <PageContainer>
                <PageHeader
                    title="Dashboard Finansial"
                    description="Kelola dan pantau keuangan, arus kas masuk/keluar, pembayaran invoice, serta PO maklon celup secara real-time."
                    icon={IconFinance}
                    colorFrom="from-indigo-600"
                    colorTo="to-purple-700"
                >
                    <form onSubmit={handleFilter} className="flex flex-wrap items-end gap-3 mt-4 sm:mt-0 bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/20 shadow-inner">
                        <div>
                            <label className="block text-[10px] font-bold text-indigo-100 uppercase mb-1 tracking-wider">Mulai Tanggal</label>
                            <input
                                type="date"
                                className="border border-white/20 bg-white/10 text-white placeholder-indigo-200 rounded-lg text-xs focus:ring-2 focus:ring-white/50 focus:border-white/50 px-3 py-1.5 w-32 sm:w-36 transition-colors"
                                value={startDate}
                                onChange={e => setStartDate(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-indigo-100 uppercase mb-1 tracking-wider">Sampai Tanggal</label>
                            <input
                                type="date"
                                className="border border-white/20 bg-white/10 text-white placeholder-indigo-200 rounded-lg text-xs focus:ring-2 focus:ring-white/50 focus:border-white/50 px-3 py-1.5 w-32 sm:w-36 transition-colors"
                                value={endDate}
                                onChange={e => setEndDate(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="bg-white text-indigo-600 hover:bg-indigo-50 px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all active:scale-95"
                            >
                                Filter
                            </button>
                            {(startDate || endDate) && (
                                <button
                                    type="button"
                                    onClick={resetFilter}
                                    className="bg-white/20 text-white hover:bg-white/30 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </form>
                </PageHeader>

                {/* ─── Cards Metrik Utama ─── */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mb-8">
                    <StatCard
                        title="Total Kas Masuk"
                        value={formatCurrency(stats.total_income)}
                        description="Akumulasi pelunasan Invoice & DP"
                        accentFrom="from-emerald-500"
                        accentTo="to-teal-600"
                    />
                    <StatCard
                        title="Total Kas Keluar"
                        value={formatCurrency(stats.total_expense)}
                        description="Pembayaran maklon celup & operasional"
                        accentFrom="from-rose-500"
                        accentTo="to-pink-600"
                    />
                    <StatCard
                        title="Saldo Kas Bersih"
                        value={formatCurrency(stats.balance)}
                        description="Selisih kas masuk vs kas keluar"
                        accentFrom="from-amber-500"
                        accentTo="to-yellow-600"
                    />
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 mb-8">
                    {/* ─── Bagan Grafik Arus Kas (SVG Custom Premium) ─── */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h4 className="text-base font-bold text-slate-900">Arus Kas Masuk & Keluar</h4>
                                <p className="text-xs text-slate-500">Bandingan uang masuk (hijau) dan keluar (merah) 6 bulan terakhir</p>
                            </div>
                            <div className="flex items-center gap-3 text-xs">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span>
                                    <span className="text-slate-600 font-medium">Uang Masuk</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded bg-rose-500"></span>
                                    <span className="text-slate-600 font-medium">Uang Keluar</span>
                                </div>
                            </div>
                        </div>

                        {/* Rendering Bagan Batang SVG */}
                        <div className="relative w-full h-64">
                            <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                                {/* Gridlines */}
                                <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                                <line x1="40" y1="60" x2="480" y2="60" stroke="#f1f5f9" strokeWidth="1" />
                                <line x1="40" y1="100" x2="480" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                                <line x1="40" y1="140" x2="480" y2="140" stroke="#f1f5f9" strokeWidth="1" />
                                <line x1="40" y1="170" x2="480" y2="170" stroke="#cbd5e1" strokeWidth="1.5" />

                                {cashFlowChart.map((d, i) => {
                                    const colWidth = 50;
                                    const gap = 20;
                                    const startX = 60 + i * (colWidth + gap + 8);

                                    // heights (clamped to SVG coordinates: y-axis goes 20 to 170)
                                    const incHeight = (d.income / maxVal) * 150;
                                    const expHeight = (d.expense / maxVal) * 150;

                                    return (
                                        <g key={i}>
                                            {/* Income Bar (emerald) */}
                                            <rect
                                                x={startX}
                                                y={170 - incHeight}
                                                width="20"
                                                height={incHeight}
                                                rx="2"
                                                className="fill-emerald-500 hover:fill-emerald-600 transition-colors duration-200 cursor-pointer"
                                                onMouseEnter={(e) => showTooltip(e, `Uang Masuk<br/><span class="font-normal">${formatCurrency(d.income)}</span>`)}
                                                onMouseMove={moveTooltip}
                                                onMouseLeave={hideTooltip}
                                            />
                                            {/* Expense Bar (rose) */}
                                            <rect
                                                x={startX + 24}
                                                y={170 - expHeight}
                                                width="20"
                                                height={expHeight}
                                                rx="2"
                                                className="fill-rose-500 hover:fill-rose-600 transition-colors duration-200 cursor-pointer"
                                                onMouseEnter={(e) => showTooltip(e, `Uang Keluar<br/><span class="font-normal">${formatCurrency(d.expense)}</span>`)}
                                                onMouseMove={moveTooltip}
                                                onMouseLeave={hideTooltip}
                                            />
                                            {/* Month Label */}
                                            <text
                                                x={startX + 22}
                                                y="185"
                                                textAnchor="middle"
                                                className="fill-slate-500 font-bold text-[8px]"
                                            >
                                                {d.label}
                                            </text>
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>
                    </div>

                    {/* ─── Kategori Pengeluaran & Pemasukan ─── */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
                        <div>
                            <h4 className="text-base font-bold text-slate-900 mb-1">Kategori Pengeluaran Kas</h4>
                            <p className="text-xs text-slate-500 mb-4">Pembagian proporsi kas keluar per jenis transaksi</p>

                            <PieChart 
                                data={expenseCategories} 
                                total={stats.total_expense} 
                                showTooltip={showTooltip}
                                hideTooltip={hideTooltip}
                                moveTooltip={moveTooltip}
                            />
                        </div>

                        <div className="border-t border-slate-100 pt-5 mt-5">
                            <h5 className="text-xs font-bold text-slate-700 mb-3">Sumber Kas Masuk Utama:</h5>
                            <div className="space-y-2">
                                {incomeCategories.map((c, i) => (
                                    <div key={i} className="flex justify-between items-center text-xs text-slate-600">
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                            <span>{c.category}</span>
                                        </div>
                                        <span className="font-bold text-slate-800">{formatCurrency(c.total)}</span>
                                    </div>
                                ))}
                                {incomeCategories.length === 0 && <span className="text-xs text-slate-400">Belum ada kas masuk.</span>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ─── Transaksi Kas Terbaru ─── */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-200/80 flex items-center justify-between">
                        <div>
                            <h4 className="text-base font-bold text-slate-900">Riwayat Transaksi Buku Kas Terbaru</h4>
                            <p className="text-xs text-slate-500">Mutasi kas masuk dan keluar yang baru saja dimasukkan oleh staf finance.</p>
                        </div>
                        <Link
                            href={route('finance.transactions.index')}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
                        >
                            Lihat Semua Buku Kas &rarr;
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-center text-slate-500">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3.5 font-bold text-center">No. Transaksi</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Tanggal</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Kategori</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Tipe</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Jumlah</th>
                                    <th className="px-6 py-3.5 font-bold text-center">Keterangan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentTransactions.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-900 font-mono text-xs text-center">{tx.transaction_number}</td>
                                        <td className="px-6 py-4 text-xs font-medium text-center">
                                            {new Date(tx.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-semibold text-slate-700 capitalize text-center">
                                            {tx.category === 'invoice_payment' ? 'Pembayaran Invoice' : tx.category === 'dyeing_payment' ? 'Maklon Celup' : tx.category}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-center">
                                            {tx.type === 'in' ? (
                                                <span className="inline-flex items-center justify-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                                                    Masuk
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center justify-center rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-inset ring-rose-600/10">
                                                    Keluar
                                                </span>
                                            )}
                                        </td>
                                        <td className={`px-6 py-4 text-center font-extrabold tabular-nums ${tx.type === 'in' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {tx.type === 'in' ? '+' : '-'}{formatCurrency(tx.amount)}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-slate-600 max-w-sm truncate text-center mx-auto" title={tx.description}>
                                            {tx.description}
                                        </td>
                                    </tr>
                                ))}
                                {recentTransactions.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="text-center py-10 text-slate-400 font-medium text-xs bg-slate-50/30">
                                            Belum ada aktivitas transaksi kas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
