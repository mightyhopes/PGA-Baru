import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';

// Custom icons
const IconCheck = ({className="w-5 h-5"}) => <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>;
const IconX = ({className="w-5 h-5"}) => <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>;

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
        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${config.class}`}>
            {config.label}
        </span>
    );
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
    
    if (isProduksi && ['delivering', 'approved', 'rejected', 'failed'].includes(status)) {
        currentIndex = steps.length - 1; 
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

export default function Show({ auth, sample }) {
    const { flash } = usePage().props;
    const isProduksi = auth.user.role === 'produksi';
    const isPOOrAtasan = ['admin_po', 'atasan', 'super_admin'].includes(auth.user.role);

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        actionUrl: '',
        actionData: {},
        actionText: '',
        actionColor: 'indigo'
    });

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

    return (
        <>
            <AuthenticatedLayout user={auth.user}>
                <Head title={`Detail Request Sampel - ${sample.product_name}`} />

                <PageContainer>
                    <PageHeader
                        title="Detail Request Sampel"
                        subtitle={`Kelola dan lacak status variasi warna untuk item ${sample.product_name}`}
                    >
                        <Link
                            href={route('samples.index')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50"
                        >
                             Kembali ke Daftar
                        </Link>
                    </PageHeader>

                    {flash?.success && (
                        <div className="mt-4 bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-200 text-sm font-semibold">
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="mt-4 bg-rose-50 text-rose-700 p-4 rounded-xl border border-rose-200 text-sm font-semibold">
                            {flash.error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
                        {/* Left Column: Metadata & Client Info */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <h4 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 mb-4 uppercase tracking-wider">Informasi Klien</h4>
                                <div className="space-y-4 text-sm">
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium">Nama Perusahaan (PT)</p>
                                        <p className="text-sm font-bold text-slate-800 mt-0.5">{sample.buyer?.company || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium">Nama Kontak (CP)</p>
                                        <p className="text-sm font-semibold text-slate-700 mt-0.5">{sample.buyer?.name || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium">No. Telepon / HP</p>
                                        <p className="text-sm font-semibold text-slate-700 mt-0.5">{sample.buyer?.phone || '-'}</p>
                                    </div>
                                    {sample.buyer?.npwp && (
                                        <div>
                                            <p className="text-xs text-slate-400 font-medium">NPWP</p>
                                            <p className="text-sm font-semibold font-mono text-slate-700 mt-0.5">{sample.buyer.npwp}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <h4 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3 mb-4 uppercase tracking-wider">Spesifikasi Barang</h4>
                                <div className="space-y-4 text-sm">
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium">Nama / Jenis Barang</p>
                                        <p className="text-sm font-bold text-slate-800 mt-0.5">{sample.product_name}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium">Jenis Bahan</p>
                                        <p className="text-sm font-semibold text-slate-700 mt-0.5">{sample.material || '-'}</p>
                                    </div>
                                     <div>
                                         <p className="text-xs text-slate-400 font-medium">Ukuran (Size)</p>
                                         <p className="text-sm font-semibold text-slate-700 mt-0.5">{sample.size || '-'}</p>
                                     </div>
                                     {sample.dyeing_color_code && (
                                         <div>
                                             <p className="text-xs text-slate-400 font-medium">Kode Warna Celup (PT Celup)</p>
                                             <p className="text-sm font-bold text-emerald-700 mt-0.5">{sample.dyeing_color_code}</p>
                                         </div>
                                     )}
                                    {sample.tip_end && (
                                        <div>
                                            <p className="text-xs text-slate-400 font-medium">Tip End</p>
                                            <p className="text-sm font-semibold text-slate-700 mt-0.5">{sample.tip_end}</p>
                                        </div>
                                    )}
                                    {sample.buyer_request_date && (
                                         <div>
                                             <p className="text-xs text-slate-400 font-medium">Tanggal Permintaan Buyer</p>
                                             <p className="text-sm font-semibold text-slate-700 mt-0.5">
                                                 {new Date(sample.buyer_request_date).toLocaleDateString('id-ID', {
                                                     day: 'numeric',
                                                     month: 'long',
                                                     year: 'numeric'
                                                 })}
                                             </p>
                                         </div>
                                     )}
                                     <div>
                                         <p className="text-xs text-slate-400 font-medium">Tanggal Input Sistem</p>
                                         <p className="text-sm font-semibold text-slate-700 mt-0.5">
                                             {new Date(sample.created_at).toLocaleDateString('id-ID', {
                                                 day: 'numeric',
                                                 month: 'long',
                                                 year: 'numeric'
                                             })}
                                         </p>
                                     </div>
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium">Dibuat Oleh</p>
                                        <p className="text-sm font-semibold text-slate-700 mt-0.5">{sample.creator?.name || '-'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Variants List */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-slate-800 uppercase tracking-wider">Detail Varian Warna & Style</h3>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col gap-6 relative overflow-hidden">
                                {/* Top Banner Row */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Varian Saat Ini</span>
                                            {sample.reject_count > 0 && (
                                                <span className="inline-flex items-center rounded-md bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold text-rose-700 ring-1 ring-inset ring-rose-600/10">
                                                    {sample.reject_count}x Ditolak (Revisi)
                                                </span>
                                            )}
                                        </div>
                                         <div className="text-base font-bold text-slate-800 mt-0.5">
                                             Warna: <span className="text-violet-700">{sample.color || '-'}</span> 
                                             {sample.color_standard && <span className="text-slate-500 font-normal"> ({sample.color_standard})</span>} 
                                             {sample.style && <span className="text-slate-400 font-normal"> | Style: {sample.style}</span>}
                                             {sample.dyeing_color_code && (
                                                 <span className="text-emerald-700 font-bold ml-2"> 
                                                     | Kode Celup: {sample.dyeing_color_code}
                                                 </span>
                                             )}
                                         </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div>
                                            <span className="block text-[10px] font-bold uppercase text-slate-400 text-right">No. Kode</span>
                                            {sample.sample_number ? (
                                                <span className="font-mono text-sm font-bold text-violet-700">{sample.sample_number}</span>
                                            ) : (
                                                <span className="text-xs text-slate-400 italic">Belum Dikirim</span>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-0.5">Status</span>
                                            <StatusBadge status={sample.status} />
                                        </div>
                                    </div>
                                </div>

                                {/* Progress Tracker */}
                                <div className="px-2">
                                    <SampleTracker status={sample.status} isProduksi={isProduksi} />
                                </div>

                                {/* Rejection History Table */}
                                {sample.rejection_history && sample.rejection_history.length > 0 && (
                                    <div className="bg-rose-50/30 rounded-2xl border border-rose-200/60 overflow-hidden shadow-sm">
                                        <div className="bg-rose-50 px-4 py-3 border-b border-rose-100 flex items-center gap-2">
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
                                                            <td className="px-4 py-2.5 text-center font-bold text-slate-400">{hIdx + 1}</td>
                                                            <td className="px-4 py-2.5 font-mono font-bold text-rose-700">{hist.sample_number}</td>
                                                            <td className="px-4 py-2.5 text-slate-700 font-medium whitespace-pre-wrap">{hist.reason}</td>
                                                            <td className="px-4 py-2.5 text-slate-500 font-medium">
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

                                {/* Legacy Rejected Codes Fallback */}
                                {(!sample.rejection_history || sample.rejection_history.length === 0) && sample.rejected_sample_numbers && sample.rejected_sample_numbers.length > 0 && (
                                    <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100/50 text-xs">
                                        <span className="font-bold text-rose-800 flex items-center gap-1.5 mb-1.5">
                                            <svg className="w-4 h-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                            </svg>
                                            Riwayat Nomor Kode Ditolak (Revisi):
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            {sample.rejected_sample_numbers.map((oldNum, oIdx) => (
                                                <span key={oIdx} className="font-mono bg-white text-rose-700 px-2.5 py-1 rounded-lg font-bold border border-rose-200 shadow-sm">
                                                    {oldNum}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Actions Panel */}
                                {isPOOrAtasan && ['pending', 'in_production', 'completed_production', 'delivering'].includes(sample.status) && (
                                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                                        {sample.status === 'pending' && (
                                            <button onClick={() => updateStatus(sample.id, 'in_production')} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700">
                                                Mulai Proses
                                            </button>
                                        )}
                                        {sample.status === 'in_production' && (
                                            <button onClick={() => updateStatus(sample.id, 'completed_production')} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700">
                                                Selesai Proses
                                            </button>
                                        )}
                                        {sample.status === 'completed_production' && (
                                            <button onClick={() => updateStatus(sample.id, 'delivering')} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700">
                                                Kirim ke Buyer
                                            </button>
                                        )}
                                        {sample.status === 'delivering' && (
                                            <>
                                                <button onClick={() => decideSample(sample.id, 'acc')} className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-emerald-700 shadow-sm transition-all hover:bg-emerald-100">
                                                    Diterima (ACC Buyer)
                                                </button>
                                                <button onClick={() => decideSample(sample.id, 'reject')} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-5 py-2.5 text-xs font-bold text-rose-700 shadow-sm transition-all hover:bg-rose-100">
                                                    Ditolak (Minta Revisi)
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}

                                {isProduksi && (
                                    <div className="border-t border-slate-100 pt-4 text-center">
                                        <div className="inline-block bg-violet-50 text-violet-800 text-xs font-semibold px-4 py-2.5 rounded-xl border border-violet-100 max-w-xl">
                                            {sample.status === 'pending' && "Pemberitahuan: Silakan mulai proses pengerjaan varian warna ini. Laporkan ke Admin PO jika sudah selesai."}
                                            {sample.status === 'in_production' && (
                                                sample.reject_count > 0 
                                                    ? `Pemberitahuan: Varian warna direvisi (${sample.reject_count}x ditolak). Silakan mulai proses perbaikan sampel.` 
                                                    : "Pemberitahuan: Proses pengerjaan sedang berjalan. Harap selesaikan pembuatan sampel."
                                            )}
                                            {sample.status === 'completed_production' && "Pemberitahuan: Proses pengerjaan selesai. Menunggu Admin PO mengirim sampel ke Buyer."}
                                            {sample.status === 'delivering' && "Pemberitahuan: Sampel sedang dikirim ke Buyer."}
                                            {sample.status === 'approved' && "Pemberitahuan: Sampel telah disetujui (ACC) oleh Buyer."}
                                            {sample.status === 'failed' && "Pemberitahuan: Sampel telah gagal (ditolak 3 kali)."}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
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
