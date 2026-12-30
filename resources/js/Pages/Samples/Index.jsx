import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import SimplePagination from '@/Components/SimplePagination';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';
import { IconCube } from '@/Components/UI/Icons';

// Custom icons
const IconPlus = ({className="w-5 h-5"}) => <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>;
const IconCheck = ({className="w-5 h-5"}) => <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>;
const IconX = ({className="w-5 h-5"}) => <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>;
const IconSearch = ({className="w-5 h-5"}) => <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>;

const STATUS_CONFIG = {
    pending: { label: 'Siap Proses', class: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500' },
    in_production: { label: 'Sedang Proses', class: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    completed_production: { label: 'Selesai Proses', class: 'bg-indigo-100 text-indigo-700', dot: 'bg-indigo-500' },
    delivering: { label: 'Dikirim', class: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500' },
    approved: { label: 'Selesai', class: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
    rejected: { label: 'Dibatalkan', class: 'bg-rose-100 text-rose-700', dot: 'bg-rose-500' },
    failed: { label: 'Gagal', class: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
};

function StatusBadge({ status }) {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
    return (
        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase whitespace-nowrap ${config.class}`}>
            {config.label}
        </span>
    );
}

function getProgressName(status) {
    switch(status) {
        case 'pending': return 'Belum Mulai';
        case 'in_production': return 'Sedang Proses';
        case 'completed_production': return 'Selesai Proses';
        case 'delivering': return 'Sedang Dikirim';
        case 'approved': return 'ACC Buyer';
        case 'rejected': return 'Ditolak';
        case 'failed': return 'Gagal';
        default: return 'Belum Mulai';
    }
}

function getProgressDotClass(status) {
    if (['pending'].includes(status)) return 'bg-slate-300';
    if (['in_production', 'delivering'].includes(status)) return 'bg-amber-400';
    if (['completed_production', 'approved'].includes(status)) return 'bg-emerald-500';
    return 'bg-rose-500';
}

function SampleTracker({ status, isProduksi }) {
    let steps = [
        { key: 'pending', label: 'Request Dibuat' },
        { key: 'in_production', label: 'Sedang Proses' },
        { key: 'completed_production', label: 'Selesai Proses' },
    ];
    
    if (!isProduksi) {
        steps.push({ key: 'delivering', label: 'Sedang Dikirim' });
    }
    
    let currentIndex = steps.findIndex(s => s.key === status);
    
    // For Produksi, if status is delivering/approved/etc, max out the tracker
    if (isProduksi && ['delivering', 'approved', 'rejected', 'failed'].includes(status)) {
        currentIndex = steps.length - 1; // Selesai Proses
    }
    
    const isFinished = !isProduksi && ['approved', 'rejected', 'failed'].includes(status);
    if (isFinished) currentIndex = steps.length;
    
    const totalSegments = isProduksi ? steps.length - 1 : steps.length;
    
    return (
        <div className="flex flex-col sm:flex-row items-center justify-between w-full relative pt-4 pb-2">
            <div className="hidden sm:block absolute left-0 top-[28px] w-full h-1 bg-slate-200 -z-10 rounded-full" />
            <div className="hidden sm:block absolute left-0 top-[28px] h-1 bg-emerald-500 -z-10 rounded-full transition-all duration-500" 
                 style={{ width: (isFinished || (isProduksi && currentIndex === steps.length - 1)) ? '100%' : `${Math.max(0, (currentIndex / totalSegments) * 100)}%` }} />
                 
            {steps.map((step, idx) => {
                const isActive = currentIndex === idx;
                const isPassed = isFinished || currentIndex > idx;
                
                return (
                    <div key={step.key} className="flex flex-col items-center gap-2 px-2 relative z-10 w-full sm:w-auto mb-4 sm:mb-0">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold transition-all ${
                            isPassed ? 'bg-emerald-500 shadow-md shadow-emerald-500/20 border-2 border-emerald-500' : isActive ? 'bg-amber-500 ring-4 ring-amber-100 shadow-md shadow-amber-500/20 border-2 border-amber-500' : 'bg-slate-200 text-slate-500 border-2 border-slate-100'
                        }`}>
                            {isPassed ? <IconCheck className="w-4 h-4" /> : (idx + 1)}
                        </div>
                        <span className={`text-xs font-bold whitespace-nowrap ${isActive ? 'text-amber-600' : isPassed ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {step.label}
                        </span>
                    </div>
                );
            })}
            
            {!isProduksi && (
                <div className="flex flex-col items-center gap-2 px-2 relative z-10 w-full sm:w-auto">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold transition-all ${
                         status === 'approved' ? 'bg-emerald-500 shadow-md border-2 border-emerald-500' : ['rejected', 'failed'].includes(status) ? 'bg-rose-500 shadow-md border-2 border-rose-500' : 'bg-slate-200 text-slate-500 border-2 border-slate-100'
                     }`}>
                         {status === 'approved' ? <IconCheck className="w-4 h-4" /> : ['rejected', 'failed'].includes(status) ? <IconX className="w-4 h-4" /> : 5}
                     </div>
                     <span className={`text-xs font-bold whitespace-nowrap ${
                         status === 'approved' ? 'text-emerald-600' : ['rejected', 'failed'].includes(status) ? 'text-rose-600' : 'text-slate-400'
                     }`}>
                         {status === 'rejected' ? 'Ditolak Buyer' : status === 'failed' ? 'Gagal' : 'Selesai'}
                     </span>
                </div>
            )}
        </div>
    );
}

export default function Index({ auth, samples, filters = {} }) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'active');

    const isPOOrAtasan = ['admin_po', 'atasan', 'super_admin'].includes(auth.user.role);
    const isProduksi = auth.user.role === 'produksi';

    const [expandedRows, setExpandedRows] = useState({});
    const isRejectMode = filters.mode === 'reject';
    
    const handleRejectModeToggle = () => {
        const newMode = isRejectMode ? 'normal' : 'reject';
        router.get(route('samples.index'), { search, status: statusFilter, mode: newMode }, { preserveState: true });
    };
    
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        actionUrl: '',
        actionData: {},
        actionText: '',
        actionColor: 'indigo'
    });

    const toggleRow = (id) => {
        setExpandedRows(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const updateStatus = (id, newStatus) => {
        setConfirmModal({
            isOpen: true,
            title: newStatus === 'in_production' ? 'Mulai Proses Pengerjaan' : newStatus === 'completed_production' ? 'Selesaikan Proses Pengerjaan' : 'Kirim Sampel Ke Buyer',
            message: `Apakah Anda yakin ingin memperbarui status sampel ini?`,
            actionUrl: route('samples.update-status', id),
            actionData: { status: newStatus },
            actionText: 'Ya, Lanjutkan',
            actionColor: 'indigo'
        });
    };

    const decideSample = (id, decision) => {
        setConfirmModal({
            isOpen: true,
            title: decision === 'acc' ? 'Setujui Sampel (ACC)' : 'Revisi Sampel',
            message: decision === 'acc' ? 'Apakah Anda yakin ingin menyetujui sampel ini?' : 'Apakah Anda yakin sampel ini perlu direvisi/dibuat ulang?',
            actionUrl: route('samples.decide', id),
            actionData: { decision },
            actionText: decision === 'acc' ? 'Setujui (ACC)' : 'Tolak & Revisi',
            actionColor: decision === 'acc' ? 'emerald' : 'rose',
            hasInput: true,
            inputLabel: decision === 'acc' ? 'Kode Warna Celup (PT Celup)' : 'Alasan Penolakan (Revisi)',
            inputRequired: true,
            inputPlaceholder: decision === 'acc' ? 'Masukkan kode warna celup unik di sini...' : 'Tuliskan alasan detail penolakan sampel di sini...',
            inputKey: decision === 'acc' ? 'dyeing_color_code' : 'rejection_reason',
            inputType: decision === 'acc' ? 'text' : 'textarea'
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('samples.index'), { search, status: statusFilter, mode: filters.mode }, { preserveState: true });
    };

    const handleStatusChange = (newStatus) => {
        setStatusFilter(newStatus);
        router.get(route('samples.index'), { search, status: newStatus, mode: filters.mode }, { preserveState: true });
    };

    const statusOptions = [
        { key: 'all', label: 'Semua Status' },
        { key: 'pending', label: 'Siap Proses' },
        { key: 'in_production', label: 'Sedang Proses' },
        { key: 'completed_production', label: 'Selesai Proses' },
        { key: 'delivering', label: 'Dikirim' },
        { key: 'approved', label: 'Selesai (ACC)' },
        { key: 'rejected', label: 'Sedang Direvisi' },
        { key: 'failed', label: 'Gagal' },
    ];

    return (
        <>
            <AuthenticatedLayout user={auth.user}>
                <Head title="Daftar Sampel" />

                <PageContainer>
                    
                    <PageHeader 
                        title="Daftar Request Sampel"
                        description="Pantau progres permintaan sampel dari awal hingga selesai."
                        icon={IconCube}
                    >
                        {isPOOrAtasan && (
                            <Link 
                                href={route('samples.create')}
                                className="inline-flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-white/30 active:scale-95"
                            >
                                <IconPlus className="w-5 h-5" />
                                Buat Request Sampel
                            </Link>
                        )}
                    </PageHeader>

                    <div className="mt-8 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-violet-50 text-violet-600 rounded-xl">
                                    <IconCube className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold text-slate-900">Request Sampel</h3>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                                <form onSubmit={handleSearch} className="relative w-full sm:w-80">
                                    <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Cari No. Sampel atau produk..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:border-violet-500 focus:ring-violet-500 transition-colors"
                                    />
                                </form>
                                <button
                                    onClick={handleRejectModeToggle}
                                    className={`w-full sm:w-auto px-4 py-2 text-sm font-bold rounded-xl transition-all border whitespace-nowrap ${
                                        isRejectMode 
                                            ? 'bg-rose-50 text-rose-600 border-rose-200 shadow-sm' 
                                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 shadow-sm'
                                    }`}
                                >
                                    {isRejectMode ? 'Kembali ke Normal' : 'Data Khusus Reject'}
                                </button>
                            </div>
                        </div>
                        {!isRejectMode && (
                            <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex gap-2 overflow-x-auto">
                                {statusOptions.map(opt => (
                                    <button
                                        key={opt.key}
                                        onClick={() => handleStatusChange(opt.key)}
                                        className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors
                                            ${statusFilter === opt.key ? 'bg-violet-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}
                                        `}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            {isRejectMode ? (
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-rose-50/50 border-b border-rose-100">
                                            <th className="px-6 py-4 text-left text-xs font-bold text-rose-600 uppercase tracking-wider">NO. SAMPEL (REJECT)</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">PT BUYER</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">PRODUK / ITEM</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">STYLE</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">BAHAN BAKU</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">WARNA</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-1/4">ALASAN REJECT</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">WAKTU REJECT</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {samples.data.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="px-6 py-12 text-center">
                                                    <div className="flex flex-col items-center">
                                                        <IconCube className="w-12 h-12 text-slate-300" />
                                                        <p className="mt-2 text-sm font-medium text-slate-500">Tidak ada data reject ditemukan pada halaman ini.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            samples.data.map((reject, idx) => (
                                                <tr key={idx} className="hover:bg-rose-50/30 transition-colors">
                                                    <td className="px-6 py-4 align-top font-mono font-bold text-rose-600 whitespace-nowrap">{reject.sample_number}</td>
                                                    <td className="px-6 py-4 align-top">
                                                        <div className="text-sm font-bold text-slate-900">{reject.parent.buyer?.company || '-'}</div>
                                                    </td>
                                                    <td className="px-6 py-4 align-top">
                                                        <div className="text-sm font-bold text-slate-900">{reject.parent.product_name}</div>
                                                    </td>
                                                    <td className="px-6 py-4 align-top">
                                                        <div className="text-sm font-bold text-slate-900">{reject.parent.style || '-'}</div>
                                                    </td>
                                                    <td className="px-6 py-4 align-top">
                                                        <div className="text-sm font-bold text-slate-900">{reject.parent.material || '-'}</div>
                                                    </td>
                                                    <td className="px-6 py-4 align-top">
                                                        <div className="text-sm font-bold text-slate-900">{reject.parent.color || '-'}</div>
                                                        {reject.parent.color_standard && (
                                                            <div className="text-xs text-slate-500 mt-0.5 font-mono bg-slate-100 inline-block px-1.5 py-0.5 rounded border border-slate-200 whitespace-nowrap">
                                                                {reject.parent.color_standard}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 align-top">
                                                        <p className="text-sm text-slate-700 whitespace-pre-wrap">{reject.reason}</p>
                                                    </td>
                                                    <td className="px-6 py-4 align-top whitespace-nowrap">
                                                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-md border border-slate-200 whitespace-nowrap">
                                                            {new Date(reject.rejected_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            ) : (
                                <table className="w-full">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-200">
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">NO. SAMPEL</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">PT BUYER</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">PRODUK / ITEM</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">STYLE</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">BAHAN BAKU</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">WARNA</th>
                                        <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">STATUS & PROGRES</th>
                                        <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-40">AKSI</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {samples.data.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="px-6 py-12 text-center">
                                                <div className="flex flex-col items-center">
                                                    <IconCube className="w-12 h-12 text-slate-300" />
                                                    <p className="mt-2 text-sm font-medium text-slate-500">Tidak ada data sampel ditemukan.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        samples.data.map(sample => {
                                            const isCompleted = ['approved', 'failed'].includes(sample.status);
                                            const isExpanded = expandedRows[sample.id];

                                            return (
                                                <React.Fragment key={sample.id}>
                                                    <tr className={`hover:bg-slate-50 transition-colors group ${isExpanded ? 'bg-slate-50/50 border-b border-slate-100' : ''}`}>
                                                        {/* Column 1: NO. SAMPEL */}
                                                        <td className="px-6 py-4 align-top">
                                                            {sample.sample_number ? (
                                                                <span className="font-mono text-sm font-bold text-violet-700">{sample.sample_number}</span>
                                                            ) : (
                                                                <span className="text-xs text-slate-400 italic font-semibold">Belum Ada Kode</span>
                                                            )}
                                                            {sample.reject_count > 0 && (
                                                                <div className="mt-2">
                                                                    <span className="text-[10px] bg-rose-50 text-rose-600 px-2 py-1 rounded-md font-bold border border-rose-200">
                                                                        Reject {sample.reject_count}x
                                                                    </span>
                                                                </div>
                                                            )}
                                                            {sample.rejected_sample_numbers && sample.rejected_sample_numbers.length > 0 && (
                                                                <div className="mt-1.5 text-[10px] text-slate-400 flex flex-wrap gap-1 items-center">
                                                                    <span className="font-semibold text-slate-500">Prev:</span>
                                                                    {sample.rejected_sample_numbers.map((oldNum, oIdx) => (
                                                                        <span key={oIdx} className="font-mono bg-slate-50 text-slate-500 px-1 py-0.5 rounded border border-slate-200 whitespace-nowrap">
                                                                            {oldNum}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </td>

                                                        {/* Column 2: PT BUYER */}
                                                        <td className="px-6 py-4 align-top">
                                                            <div className="text-sm font-bold text-slate-900">{sample.buyer?.company || '-'}</div>
                                                            <div className="text-xs text-slate-500 mt-0.5 font-medium">{sample.buyer?.name || '-'}</div>
                                                            {sample.buyer_request_date && (
                                                                <div className="text-[10px] text-slate-500 mt-1.5 font-bold">
                                                                    Tanggal Permintaan Buyer: <span className="text-slate-600">{new Date(sample.buyer_request_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                                                </div>
                                                            )}
                                                        </td>

                                                        {/* Column 3: PRODUK / ITEM */}
                                                        <td className="px-6 py-4 align-top">
                                                            <div className="text-sm font-bold text-slate-900">{sample.product_name}</div>
                                                            {(sample.size || sample.tip_end) && (
                                                                <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                                                                    {sample.size && <div>Size: <span className="font-semibold text-slate-700">{sample.size}</span></div>}
                                                                    {sample.tip_end && <div>Tip: <span className="font-semibold text-slate-700">{sample.tip_end}</span></div>}
                                                                </div>
                                                            )}
                                                        </td>

                                                        {/* Column 4: STYLE */}
                                                        <td className="px-6 py-4 align-top">
                                                            <div className="text-sm text-slate-700 font-medium">{sample.style || '-'}</div>
                                                        </td>

                                                        {/* Column 5: BAHAN BAKU */}
                                                        <td className="px-6 py-4 align-top">
                                                            <div className="text-sm text-slate-700 font-medium">{sample.material || '-'}</div>
                                                        </td>

                                                        {/* Column 6: WARNA */}
                                                        <td className="px-6 py-4 align-top">
                                                             <div className="text-sm font-bold text-slate-900">{sample.color || '-'}</div>
                                                             {sample.color_standard && (
                                                                 <div className="text-xs text-slate-500 mt-0.5 font-mono bg-slate-100 inline-block px-1.5 py-0.5 rounded border border-slate-200 whitespace-nowrap">
                                                                     {sample.color_standard}
                                                                 </div>
                                                             )}
                                                             {sample.dyeing_color_code && (
                                                                 <div className="text-xs text-emerald-700 font-bold mt-1.5 whitespace-nowrap">
                                                                     Celup: {sample.dyeing_color_code}
                                                                 </div>
                                                             )}
                                                         </td>

                                                        {/* Column 7: STATUS & PROGRES */}
                                                        <td className="px-6 py-4 align-top text-center">
                                                            <StatusBadge status={sample.status} />
                                                            <div className="mt-2 flex flex-col items-center justify-center gap-1 text-xs">
                                                                <div className="flex items-center gap-1.5">
                                                                    <span className={`w-2 h-2 rounded-full ${getProgressDotClass(sample.status)}`}></span>
                                                                    <span className="font-medium text-slate-600">{getProgressName(sample.status)}</span>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        {/* Column 8: AKSI */}
                                                        <td className="px-6 py-4 align-top text-center">
                                                            <div className="flex flex-col items-center justify-center gap-2">
                                                                {isPOOrAtasan && !isCompleted && (
                                                                    <div className="flex flex-col gap-1.5 w-full">
                                                                        {sample.status === 'pending' && (
                                                                            <button onClick={() => updateStatus(sample.id, 'in_production')} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-bold text-slate-700 shadow-sm transition-all hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700 w-full">
                                                                                Mulai Proses
                                                                            </button>
                                                                        )}
                                                                        {sample.status === 'in_production' && (
                                                                            <button onClick={() => updateStatus(sample.id, 'completed_production')} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-bold text-slate-700 shadow-sm transition-all hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 w-full">
                                                                                Selesai Proses
                                                                            </button>
                                                                        )}
                                                                        {sample.status === 'completed_production' && (
                                                                            <button onClick={() => updateStatus(sample.id, 'delivering')} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-bold text-slate-700 shadow-sm transition-all hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700 w-full">
                                                                                Kirim ke Buyer
                                                                            </button>
                                                                        )}
                                                                        {sample.status === 'delivering' && (
                                                                            <div className="flex gap-1 w-full">
                                                                                <button onClick={() => decideSample(sample.id, 'acc')} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1.5 text-[10px] font-bold text-emerald-700 shadow-sm transition-all hover:bg-emerald-100">
                                                                                    ACC
                                                                                </button>
                                                                                <button onClick={() => decideSample(sample.id, 'reject')} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2 py-1.5 text-[10px] font-bold text-rose-700 shadow-sm transition-all hover:bg-rose-100">
                                                                                    Tolak
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                <div className="flex items-center justify-center gap-1.5 w-full mt-0.5">
                                                                    <button
                                                                        onClick={() => toggleRow(sample.id)}
                                                                        className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 text-[10px] font-bold text-slate-600 hover:text-violet-700 bg-slate-100 hover:bg-violet-100 rounded-md transition-colors border border-slate-200"
                                                                    >
                                                                        Progres <svg className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    {/* Expanded Tracker Row */}
                                                    {isExpanded && (
                                                        <tr className="bg-slate-50/80 border-b-2 border-slate-200">
                                                            <td colSpan="8" className="p-0">
                                                                <div className="px-8 py-6 shadow-inner border-t border-slate-200/60 bg-white/50">
                                                                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">
                                                                        Progres & Riwayat - Sampel <span className="text-violet-700">{sample.sample_number || 'Belum Ada Kode'}</span>
                                                                    </h4>
                                                                    
                                                                    <div className="mb-6">
                                                                        <SampleTracker status={sample.status} isProduksi={isProduksi} />
                                                                    </div>

                                                                    {sample.rejection_history && sample.rejection_history.length > 0 && (
                                                                        <div className="bg-rose-50/30 rounded-xl border border-rose-200/60 overflow-hidden shadow-sm max-w-4xl mx-auto">
                                                                            <div className="bg-rose-50 px-4 py-2 border-b border-rose-100 flex items-center gap-2">
                                                                                <svg className="w-4 h-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                                                </svg>
                                                                                <span className="font-extrabold text-rose-900 text-xs uppercase tracking-wider">
                                                                                    Riwayat Penolakan & Revisi
                                                                                </span>
                                                                            </div>
                                                                            <div className="overflow-x-auto">
                                                                                <table className="min-w-full divide-y divide-rose-100/40 text-left text-xs">
                                                                                    <thead className="bg-rose-50/50 text-rose-800 font-bold uppercase tracking-wider text-[10px]">
                                                                                        <tr>
                                                                                            <th className="px-4 py-2 w-12 text-center">No</th>
                                                                                            <th className="px-4 py-2 w-44">Nomor Kode Sampel</th>
                                                                                            <th className="px-4 py-2">Alasan Penolakan</th>
                                                                                            <th className="px-4 py-2 w-48">Waktu Penolakan</th>
                                                                                        </tr>
                                                                                    </thead>
                                                                                    <tbody className="divide-y divide-rose-100/30 bg-white/70">
                                                                                        {sample.rejection_history.map((hist, hIdx) => (
                                                                                            <tr key={hIdx} className="hover:bg-rose-50/10">
                                                                                                <td className="px-4 py-2 text-center font-bold text-slate-400">{hIdx + 1}</td>
                                                                                                <td className="px-4 py-2 font-mono font-bold text-rose-700">{hist.sample_number}</td>
                                                                                                <td className="px-4 py-2 text-slate-700 font-medium whitespace-pre-wrap">{hist.reason}</td>
                                                                                                <td className="px-4 py-2 text-slate-500 font-medium">
                                                                                                    {new Date(hist.rejected_at).toLocaleString('id-ID', {
                                                                                                        day: 'numeric',
                                                                                                        month: 'short',
                                                                                                        year: 'numeric',
                                                                                                        hour: '2-digit',
                                                                                                        minute: '2-digit'
                                                                                                    })}
                                                                                                </td>
                                                                                            </tr>
                                                                                        ))}
                                                                                    </tbody>
                                                                                </table>
                                                                            </div>
                                                                        </div>
                                                                    )}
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
                            )}
                        </div>
                        
                        {samples.data.length > 0 && (
                            <div className="border-t border-slate-100">
                                <SimplePagination links={samples.links} currentPage={samples.current_page} />
                            </div>
                        )}
                    </div>
                </PageContainer>
            </AuthenticatedLayout>
            <ConfirmActionModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                title={confirmModal.title}
                message={confirmModal.message}
                actionUrl={confirmModal.actionUrl}
                actionData={confirmModal.actionData}
                actionText={confirmModal.actionText}
                actionColor={confirmModal.actionColor}
                hasInput={confirmModal.hasInput}
                inputLabel={confirmModal.inputLabel}
                inputRequired={confirmModal.inputRequired}
                inputPlaceholder={confirmModal.inputPlaceholder}
                inputKey={confirmModal.inputKey}
                inputType={confirmModal.inputType}
            />
        </>
    );
}
