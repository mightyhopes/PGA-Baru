import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import SalesConfirmation from '@/Components/Documents/SalesConfirmation';
import SuratPerintahKerja from '@/Components/Documents/SuratPerintahKerja';
import ProformaInvoice from '@/Components/Documents/ProformaInvoice';
import Modal from '@/Components/Modal';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';

function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconCheck({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>);
}
function IconX({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>);
}

function IconOverview({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" /></svg>);
}
function IconDocumentText({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>);
}
function IconClipboardDocument({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V8.25ZM6.75 21h10.5A2.25 2.25 0 0 0 19.5 18.75V8.25A2.25 2.25 0 0 0 17.25 6H15M15 6V4.5M15 6h-3.75m3.75 0v1.5m0 0h-3.75" /></svg>);
}
function IconCurrency({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>);
}

const DOC_TABS = [
    { key: 'overview', label: 'Overview', icon: IconOverview },
    { key: 'sc', label: 'SC', icon: IconDocumentText },
    { key: 'spk', label: 'SPK', icon: IconClipboardDocument },
    { key: 'pi', label: 'PI', icon: IconCurrency },
];

export default function Show({ order }) {
    const [activeDoc, setActiveDoc] = useState('overview');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
    const [confirmGrantRevisionOpen, setConfirmGrantRevisionOpen] = useState(false);
    const [confirmRejectRevisionOpen, setConfirmRejectRevisionOpen] = useState(false);
    const rejectForm = useForm({ revision_note: '' });

    const formatCurrency = (amount, currency = 'IDR') => {
        if (currency === 'USD') {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount);
        }
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 4 }).format(amount);
    };

    const scDoc = order.documents?.find(d => d.type === 'sc');
    const spkDoc = order.documents?.find(d => d.type === 'spk');
    const piDoc = order.documents?.find(d => d.type === 'pi');

    const handleApprove = () => {
        setConfirmApproveOpen(true);
    };

    const handleReject = (e) => {
        e.preventDefault();
        rejectForm.post(route('approvals.reject', order.id), {
            onSuccess: () => setShowRejectModal(false),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Review PO ${order.po_number}`} />

            <div className="py-6 lg:py-8">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

                    <Link
                        href={route('approvals.index')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Daftar Persetujuan
                    </Link>

                    {/* Header */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Review: {order.po_number}</h1>
                            <p className="mt-1 text-sm text-slate-600">Buyer: <span className="font-semibold">{order.buyer?.name}</span> · Total: <span className="font-extrabold text-indigo-600">{formatCurrency(order.total_amount, order.currency)}</span></p>
                        </div>

                        {order.status === 'submitted' && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setShowRejectModal(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-rose-300 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition-all hover:bg-rose-50 hover:border-rose-400"
                                >
                                    <IconX className="h-4 w-4" />
                                    Tolak / Revisi
                                </button>
                                <button
                                    onClick={handleApprove}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition-all hover:shadow-lg hover:-translate-y-0.5"
                                >
                                    <IconCheck className="h-4 w-4" />
                                    Setujui PO
                                </button>
                            </div>
                        )}
                        {order.status === 'revision_requested' && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setConfirmRejectRevisionOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:border-slate-400"
                                >
                                    <IconX className="h-4 w-4" />
                                    Tolak Permintaan Revisi
                                </button>
                                <button
                                    onClick={() => setConfirmGrantRevisionOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-amber-200 transition-all hover:shadow-lg hover:-translate-y-0.5"
                                >
                                    <IconCheck className="h-4 w-4" />
                                    Izinkan Revisi
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Revision Request Note */}
                    {order.status === 'revision_requested' && order.revision_request_reason && (
                        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <p className="flex items-center gap-1.5 text-sm font-bold text-amber-700">
                                <IconClipboardDocument className="h-4 w-4" /> Alasan Permintaan Revisi dari Admin PO:
                            </p>
                            <p className="mt-1 text-sm text-amber-600">{order.revision_request_reason}</p>
                        </div>
                    )}

                    {/* Doc Tabs */}
                    <div className="mb-4 flex flex-wrap gap-1 rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
                        {DOC_TABS.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveDoc(tab.key)}
                                className={`flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                                    activeDoc === tab.key ? 'bg-amber-500 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {tab.icon && <tab.icon className="h-4 w-4" />}
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Overview */}
                    {activeDoc === 'overview' && (
                        <div className="grid gap-6 lg:grid-cols-2">
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                                <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
                                <div className="p-6 space-y-4">
                                    <h3 className="text-base font-bold text-slate-900">Informasi PO</h3>
                                    <dl className="space-y-3 text-sm">
                                        <div className="flex justify-between"><dt className="text-slate-500">Tanggal Order</dt><dd className="font-semibold text-slate-800">{new Date(order.order_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
                                        <div className="flex justify-between"><dt className="text-slate-500">Tanggal Kirim</dt><dd className="font-semibold text-slate-800">{order.delivery_date ? new Date(order.delivery_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</dd></div>
                                        <div className="flex justify-between"><dt className="text-slate-500">Dibuat oleh</dt><dd className="font-semibold text-slate-800">{order.creator?.name}</dd></div>
                                        <div className="flex justify-between border-t border-slate-100 pt-3"><dt className="font-semibold text-slate-500">Total</dt><dd className="text-lg font-extrabold text-indigo-600">{formatCurrency(order.total_amount, order.currency)}</dd></div>
                                    </dl>
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                                <div className="h-1 bg-gradient-to-r from-indigo-400 to-violet-500" />
                                <div className="p-6">
                                    <h3 className="mb-4 text-base font-bold text-slate-900">Item Pesanan ({order.items?.length || 0})</h3>
                                    <div className="space-y-3">
                                        {order.items?.map((item, i) => (
                                            <div key={i} className="rounded-xl bg-slate-50 p-4">
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800">{item.product?.name}</p>
                                                        <p className="text-xs text-slate-500">{item.description} {item.size && `· ${item.size}`} {item.color && `· ${item.color}`}</p>
                                                    </div>
                                                    <span className="text-sm font-extrabold text-indigo-600 tabular-nums">{formatCurrency(item.total_price, order.currency)}</span>
                                                </div>
                                                <p className="mt-1 text-xs text-slate-500">{Number(item.qty).toLocaleString('id-ID')} {item.unit} × {formatCurrency(item.price_per_unit, order.currency)}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {order.materials?.length > 0 && (
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md lg:col-span-2">
                                    <div className="h-1 bg-gradient-to-r from-violet-400 to-purple-500" />
                                    <div className="p-6">
                                        <h3 className="mb-4 text-base font-bold text-slate-900">Kebutuhan Produksi</h3>
                                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                            {order.materials.map((mat, i) => (
                                                <div key={i} className="rounded-xl bg-slate-50 p-4">
                                                    <p className="text-sm font-bold text-slate-800">{mat.material?.name}</p>
                                                    <p className="text-xs text-slate-500">{mat.color?.name || 'Semua warna'}</p>
                                                    <p className="mt-1 text-sm font-extrabold text-violet-600">{Number(mat.qty_needed).toLocaleString('id-ID')} {mat.unit}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeDoc === 'sc' && (scDoc ? <SalesConfirmation document={scDoc} order={order} /> : <div className="mt-6 rounded-2xl bg-white p-12 text-center text-slate-500 shadow-sm border border-slate-200">Dokumen belum di-generate atau tidak ditemukan.</div>)}
                    {activeDoc === 'spk' && (spkDoc ? <SuratPerintahKerja document={spkDoc} order={order} /> : <div className="mt-6 rounded-2xl bg-white p-12 text-center text-slate-500 shadow-sm border border-slate-200">Dokumen belum di-generate atau tidak ditemukan.</div>)}
                    {activeDoc === 'pi' && (piDoc ? <ProformaInvoice document={piDoc} order={order} /> : <div className="mt-6 rounded-2xl bg-white p-12 text-center text-slate-500 shadow-sm border border-slate-200">Dokumen belum di-generate atau tidak ditemukan.</div>)}
                </div>
            </div>

            {/* Reject Modal */}
            <Modal show={showRejectModal} onClose={() => setShowRejectModal(false)} maxWidth="md">
                <div className="p-6">
                    <h3 className="text-lg font-bold text-slate-900">Tolak / Revisi PO</h3>
                    <p className="mt-1 text-sm text-slate-500">Berikan catatan apa yang perlu diperbaiki oleh Admin PO.</p>

                    <form onSubmit={handleReject} className="mt-4 space-y-4">
                        <div>
                            <label className="text-sm font-semibold text-slate-700">Catatan Revisi <span className="text-rose-500">*</span></label>
                            <textarea
                                value={rejectForm.data.revision_note}
                                onChange={e => rejectForm.setData('revision_note', e.target.value)}
                                rows="4"
                                className="mt-1 w-full rounded-xl border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                                placeholder="Jelaskan apa yang perlu diperbaiki..."
                                required
                            />
                            {rejectForm.errors.revision_note && <p className="mt-1 text-xs text-rose-600">{rejectForm.errors.revision_note}</p>}
                        </div>

                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={() => setShowRejectModal(false)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                                Batal
                            </button>
                            <button type="submit" disabled={rejectForm.processing} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-200 hover:shadow-lg disabled:opacity-50">
                                {rejectForm.processing ? 'Mengirim...' : 'Kirim Catatan Revisi'}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>

            {/* Confirm Approve Modal */}
            <ConfirmActionModal 
                isOpen={confirmApproveOpen}
                onClose={() => setConfirmApproveOpen(false)}
                title="Setujui PO"
                message="Yakin ingin MENYETUJUI PO ini? Semua dokumen terkait (SC, SPK, Proforma Invoice) akan otomatis dikunci dan diterbitkan. Status pesanan akan berubah menjadi Disetujui."
                actionUrl={route('approvals.approve', order.id)}
                actionMethod="post"
                actionText="Ya, Setujui PO"
                actionColor="emerald"
                icon={<IconCheck className="w-8 h-8 text-emerald-600" />}
            />

            {/* Confirm Grant Revision Modal */}
            <ConfirmActionModal 
                isOpen={confirmGrantRevisionOpen}
                onClose={() => setConfirmGrantRevisionOpen(false)}
                title="Izinkan Revisi PO"
                message="Yakin ingin mengizinkan revisi PO ini? Status PO akan kembali menjadi 'Perlu Revisi' dan data SPK/Produksi yang berstatus pending akan dibatalkan/di-reset."
                actionUrl={route('approvals.grant-revision', order.id)}
                actionMethod="post"
                actionText="Ya, Izinkan Revisi"
                actionColor="amber"
                icon={<IconCheck className="w-8 h-8 text-amber-600" />}
            />

            {/* Confirm Reject Revision Modal */}
            <ConfirmActionModal 
                isOpen={confirmRejectRevisionOpen}
                onClose={() => setConfirmRejectRevisionOpen(false)}
                title="Tolak Permintaan Revisi"
                message="Yakin ingin menolak permintaan revisi PO ini? PO akan tetap berstatus Disetujui dan tidak bisa diubah."
                actionUrl={route('approvals.reject-revision', order.id)}
                actionMethod="post"
                actionText="Ya, Tolak Permintaan"
                actionColor="slate"
                icon={<IconX className="w-8 h-8 text-slate-600" />}
            />
        </AuthenticatedLayout>
    );
}
