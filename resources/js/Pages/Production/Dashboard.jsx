import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import {
    IconBox,
    IconCheck,
    IconAlertTriangle,
    IconArrowRight,
    IconPlayCircle
} from '@/Components/Icons';
import StatCard from '@/Components/StatCard';
import ProductionTracker from '@/Components/ProductionTracker';

const STATUS_CONFIG = {
    pending: {
        label: 'Menunggu',
        badge: 'bg-slate-100 text-slate-600 border border-slate-200',
        dot: 'bg-slate-400',
        accent: 'border-l-slate-300',
        filterActive: 'bg-white text-slate-700 shadow-sm',
    },
    in_progress: {
        label: 'Sedang Diproses',
        badge: 'bg-amber-100 text-amber-700 border border-amber-200',
        dot: 'bg-amber-500',
        accent: 'border-l-amber-400',
        filterActive: 'bg-white text-amber-700 shadow-sm',
    },
};

function formatRelativeDate(dateString) {
    const target = new Date(dateString);
    const startOfTarget = new Date(target).setHours(0, 0, 0, 0);
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    const diffDays = Math.round((startOfToday - startOfTarget) / 86400000);

    if (diffDays === 0) return 'Hari ini';
    if (diffDays === 1) return 'Kemarin';
    if (diffDays > 1 && diffDays < 7) return `${diffDays} hari lalu`;
    return target.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function SpkCard({ spk }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const config = STATUS_CONFIG[spk.status] || STATUS_CONFIG.pending;

    const toggle = () => setIsExpanded((prev) => !prev);
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
        }
    };

    return (
        <div className={`overflow-hidden rounded-2xl border border-slate-200 border-l-4 bg-white shadow-sm transition-shadow hover:shadow-md ${config.accent}`}>
            <div
                onClick={toggle}
                onKeyDown={handleKeyDown}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                className="flex cursor-pointer flex-col gap-4 border-b border-slate-100 bg-slate-50/50 p-4 transition-colors hover:bg-slate-100/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5"
            >
                <div className="flex items-start gap-4 sm:items-center">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                        <IconBox className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                            <h4 className="text-lg font-bold text-slate-900">{spk.spk_number}</h4>
                            <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${config.badge}`}>
                                {spk.status === 'in_progress' ? (
                                    <IconPlayCircle className="h-3 w-3" />
                                ) : (
                                    <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
                                )}
                                {config.label}
                            </span>
                        </div>
                        <p className="text-sm font-medium text-slate-600">
                            {spk.purchase_order_item?.product?.name}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                            <span>
                                Qty Target:{' '}
                                <span className="font-bold text-slate-700">
                                    {Number(spk.target_qty).toLocaleString('id-ID')} {spk.unit}
                                </span>
                            </span>
                            {spk.steps?.length > 0 && (
                                <>
                                    <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline-block" />
                                    <span>{spk.steps.length} tahap produksi</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                    <span className="text-xs font-semibold text-slate-500 sm:hidden">
                        {isExpanded ? 'Tutup Tracker' : 'Lihat Tracker'}
                    </span>
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('production.show', spk.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                        >
                            Update
                        </Link>
                        <span
                            aria-hidden="true"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"
                        >
                            <svg
                                className={`h-5 w-5 transition-transform duration-300 motion-reduce:transition-none ${isExpanded ? 'rotate-180' : ''}`}
                                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </span>
                    </div>
                </div>
            </div>

            {isExpanded && (
                <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-4 overflow-x-auto border-t border-slate-100 bg-white p-4 duration-300 sm:p-6">
                    <div className="min-w-[600px] w-full">
                        <ProductionTracker steps={spk.steps || []} productionStatus={spk.status} production={spk} />
                    </div>
                </div>
            )}
        </div>
    );
}

export default function Dashboard({ auth, activeProductions, completedToday, stepsSummary, recentIssues, recentRejects = [], activeSpks = [] }) {
    const [filter, setFilter] = useState('all');

    const filteredSpks = activeSpks.filter(spk => {
        if (filter === 'all') return true;
        return spk.status === filter;
    });

    const maxStepCount = Math.max(1, ...stepsSummary.map(s => s.count));
    const todayLabel = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });

    const filterOptions = [
        { key: 'all', label: 'Semua', count: activeSpks.length },
        { key: 'pending', label: 'Baru Turun', count: activeSpks.filter(s => s.status === 'pending').length },
        { key: 'in_progress', label: 'Sedang Diproses', count: activeSpks.filter(s => s.status === 'in_progress').length },
    ];

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Dashboard Produksi" />

            <PageContainer>

                    {/* Header */}
                    <PageHeader 
                        title="Dashboard Produksi"
                        description="Pantau antrean SPK, tahap produksi berjalan & riwayat aktivitas"
                        icon={IconBox}
                    >
                        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm px-3 py-2 text-xs font-semibold text-white shadow-sm sm:self-auto">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                            {todayLabel}
                        </div>
                    </PageHeader>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 gap-4 sm:gap-6">
                        <StatCard
                            title="Produksi Aktif"
                            value={activeProductions}
                            description="SPK Dalam antrean / proses"
                            accentFrom="from-amber-400"
                            accentTo="to-orange-500"
                        />
                        <StatCard
                            title="Selesai Hari Ini"
                            value={completedToday}
                            description="Siap dikirim ke Gudang/Buyer"
                            accentFrom="from-emerald-400"
                            accentTo="to-teal-500"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Workload per Step */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
                            <div className="border-b border-slate-100 bg-slate-50 p-5">
                                <h3 className="flex items-center gap-2 font-bold text-slate-900">
                                    <IconBox className="h-5 w-5 text-violet-500" />
                                    Beban Kerja per Tahap
                                </h3>
                            </div>
                            <div className="space-y-3 p-5">
                                {stepsSummary.length === 0 ? (
                                    <div className="flex flex-col items-center gap-2 py-6 text-center">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                                            <IconCheck className="h-6 w-6" />
                                        </div>
                                        <p className="text-sm text-slate-500">Semua mesin sedang kosong.</p>
                                    </div>
                                ) : (
                                    stepsSummary.map((step, idx) => (
                                        <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <span className="text-sm font-semibold text-slate-700">{step.step_name}</span>
                                                <span className="shrink-0 rounded-lg bg-violet-100 px-2.5 py-0.5 text-sm font-bold text-violet-700">
                                                    {step.count} SPK
                                                </span>
                                            </div>
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-violet-400 to-indigo-500 transition-all duration-500"
                                                    style={{ width: `${(step.count / maxStepCount) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Recent Issues */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
                            <div className="border-b border-slate-100 bg-rose-50/50 p-5">
                                <h3 className="flex items-center gap-2 font-bold text-rose-900">
                                    <IconAlertTriangle className="h-5 w-5 text-rose-500" />
                                    Penyusutan Terkini
                                </h3>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {recentIssues.length === 0 ? (
                                    <div className="flex flex-col items-center gap-2 py-10 text-center">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                                            <IconCheck className="h-6 w-6" />
                                        </div>
                                        <p className="text-sm font-medium text-slate-500">Tidak ada masalah penyusutan.</p>
                                    </div>
                                ) : (
                                    recentIssues.map((issue) => (
                                        <div key={issue.id} className="p-5 transition-colors hover:bg-slate-50">
                                            <div className="mb-2 flex items-start justify-between gap-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Link
                                                        href={route('production.show', issue.production_id)}
                                                        className="font-bold text-violet-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 rounded"
                                                    >
                                                        {issue.production?.spk_number}
                                                    </Link>
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase text-slate-500">
                                                        Tahap {issue.step_name}
                                                    </span>
                                                </div>
                                                <span className="shrink-0 text-xs text-slate-400">
                                                    {formatRelativeDate(issue.updated_at)}
                                                </span>
                                            </div>
                                            <p className="mb-2 text-sm font-semibold text-slate-800">
                                                {issue.production?.purchase_order_item?.product?.name}
                                            </p>
                                            <div className="flex items-start gap-2 rounded-lg border border-rose-100 bg-rose-50 p-3 text-sm text-rose-700">
                                                <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0 opacity-70" />
                                                <div>
                                                    <span className="mb-0.5 block font-bold">
                                                        Penyusutan: {issue.loss_qty} {issue.production?.target_qty_kg ? 'kg' : issue.unit}
                                                    </span>
                                                    {issue.loss_reason}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Recent Rejects */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
                            <div className="border-b border-slate-100 bg-amber-50/50 p-5">
                                <h3 className="flex items-center gap-2 font-bold text-amber-900">
                                    <IconAlertTriangle className="h-5 w-5 text-amber-500" />
                                    Reject Produksi Terkini
                                </h3>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {recentRejects.length === 0 ? (
                                    <div className="flex flex-col items-center gap-2 py-10 text-center">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                                            <IconCheck className="h-6 w-6" />
                                        </div>
                                        <p className="text-sm font-medium text-slate-500">Tidak ada barang reject baru.</p>
                                    </div>
                                ) : (
                                    recentRejects.map((reject) => (
                                        <div key={reject.id} className="p-5 transition-colors hover:bg-slate-50">
                                            <div className="mb-2 flex items-start justify-between gap-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Link
                                                        href={route('production.show', reject.production_id)}
                                                        className="font-bold text-violet-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 rounded"
                                                    >
                                                        {reject.production?.spk_number}
                                                    </Link>
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase text-slate-500">
                                                        Tahap {reject.step_name}
                                                    </span>
                                                </div>
                                                <span className="shrink-0 text-xs text-slate-400">
                                                    {formatRelativeDate(reject.updated_at)}
                                                </span>
                                            </div>
                                            <p className="mb-2 text-sm font-semibold text-slate-800">
                                                {reject.production?.purchase_order_item?.product?.name}
                                            </p>
                                            <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3 text-sm text-amber-800">
                                                <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0 opacity-70" />
                                                <div>
                                                    <span className="mb-0.5 block font-bold">
                                                        Reject: {reject.reject_qty} {reject.production?.target_qty_kg ? 'kg' : reject.unit}
                                                    </span>
                                                    {reject.reject_reason || 'Tidak ada alasan reject.'}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Active SPK Tracking */}
                    <div>
                        <div className="mb-6 flex flex-col gap-4 px-1 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800">
                                <IconBox className="h-5 w-5 text-violet-500" />
                                Pelacakan SPK Aktif
                            </h3>

                            <div className="flex w-full overflow-x-auto rounded-xl bg-slate-100 p-1 sm:w-auto">
                                {filterOptions.map((option) => {
                                    const isActive = filter === option.key;
                                    const activeClasses = isActive
                                        ? (STATUS_CONFIG[option.key]?.filterActive || 'bg-white text-slate-800 shadow-sm')
                                        : 'text-slate-500 hover:text-slate-700';
                                    return (
                                        <button
                                            key={option.key}
                                            onClick={() => setFilter(option.key)}
                                            aria-pressed={isActive}
                                            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 sm:flex-none ${activeClasses}`}
                                        >
                                            {option.label} ({option.count})
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {filteredSpks.length === 0 ? (
                            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                                <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
                                    <IconBox className="h-8 w-8 text-slate-300" />
                                </div>
                                <h3 className="mb-1 text-lg font-bold text-slate-900">Tidak ada SPK</h3>
                                <p className="text-sm text-slate-500">Tidak ada SPK dengan filter yang Anda pilih saat ini.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {filteredSpks.map((spk) => (
                                    <SpkCard key={spk.id} spk={spk} />
                                ))}
                            </div>
                        )}

                        <div className="mt-4 flex justify-center">
                            <Link
                                href={route('production.index')}
                                className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition-all hover:border-violet-300 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                            >
                                Lihat Semua Antrean SPK
                                <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        </div>
                    </div>

            </PageContainer>
        </AuthenticatedLayout>
    );
}   