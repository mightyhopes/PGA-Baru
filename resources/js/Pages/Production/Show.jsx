import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';
import { IconArrowLeft, IconBox, IconDocument, IconPrinter, IconX, IconPlayCircle, IconCheck } from '@/Components/Icons';
import ProductionTimeline from '@/Components/Production/ProductionTimeline';
import ProductionTracker from '@/Components/ProductionTracker';
import Modal from '@/Components/Modal';
import SuratPerintahKerja from '@/Components/Documents/SuratPerintahKerja';

export default function Show({ auth, production, allProductions = [] }) {
    const [showSpkModal, setShowSpkModal] = useState(false);
    
    // Manage currently active production item in state, defaulting to the one passed from controller
    const [activeProductionId, setActiveProductionId] = useState(production.id);
    
    // Find the currently active production from allProductions list or use production
    const activeProduction = allProductions.find(p => p.id === activeProductionId) || production;

    const purchaseItem = activeProduction.purchase_order_item || activeProduction.purchaseOrderItem || {};
    const steps = activeProduction.steps || [];
    const product = purchaseItem.product || {};
    const purchaseOrder = purchaseItem.purchase_order || purchaseItem.purchaseOrder || {};
    
    const { flash } = usePage().props;
    const [dismissedConflict, setDismissedConflict] = useState(false);
    const [dismissedTolerance, setDismissedTolerance] = useState(false);

    useEffect(() => {
        if (flash?.conflict) {
            setDismissedConflict(false);
        }
    }, [flash?.conflict]);

    useEffect(() => {
        if (flash?.tolerance_shortage) {
            setDismissedTolerance(false);
        }
    }, [flash?.tolerance_shortage]);

    const { post, processing, errors } = useForm();
    const [issueQtys, setIssueQtys] = useState({});
    const [isFinalIssue, setIsFinalIssue] = useState(false);

    // Initialize issueQtys when activeProductionId changes
    useEffect(() => {
        const initial = {};
        (purchaseItem.materials || []).forEach(m => {
            const qtyNeeded = parseFloat(m.qty_needed || 0);
            const qtyIssued = parseFloat(m.qty_issued || 0);
            const remaining = Math.max(0, parseFloat((qtyNeeded - qtyIssued).toFixed(2)));
            const physical = parseFloat(m.stock_physical || 0);
            // Default quantity to issue is the minimum of remaining needed and available physical stock
            initial[m.id] = Math.min(remaining, physical).toString();
        });
        setIssueQtys(initial);
    }, [activeProductionId, activeProduction]);

    const handleStartProduction = (overrideBooking = false, overrideTolerance = false) => {
        router.post(route('production.start', activeProduction.id), {
            materials: issueQtys,
            override_booking: overrideBooking,
            override_tolerance: overrideTolerance,
            is_final_issue: isFinalIssue
        }, {
            preserveScroll: true
        });
    };
    
    // Extract SPK document
    const spkDocument = purchaseOrder?.documents?.find(d => d?.type?.toUpperCase() === 'SPK');

    const statusColors = {
        pending: 'bg-slate-100 text-slate-700 border-slate-200',
        in_progress: 'bg-amber-100 text-amber-700 border-amber-200',
        completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        cancelled: 'bg-rose-100 text-rose-700 border-rose-200',
    };

    const mats = purchaseItem.materials || [];
    const isGudangUser = ['admin_gudang', 'super_admin'].includes(auth.user.role);
    const canIssueMore = isGudangUser && ['pending', 'in_progress'].includes(activeProduction.status);

    const handleIssueMaterialsSubmit = (e, overrideBooking = false, overrideTolerance = false) => {
        e.preventDefault();
        router.post(route('production.start', activeProduction.id), {
            materials: issueQtys,
            override_booking: overrideBooking,
            override_tolerance: overrideTolerance,
            is_final_issue: isFinalIssue
        }, {
            preserveScroll: true
        });
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={`Produksi - ${activeProduction.spk_number}`} />

            <div className="py-6 lg:py-8">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    <Link
                        href={route('production.index')}
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        <IconArrowLeft className="w-4 h-4" />
                        Kembali ke Daftar Produksi
                    </Link>

                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Sidebar Navigation */}
                        {allProductions.length > 1 && (
                            <div className="w-full lg:w-80 shrink-0 space-y-4">
                                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Item & Warna di SPK ini</h3>
                                    <div className="space-y-2 max-h-[70vh] overflow-y-auto">
                                        {allProductions.map(p => {
                                            const isActive = p.id === activeProductionId;
                                            const itemColor = p.purchase_order_item?.color || '-';
                                            const itemSize = p.purchase_order_item?.size || '-';
                                            const itemProduct = p.purchase_order_item?.product?.name || '-';
                                            
                                            let statusColor = 'bg-slate-100 text-slate-600 border-slate-200/50';
                                            if (p.status === 'completed') statusColor = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                                            else if (p.status === 'in_progress') statusColor = 'bg-amber-50 text-amber-700 border-amber-100';
                                            
                                            return (
                                                <button
                                                    key={p.id}
                                                    onClick={() => {
                                                        setActiveProductionId(p.id);
                                                        setDismissedConflict(true);
                                                    }}
                                                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-1.5
                                                        ${isActive 
                                                            ? 'bg-violet-50/70 border-violet-300 ring-2 ring-violet-500/10 shadow-sm' 
                                                            : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                                                        }
                                                    `}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <span className="font-bold text-sm text-slate-800 line-clamp-1">{itemProduct}</span>
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${statusColor}`}>
                                                            {p.status === 'completed' ? 'Selesai' : p.status === 'in_progress' ? 'Proses' : 'Menunggu'}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-slate-500 font-medium flex items-center justify-between">
                                                        <span>Warna: <strong className="text-slate-700 font-bold">{itemColor}</strong></span>
                                                        <span>Size: <strong className="text-slate-700 font-bold">{itemSize}</strong></span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Detail Content */}
                        <div className="flex-1 space-y-6">
                            {/* Header Card */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-2xl border border-slate-200">
                                <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
                                            <IconBox className="w-6 h-6 text-violet-600" />
                                        </div>
                                        <div>
                                            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                                                SPK: {activeProduction.spk_number}
                                            </h1>
                                            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500 font-medium">
                                                <span className="flex items-center gap-1">
                                                    <IconDocument className="w-4 h-4" />
                                                    PO: {purchaseOrder?.po_number}
                                                </span>
                                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                                                <span>Alur: {activeProduction.route_type}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-3">
                                        <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${statusColors[activeProduction.status]}`}>
                                            {activeProduction.status === 'completed' ? 'Selesai' : activeProduction.status === 'in_progress' ? 'Proses Produksi' : activeProduction.status === 'cancelled' ? 'Dibatalkan' : 'Menunggu'}
                                        </div>
                                        {spkDocument && (
                                            <button 
                                                onClick={() => setShowSpkModal(true)}
                                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors shadow-sm"
                                            >
                                                <IconPrinter className="w-4 h-4" />
                                                Lihat SPK
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="p-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
                                        <div>
                                            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Produk</p>
                                            <p className="mt-1 font-semibold text-slate-800">{product.name}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Warna</p>
                                            <p className="mt-1 font-semibold text-slate-800">{purchaseItem?.color || '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Style</p>
                                            <p className="mt-1 font-semibold text-slate-800">{purchaseItem?.style || '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Size</p>
                                            <p className="mt-1 font-semibold text-slate-800">
                                                {purchaseItem?.sizes?.length > 0 
                                                    ? purchaseItem.sizes.map(s => s.size).join(', ') 
                                                    : (purchaseItem?.size || '-')}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Target Qty</p>
                                            <p className="mt-1 font-black text-violet-600 text-lg">
                                                {activeProduction.target_qty_kg ? (
                                                    <>
                                                        {Number(activeProduction.target_qty_kg).toLocaleString('id-ID')} kg
                                                        <span className="text-[11px] font-semibold text-slate-400 ml-2">
                                                            ({Number(activeProduction.target_qty).toLocaleString('id-ID')} {purchaseItem?.unit})
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>{Number(activeProduction.target_qty).toLocaleString('id-ID')} {purchaseItem?.unit}</>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Kebutuhan & Pengeluaran Bahan Baku Card */}
                            {activeProduction.status === 'pending' && (
                                <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 mb-6 flex items-start gap-3 shadow-sm">
                                    <span className="text-lg">⚠️</span>
                                    <div>
                                        <h4 className="font-bold text-sm">Produksi Belum Dimulai (Bahan Baku Belum Dikeluarkan)</h4>
                                        <p className="text-xs text-amber-700 mt-0.5 font-medium leading-relaxed">
                                            Silakan lakukan pengeluaran bahan baku di bawah untuk mengubah status SPK menjadi Aktif dan memulai tahapan produksi.
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-2xl border border-slate-200 p-6 mb-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                                    <div>
                                        <h3 className="text-lg font-black text-slate-900 tracking-tight">Kebutuhan & Pengeluaran Bahan Baku</h3>
                                        <p className="text-xs text-slate-500 mt-1 font-medium">Kelola pengeluaran bahan baku dari gudang untuk SPK ini secara parsial.</p>
                                    </div>
                                    {!mats.some(m => parseFloat(m.qty_needed || 0) > parseFloat(m.qty_issued || 0)) && (
                                        <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">
                                            <IconCheck className="w-3.5 h-3.5" /> Bahan Lengkap
                                        </span>
                                    )}
                                </div>

                                {activeProduction.booking_override === 'requested' && (
                                    <div className="mb-6 rounded-xl border shadow-sm overflow-hidden bg-white max-w-2xl">
                                        {['atasan', 'super_admin', 'admin_po'].includes(auth.user.role) ? (
                                            <div className="border-amber-200 bg-amber-50 p-4 text-center">
                                                <h4 className="text-xs font-black uppercase tracking-wider text-amber-800">⚠️ Butuh Persetujuan Ambil Alih Stok</h4>
                                                <p className="text-xs text-amber-700 font-medium mt-1 leading-relaxed">
                                                    Operator produksi meminta persetujuan untuk mengambil alih booking stok demi mendahulukan SPK ini.
                                                </p>
                                                <div className="mt-3 flex justify-center gap-2">
                                                    <button
                                                        onClick={() => router.post(route('production.approve-override', activeProduction.id), {}, { preserveScroll: true })}
                                                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm"
                                                    >
                                                        Setujui Ambil Alih
                                                    </button>
                                                    <button
                                                        onClick={() => router.post(route('production.reject-override', activeProduction.id), {}, { preserveScroll: true })}
                                                        className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 transition-colors shadow-sm"
                                                    >
                                                        Tolak
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="border-slate-200 bg-slate-50 p-4 text-center">
                                                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center justify-center gap-1.5">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                                    Menunggu Persetujuan Atasan
                                                </h4>
                                                <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                                                    Permintaan ambil alih booking stok sedang menunggu persetujuan dari Atasan / Admin PO / Super Admin.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeProduction.booking_override === 'approved' && (
                                    <div className="mb-6 bg-emerald-50 border border-emerald-200/60 rounded-xl p-4 text-center shadow-sm max-w-2xl">
                                        <h4 className="text-xs font-black uppercase tracking-wider text-emerald-800 flex items-center justify-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                            Ambil Alih Booking Disetujui
                                        </h4>
                                        <p className="text-xs text-emerald-700 font-medium mt-1 leading-relaxed">
                                            Pengambilan alih booking stok telah disetujui oleh Atasan / Admin PO. Anda sudah dapat mengeluarkan bahan baku sekarang.
                                        </p>
                                    </div>
                                )}

                                {(errors.error || flash?.error) && (
                                    <div className="mb-6 bg-rose-50 border border-rose-200/60 rounded-xl p-4 text-left shadow-sm flex items-start gap-3 transition-all duration-300 animate-in fade-in slide-in-from-top-4 max-w-2xl">
                                        <div className="w-8 h-8 rounded-lg bg-rose-100/80 flex items-center justify-center shrink-0 border border-rose-200/30">
                                            <svg className="w-4 h-4 text-rose-600 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                            </svg>
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-xs font-black text-rose-950 uppercase tracking-wider">Transaksi Gagal</h4>
                                            <p className="text-xs text-rose-700 font-semibold mt-1 leading-relaxed whitespace-pre-line">
                                                {errors.error || flash?.error}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left text-slate-600 border-collapse">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                                <th className="py-3 px-4">Nama Bahan</th>
                                                <th className="py-3 px-4 text-center">Spesifikasi Warna</th>
                                                <th className="py-3 px-4 text-right">Kebutuhan SPK</th>
                                                <th className="py-3 px-4 text-right">Sudah Keluar</th>
                                                <th className="py-3 px-4 text-right">Total Susut</th>
                                                <th className="py-3 px-4 text-right">Stok Fisik Gudang</th>
                                                <th className="py-3 px-4 text-right">Stok Bebas (Booking)</th>
                                                {canIssueMore && <th className="py-3 px-4 text-center w-36">Keluarkan Sekarang</th>}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {mats.length === 0 ? (
                                                <tr>
                                                    <td colSpan={canIssueMore ? 8 : 7} className="py-8 text-center text-slate-400">Tidak ada bahan baku yang terdaftar.</td>
                                                </tr>
                                            ) : (
                                                mats.map(m => {
                                                    const qtyNeeded = parseFloat(m.qty_needed || 0);
                                                    const qtyIssued = parseFloat(m.qty_issued || 0);
                                                    const remaining = Math.max(0, parseFloat((qtyNeeded - qtyIssued).toFixed(2)));
                                                    const physical = parseFloat(m.stock_physical || 0);
                                                    const available = parseFloat(m.stock_available || 0);
                                                    const isDone = remaining === 0;

                                                    return (
                                                        <tr key={m.id} className={`${isDone ? 'bg-slate-50/50 opacity-75' : ''}`}>
                                                            <td className="py-4 px-4 font-semibold text-slate-800">{m.material?.name || '-'}</td>
                                                            <td className="py-4 px-4 text-center">
                                                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">{m.color || '-'}</span>
                                                            </td>
                                                            <td className="py-4 px-4 text-right font-medium">{Number(qtyNeeded).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {m.unit || 'kg'}</td>
                                                            <td className="py-4 px-4 text-right text-slate-600">{Number(qtyIssued).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {m.unit || 'kg'}</td>
                                                            <td className="py-4 px-4 text-right font-bold text-slate-900">
                                                                {Number(remaining).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {m.unit || 'kg'}
                                                            </td>
                                                            <td className="py-4 px-4 text-right text-slate-600 font-medium">{Number(physical).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {m.unit || 'kg'}</td>
                                                            <td className="py-4 px-4 text-right text-slate-600">
                                                                <span className={available <= 0 && remaining > 0 ? 'text-rose-600 font-bold' : ''}>
                                                                    {Number(available).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {m.unit || 'kg'}
                                                                </span>
                                                            </td>
                                                            {canIssueMore && (
                                                                <td className="py-2 px-4 text-center">
                                                                    {physical <= 0 ? (
                                                                        <span className="text-xs text-slate-400 font-medium">Stok Habis</span>
                                                                    ) : (
                                                                        <div className="relative rounded-lg shadow-sm">
                                                                            <input
                                                                                type="number"
                                                                                step="any"
                                                                                min="0"
                                                                                max={physical}
                                                                                value={issueQtys[m.id] || ''}
                                                                                onChange={e => {
                                                                                    const val = e.target.value;
                                                                                    setIssueQtys(prev => ({
                                                                                        ...prev,
                                                                                        [m.id]: val
                                                                                    }));
                                                                                }}
                                                                                className="w-full text-right py-1 px-2 border border-slate-300 rounded-lg text-sm focus:ring-1 focus:ring-violet-500 focus:border-violet-500 font-semibold"
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </td>
                                                            )}
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {canIssueMore && (
                                    <div className="mt-6 border-t border-slate-100 pt-6">
                                        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                                            <div className="flex-1 space-y-4">
                                                <div className="flex items-start gap-2.5 text-slate-600">
                                                    <span className="text-sm shrink-0">💡</span>
                                                    <div className="text-xs leading-relaxed">
                                                        <strong className="text-slate-700">Petunjuk Pengeluaran Parsial:</strong>
                                                        <p className="mt-0.5 text-slate-500">Admin Gudang dapat menyesuaikan kuantitas bahan yang dikeluarkan dengan fisik stok di atas. Tekan tombol <strong>Keluarkan Bahan Baku</strong> untuk memproses.</p>
                                                    </div>
                                                </div>
                                                
                                                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none bg-white hover:bg-slate-100/50 border border-slate-200 px-3 py-2 rounded-xl transition-colors shadow-sm">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={isFinalIssue}
                                                        onChange={(e) => setIsFinalIssue(e.target.checked)}
                                                        className="rounded border-slate-300 text-violet-600 focus:ring-violet-500 w-4 h-4 cursor-pointer"
                                                    />
                                                    <span className="text-xs font-bold text-slate-700">Tandai sebagai Pengeluaran Terakhir (Cek Toleransi Penyusutan)</span>
                                                </label>
                                            </div>

                                            <div className="shrink-0 flex items-center">
                                                <button
                                                    type="button"
                                                    onClick={e => handleIssueMaterialsSubmit(e, false)}
                                                    disabled={processing || Object.values(issueQtys).every(v => !v || parseFloat(v) <= 0)}
                                                    className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold rounded-xl shadow-md shadow-violet-500/10 hover:shadow-violet-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none text-sm"
                                                >
                                                    <IconBox className="w-4 h-4" />
                                                    {processing ? 'Memproses...' : 'Keluarkan Bahan Baku'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeProduction.status === 'in_progress' && activeProduction.material_issued_at && (!steps[0] || steps[0].output_qty === null) && ['admin_gudang', 'super_admin'].includes(auth.user.role) && mats.some(m => parseFloat(m.qty_issued || 0) > 0) && (
                                    <div className="mt-6 bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center justify-between">
                                        <div>
                                            <h4 className="text-sm font-bold text-rose-900 flex items-center gap-2">
                                                <IconBox className="w-4 h-4" />
                                                Batalkan Pengeluaran Bahan
                                            </h4>
                                            <p className="text-xs text-rose-700 mt-1">Gunakan fitur ini jika ada instruksi darurat untuk mendahulukan SPK lain. Seluruh stok yang sudah dikeluarkan akan dikembalikan ke gudang secara otomatis.</p>
                                        </div>
                                        <button
                                            onClick={() => router.post(route('production.cancel-issue-material', activeProduction.id), {}, { preserveScroll: true })}
                                            className="px-4 py-2 bg-white text-rose-600 border border-rose-200 rounded-lg text-xs font-bold hover:bg-rose-50 shadow-sm transition-colors shrink-0"
                                        >
                                            Batal & Retur ke Gudang
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Timeline Tracker */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-2xl border border-slate-200 p-6 sm:p-8">
                                <div className="mb-6 border-b border-slate-100 pb-8">
                                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/60 shadow-inner">
                                        <ProductionTracker steps={steps} productionStatus={activeProduction.status} production={activeProduction} />
                                    </div>
                                </div>
                                
                                <div className="mb-6 mt-8">
                                    <h2 className="text-xl font-bold text-slate-900">Detail Pengerjaan & Update</h2>
                                    <p className="text-sm text-slate-500 mt-1">Perbarui progres produksi pada setiap tahap di bawah ini.</p>
                                </div>
                                
                                <ProductionTimeline steps={steps} production={activeProduction} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SPK Document Modal */}
            <Modal show={showSpkModal} onClose={() => setShowSpkModal(false)} maxWidth="3xl">
                <div className="p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <IconDocument className="w-6 h-6 text-slate-500" />
                            Pratinjau SPK Produksi
                        </h2>
                        <button onClick={() => setShowSpkModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                            <IconX className="w-6 h-6" />
                        </button>
                    </div>
                    <div className="max-h-[75vh] overflow-y-auto overflow-x-hidden rounded-xl">
                        {spkDocument ? (
                            <SuratPerintahKerja document={spkDocument} order={purchaseOrder} />
                        ) : (
                            <div className="text-center py-10 text-slate-500 bg-slate-50 border border-slate-200 rounded-xl">
                                Dokumen SPK tidak ditemukan.
                            </div>
                        )}
                    </div>
                    <div className="mt-6 flex justify-end">
                        <button 
                            onClick={() => setShowSpkModal(false)}
                            className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition-colors"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Booking Conflict Modal */}
            <Modal show={!!flash?.conflict && !dismissedConflict} onClose={() => setDismissedConflict(true)} maxWidth="lg">
                <div className="p-6 relative overflow-hidden bg-white">
                    {/* Background Glow */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-40 bg-amber-200 pointer-events-none"></div>

                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                                <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </span>
                            Bahan Baku Ter-booking PO Lain
                        </h2>
                        <button onClick={() => setDismissedConflict(true)} className="text-slate-400 hover:text-slate-600 transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Body Content */}
                    <div className="py-4 space-y-4">
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {flash?.conflict?.message}
                        </p>

                        <div className="bg-slate-50 border border-slate-200/60 rounded-xl overflow-hidden">
                            <div className="px-4 py-2 bg-slate-100/80 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wide">
                                Rincian Kebutuhan & Stok
                            </div>
                            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                                {flash?.conflict?.conflicts?.map((c, i) => (
                                    <div key={i} className="p-4 flex flex-col gap-1">
                                        <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
                                            <span>{c.name}</span>
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 font-bold uppercase tracking-wider">{c.color}</span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                                            <div>
                                                <span className="text-slate-400 block">Dibutuhkan:</span>
                                                <span className="font-bold text-slate-700">{c.needed} {c.unit}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block">Stok Fisik:</span>
                                                <span className="font-bold text-slate-700">{c.physical} {c.unit}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block">Stok Bebas:</span>
                                                <span className="font-bold text-rose-600">{c.available} {c.unit}</span>
                                            </div>
                                        </div>
                                        {c.booking_details && c.booking_details.length > 0 ? (
                                            <div className="mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-100/70 rounded-lg p-2">
                                                <span className="font-bold text-amber-900">Ter-booking oleh:</span>{' '}
                                                <div className="mt-1 space-y-1">
                                                    {c.booking_details.map((b, idx) => (
                                                        <div key={idx} className="flex justify-between items-center text-xs">
                                                            <span>• {b.po_number}</span>
                                                            <span className="font-bold text-amber-950">{b.qty} {b.unit}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : c.booking_pos && c.booking_pos.length > 0 ? (
                                            <div className="mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-100/70 rounded-lg p-2">
                                                <span className="font-bold text-amber-900">Ter-booking oleh PO:</span>{' '}
                                                <span className="font-semibold">{c.booking_pos.join(', ')}</span>
                                            </div>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {flash?.conflict?.can_override ? (
                            <div className="bg-amber-50 border border-amber-200/50 p-4 rounded-xl text-xs text-amber-800 leading-relaxed">
                                <strong>Catatan Otorisasi:</strong> Sebagai <strong>Atasan / Super Admin / Admin PO</strong>, Anda memiliki hak untuk mendahulukan produksi SPK ini dengan mengambil alih alokasi booking dari PO di atas.
                            </div>
                        ) : (
                            <div className="bg-rose-50 border border-rose-200/50 p-4 rounded-xl text-xs text-rose-800 leading-relaxed">
                                <strong>Akses Dibatasi:</strong> Jatah stok bahan ini telah di-booking oleh PO lain. Silakan kirim permintaan ke Atasan / Admin PO / Super Admin untuk mengambil alih jatah booking stok.
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-end">
                        <button
                            type="button"
                            onClick={() => setDismissedConflict(true)}
                            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            Tutup
                        </button>
                        {flash?.conflict?.can_override && auth.user.role !== 'admin_po' ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setDismissedConflict(true);
                                    handleStartProduction(true);
                                }}
                                className="px-5 py-2.5 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 shadow-md shadow-amber-100 rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Ambil Alih Stok & Keluarkan Bahan
                            </button>
                        ) : (
                            activeProduction.booking_override !== 'requested' && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDismissedConflict(true);
                                        router.post(route('production.request-override', activeProduction.id), {}, { preserveScroll: true });
                                    }}
                                    className="px-5 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 shadow-md shadow-violet-100 rounded-xl transition-all flex items-center justify-center gap-2"
                                >
                                    Minta Persetujuan Ambil Alih
                                </button>
                            )
                        )}
                    </div>
                </div>
            </Modal>

            {/* Tolerance Shortage Modal */}
            <Modal show={!!flash?.tolerance_shortage && !dismissedTolerance} onClose={() => setDismissedTolerance(true)} maxWidth="lg">
                <div className="p-6 relative overflow-hidden bg-white">
                    {/* Background Glow */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-40 bg-rose-200 pointer-events-none"></div>

                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center">
                                <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </span>
                            Batas Toleransi Penyusutan Terlampaui
                        </h2>
                        <button onClick={() => setDismissedTolerance(true)} className="text-slate-400 hover:text-slate-600 transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Body Content */}
                    <div className="py-4 space-y-4">
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {flash?.tolerance_shortage?.message}
                        </p>

                        <div className="bg-slate-50 border border-slate-200/60 rounded-xl overflow-hidden">
                            <div className="px-4 py-2 bg-slate-100/80 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wide">
                                Detail Bahan & Selisih Toleransi
                            </div>
                            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                                {flash?.tolerance_shortage?.shortages?.map((s, i) => (
                                    <div key={i} className="p-4 flex flex-col gap-1">
                                        <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
                                            <span>{s.name}</span>
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 font-bold uppercase tracking-wider">{s.color}</span>
                                        </div>
                                        <div className="grid grid-cols-4 gap-2 mt-2 text-xs">
                                            <div>
                                                <span className="text-slate-400 block">Dibutuhkan:</span>
                                                <span className="font-bold text-slate-700">
                                                    {Number(s.needed).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} {s.unit}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block">Stok Fisik:</span>
                                                <span className="font-bold text-slate-700">
                                                    {Number(s.physical).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} {s.unit}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block">Batas Toleransi:</span>
                                                <span className="font-bold text-slate-700">
                                                    {Number(s.allowed_tolerance).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} {s.unit}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-slate-400 block">Susut:</span>
                                                <span className="font-black text-rose-600">
                                                    {Number(s.missing).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} {s.unit}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-rose-50 border border-rose-200/50 p-4 rounded-xl text-xs text-rose-800 leading-relaxed">
                            <strong>Pemberitahuan Sistem:</strong> Menjalankan produksi meskipun melebihi batas toleransi penyusutan akan merekam aksi ini dalam log aktivitas dan **mengirimkan notifikasi peringatan otomatis ke Atasan / Super Admin**.
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-end">
                        <button
                            type="button"
                            onClick={() => setDismissedTolerance(true)}
                            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            Batal
                        </button>
                        {['admin_gudang', 'super_admin'].includes(auth.user.role) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setDismissedTolerance(true);
                                    handleStartProduction(false, true);
                                }}
                                className="px-5 py-2.5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-100 rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Tetap Lanjutkan & Beri Tahu Atasan
                            </button>
                        )}
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
