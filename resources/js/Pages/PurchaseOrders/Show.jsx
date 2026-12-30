import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';
import { useState } from 'react';
import SalesConfirmation from '@/Components/Documents/SalesConfirmation';
import SuratPerintahKerja from '@/Components/Documents/SuratPerintahKerja';
import ProformaInvoice from '@/Components/Documents/ProformaInvoice';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';

/* ─── Icons ─── */
function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconSend({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" /></svg>);
}
function IconPencil({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>);
}
function IconLock({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>);
}
function IconCheck({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>);
}
function IconX({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>);
}
function IconTrash({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>);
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
function IconAlertTriangle({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3Z" /></svg>);
}

const STATUS_CONFIG = {
    draft: { label: 'Draft', class: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
    submitted: { label: 'Menunggu ACC', class: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
    revision_requested: { label: 'Minta Revisi', class: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
    revision: { label: 'Perlu Revisi', class: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
    approved: { label: 'Disetujui', class: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
    in_production: { label: 'Produksi', class: 'bg-blue-50 text-blue-700 ring-blue-600/20' },
    completed: { label: 'Selesai', class: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20' },
    cancelled: { label: 'Dibatalkan', class: 'bg-red-50 text-red-700 ring-red-600/20' },
};

const DOC_TABS = [
    { key: 'overview', label: 'Overview', icon: IconOverview },
    { key: 'sc', label: 'Sales Contract', icon: IconDocumentText },
    { key: 'spk', label: 'Surat Perintah Kerja', icon: IconClipboardDocument },
    { key: 'pi', label: 'Proforma Invoice', icon: IconCurrency },
    { key: 'shrinkage', label: 'Penyusutan', icon: IconAlertTriangle },
];

export default function Show({ order, dyeingLoss = [], productionLoss = [] }) {
    const { auth } = usePage().props;
    const isWarehouseOrProduction = ['admin_gudang', 'produksi'].includes(auth.user?.role);
    const [activeDoc, setActiveDoc] = useState(isWarehouseOrProduction ? 'spk' : 'overview');
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
    const [confirmCompleteOpen, setConfirmCompleteOpen] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showRequestRevisionModal, setShowRequestRevisionModal] = useState(false);
    const [forceStatusData, setForceStatusData] = useState({ isOpen: false, status: '', label: '' });
    
    const { post: postReject, data: rejectData, setData: setRejectData, processing: rejectProcessing, errors: rejectErrors } = useForm({ revision_note: '' });
    const { post: postCancel, data: cancelData, setData: setCancelData, processing: cancelProcessing, errors: cancelErrors } = useForm({ cancellation_reason: '' });
    const { post: postRequestRevision, data: requestRevisionData, setData: setRequestRevisionData, processing: requestRevisionProcessing, errors: requestRevisionErrors } = useForm({ revision_request_reason: '' });

    const formatCurrency = (amount) => {
        if (order.currency === 'USD') {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount);
        }
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 4 }).format(amount);
    };

    const statusConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.draft;
    const scDoc = order.documents?.find(d => d.type === 'sc');
    const spkDoc = order.documents?.find(d => d.type === 'spk');
    const piDoc = order.documents?.find(d => d.type === 'pi');
    const isLocked = order.status === 'approved' || order.status === 'in_production' || order.status === 'completed' || order.status === 'cancelled';

    const isSuperAdmin = auth.user?.role === 'super_admin';
    const isAdminPo = auth.user?.role === 'admin_po';
    const canEdit = (order.status === 'draft' || order.status === 'submitted' || order.status === 'revision' || isSuperAdmin) && (isAdminPo || isSuperAdmin);
    const canDelete = (order.status === 'draft' || order.status === 'submitted' || isSuperAdmin) && (isAdminPo || isSuperAdmin);
    const canCancel = (order.status === 'draft' || order.status === 'submitted' || order.status === 'revision') && (isAdminPo || isSuperAdmin);

    const handleDelete = () => {
        setConfirmDeleteOpen(true);
    };

    const handleReject = (e) => {
        e.preventDefault();
        postReject(route('approvals.reject', order.id), {
            onSuccess: () => setShowRejectModal(false),
        });
    };

    const handleCancel = (e) => {
        e.preventDefault();
        postCancel(route('po.orders.cancel', order.id), {
            onSuccess: () => setShowCancelModal(false),
        });
    };

    const handleRequestRevision = (e) => {
        e.preventDefault();
        postRequestRevision(route('po.orders.request-revision', order.id), {
            onSuccess: () => setShowRequestRevisionModal(false),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title={`PO ${order.po_number}`} />

            <div className="py-6 lg:py-8">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

                    <Link
                        href={['admin_gudang', 'produksi'].includes(auth.user?.role) ? route('warehouse.operations') : route('po.orders.index')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali
                    </Link>

                    {/* Finance Approval Banner for PI */}
                    {['finance', 'super_admin', 'atasan'].includes(auth.user?.role) && (order.status === 'approved' || order.status === 'in_production') && (
                        <div className="mb-6 rounded-2xl bg-slate-50 border border-slate-200 p-5 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                        </svg>
                                        Persetujuan Proforma Invoice (PI ACC) oleh Finance
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Tanpa ada approval PI dari Finance, alur produksi (SPK) tidak akan dapat dimulai oleh gudang.
                                    </p>
                                </div>
                                <div>
                                    <button
                                        onClick={() => {
                                            router.post(route('finance.proforma-invoices.toggle-approval', order.id), {}, {
                                                preserveScroll: true
                                            });
                                        }}
                                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ring-1 ring-inset transition-colors cursor-pointer ${
                                            order.pi_approved_by_finance 
                                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 hover:bg-emerald-100'
                                                : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        {order.pi_approved_by_finance ? '✓ PI Approved by Finance' : 'Approve PI Sekarang'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Warehouse Warning if PI is not approved by Finance */}
                    {['admin_gudang', 'produksi'].includes(auth.user?.role) && (order.status === 'approved' || order.status === 'in_production') && !order.pi_approved_by_finance && (
                        <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-amber-800 text-xs font-semibold flex items-center gap-2">
                            <svg className="w-5 h-5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3Z" />
                            </svg>
                            <span>Proses produksi belum dapat dimulai karena Proforma Invoice (PI) sedang menunggu persetujuan (ACC) dari departemen Finansial.</span>
                        </div>
                    )}

                    {/* Header */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{order.po_number}</h1>
                                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${statusConf.class}`}>
                                    {statusConf.label}
                                </span>
                                {isLocked && <IconLock className="h-4 w-4 text-slate-400" />}
                            </div>
                            <p className="mt-1 text-sm text-slate-600">
                                Buyer: <span className="font-semibold text-slate-800">{order.buyer?.name}</span>
                                {order.buyer?.company && <span className="text-slate-500"> — {order.buyer.company}</span>}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            {canEdit && (
                                <Link
                                    href={route('po.orders.edit', order.id)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all"
                                >
                                    <IconPencil className="h-4 w-4" />
                                    {order.status === 'draft' ? 'Lanjutkan & Kirim' : (order.status === 'revision' ? 'Perbaiki & Kirim Ulang' : 'Edit')}
                                </Link>
                            )}
                            
                            {canDelete && (
                                <button
                                    onClick={handleDelete}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-all"
                                >
                                    <IconTrash className="h-4 w-4" />
                                    Hapus
                                </button>
                            )}

                            {canCancel && (
                                <button
                                    onClick={() => setShowCancelModal(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition-all hover:bg-rose-50"
                                >
                                    <IconX className="h-4 w-4" />
                                    Batalkan PO
                                </button>
                            )}

                            {order.status === 'approved' && isAdminPo && (
                                <button
                                    onClick={() => setShowRequestRevisionModal(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-600 transition-all hover:bg-amber-50"
                                >
                                    <IconPencil className="h-4 w-4" />
                                    Request Revisi
                                </button>
                            )}

                            {order.status === 'submitted' && ['super_admin', 'atasan'].includes(auth.user.role) && (
                                <button
                                    onClick={() => setConfirmApproveOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition-all hover:shadow-lg hover:-translate-y-0.5"
                                >
                                    <IconCheck className="h-4 w-4" />
                                    Setujui PO
                                </button>
                            )}

                            {((order.status === 'submitted' && ['super_admin', 'atasan'].includes(auth.user.role)) || (isSuperAdmin && order.status !== 'submitted' && order.status !== 'revision')) && (
                                <button
                                    onClick={() => setShowRejectModal(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition-all hover:bg-rose-50"
                                >
                                    <IconX className="h-4 w-4" />
                                    {order.status === 'submitted' ? 'Tolak / Revisi' : 'Ubah Status ke Revisi'}
                                </button>
                            )}

                            {['approved', 'in_production'].includes(order.status) && ['super_admin', 'admin_po', 'atasan'].includes(auth.user.role) && (
                                <button
                                    onClick={() => setConfirmCompleteOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500 bg-white px-4 py-2 text-sm font-semibold text-emerald-600 shadow-sm transition-all hover:bg-emerald-50"
                                >
                                    <IconCheck className="h-4 w-4" />
                                    Tandai Selesai
                                </button>
                            )}

                            {isSuperAdmin && (
                                <div className="flex items-center gap-2 border-l-2 border-slate-200 pl-4 ml-1">
                                    <span className="text-[10px] font-black text-rose-500 tracking-wider uppercase">Force Status:</span>
                                    <select 
                                        defaultValue={order.status}
                                        onChange={(e) => {
                                            const label = e.target.options[e.target.selectedIndex].text;
                                            setForceStatusData({ isOpen: true, status: e.target.value, label });
                                            e.target.value = order.status;
                                        }}
                                        className="rounded-lg border-slate-300 py-1.5 pl-3 pr-8 text-xs font-bold text-slate-700 shadow-sm focus:border-rose-500 focus:ring-rose-500 bg-rose-50/30"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="submitted">Menunggu ACC</option>
                                        <option value="revision">Perlu Revisi</option>
                                        <option value="approved">Disetujui</option>
                                        <option value="in_production">Sedang Produksi</option>
                                        <option value="completed">Selesai</option>
                                        <option value="cancelled">Dibatalkan</option>
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Revision Note */}
                    {order.status === 'revision' && order.revision_note && (
                        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4">
                            <p className="flex items-center gap-1.5 text-sm font-bold text-rose-700">
                                <IconClipboardDocument className="h-4 w-4" /> Catatan Revisi dari Atasan:
                            </p>
                            <p className="mt-1 text-sm text-rose-600">{order.revision_note}</p>
                        </div>
                    )}

                    {/* Cancel Note */}
                    {order.status === 'cancelled' && order.cancellation_reason && (
                        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
                            <p className="flex items-center gap-1.5 text-sm font-bold text-red-700">
                                <IconX className="h-4 w-4" /> Alasan Pembatalan:
                            </p>
                            <p className="mt-1 text-sm text-red-600">{order.cancellation_reason}</p>
                        </div>
                    )}

                    {/* Document Tabs */}
                    <div className="mb-4 grid grid-cols-2 gap-1 sm:flex sm:flex-wrap rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
                        {DOC_TABS.filter(tab => !isWarehouseOrProduction || tab.key === 'spk').map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveDoc(tab.key)}
                                className={`flex items-center justify-center gap-1.5 text-center rounded-lg px-2 py-2 text-xs sm:px-4 sm:text-sm font-semibold transition-all ${
                                    activeDoc === tab.key
                                        ? 'bg-indigo-600 text-white shadow-md'
                                        : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {tab.icon && <tab.icon className="h-4 w-4" />}
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    {activeDoc === 'overview' && (
                        <div className="grid gap-6 lg:grid-cols-2">
                            {/* Order Info */}
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                                <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
                                <div className="p-6 space-y-4">
                                    <h3 className="text-base font-bold text-slate-900">Informasi PO</h3>
                                    <dl className="space-y-3 text-sm">
                                        <div className="flex justify-between"><dt className="text-slate-500">Tanggal Order</dt><dd className="font-semibold text-slate-800">{new Date(order.order_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
                                        <div className="flex justify-between"><dt className="text-slate-500">Tanggal Kirim</dt><dd className="font-semibold text-slate-800">{order.delivery_date ? new Date(order.delivery_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</dd></div>
                                        <div className="flex justify-between"><dt className="text-slate-500">Dibuat oleh</dt><dd className="font-semibold text-slate-800">{order.creator?.name || '-'}</dd></div>
                                        <div className="flex justify-between"><dt className="text-slate-500">Mata Uang</dt><dd className="font-semibold text-slate-800">{order.currency}</dd></div>
                                        <div className="flex justify-between"><dt className="text-slate-500">PPN 11%</dt><dd className="font-semibold text-slate-800">{order.is_ppn ? 'Ya' : 'Tidak'}</dd></div>
                                        {order.approver && <div className="flex justify-between"><dt className="text-slate-500">Disetujui oleh</dt><dd className="font-semibold text-emerald-600">{order.approver.name}</dd></div>}
                                        <div className="flex justify-between border-t border-slate-100 pt-3"><dt className="text-slate-500 font-semibold">Total</dt><dd className="text-lg font-extrabold text-indigo-600">{formatCurrency(order.total_amount)}</dd></div>
                                    </dl>
                                    {order.note && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600"><span className="font-bold">Catatan:</span> {order.note}</p>}
                                </div>
                            </div>

                            {/* Items */}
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
                                                        <p className="text-xs text-slate-500">{item.description} {item.style && `· ${item.style}`} {item.size && `· ${item.size}`} {item.color && `· ${item.color}`}</p>
                                                    </div>
                                                    <span className="text-sm font-extrabold text-indigo-600 tabular-nums">{formatCurrency(item.total_price)}</span>
                                                </div>
                                                <p className="mt-1 text-xs text-slate-500">{Number(item.qty).toLocaleString('id-ID')} {item.unit} {item.price_per_unit > 0 ? `× ${formatCurrency(item.price_per_unit)}` : ''}</p>
                                                {item.unit === 'pcs' && item.sizes?.length > 0 && (
                                                    <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
                                                        <table className="w-full text-left text-xs text-slate-600">
                                                            <thead className="bg-slate-50 text-slate-700">
                                                                <tr>
                                                                    <th className="px-3 py-2 font-semibold">Size</th>
                                                                    <th className="px-3 py-2 font-semibold text-right">Qty (PCS)</th>
                                                                    {item.sizes.some(sz => sz.price_per_unit > 0) && (
                                                                        <th className="px-3 py-2 font-semibold text-right">Harga</th>
                                                                    )}
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-slate-100">
                                                                {item.sizes.map((sz, szIdx) => (
                                                                    <tr key={szIdx}>
                                                                        <td className="px-3 py-2">{sz.size}</td>
                                                                        <td className="px-3 py-2 text-right font-medium">{Number(sz.qty).toLocaleString('id-ID')}</td>
                                                                        {item.sizes.some(s => s.price_per_unit > 0) && (
                                                                            <td className="px-3 py-2 text-right font-medium text-slate-500">
                                                                                {sz.price_per_unit > 0 ? formatCurrency(sz.price_per_unit) : '-'}
                                                                            </td>
                                                                        )}
                                                                    </tr>
                                                                ))}
                                                                <tr className="bg-slate-50 font-bold text-slate-800">
                                                                    <td className="px-3 py-2 text-right">Total PCS</td>
                                                                    <td className="px-3 py-2 text-right text-indigo-600">{Number(item.qty).toLocaleString('id-ID')}</td>
                                                                    {item.sizes.some(s => s.price_per_unit > 0) && <td></td>}
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Materials */}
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

                            {/* Documents Status */}
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md lg:col-span-2">
                                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
                                <div className="p-6">
                                    <h3 className="mb-4 text-base font-bold text-slate-900">Dokumen</h3>
                                    <div className="grid gap-3 sm:grid-cols-3">
                                        {order.documents?.map((doc) => (
                                            <button key={doc.id} onClick={() => setActiveDoc(doc.type)} className="rounded-xl border border-slate-200 p-4 text-left transition-all hover:border-indigo-300 hover:shadow">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold uppercase text-slate-400">{doc.type.toUpperCase()}</span>
                                                    {doc.status === 'locked' ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 ring-1 ring-inset ring-emerald-500/20"><IconLock className="h-2.5 w-2.5" /> Terkunci</span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">{doc.status}</span>
                                                    )}
                                                </div>
                                                <p className="mt-2 font-mono text-sm font-bold text-slate-700">{doc.document_number}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeDoc === 'sc' && (scDoc ? <SalesConfirmation document={scDoc} order={order} /> : <div className="mt-6 rounded-2xl bg-white p-12 text-center text-slate-500 shadow-sm border border-slate-200">Dokumen belum di-generate atau tidak ditemukan.</div>)}
                    {activeDoc === 'spk' && (spkDoc ? <SuratPerintahKerja document={spkDoc} order={order} /> : <div className="mt-6 rounded-2xl bg-white p-12 text-center text-slate-500 shadow-sm border border-slate-200">Dokumen belum di-generate atau tidak ditemukan.</div>)}
                    {activeDoc === 'pi' && (piDoc ? <ProformaInvoice document={piDoc} order={order} auth={auth} /> : <div className="mt-6 rounded-2xl bg-white p-12 text-center text-slate-500 shadow-sm border border-slate-200">Dokumen belum di-generate atau tidak ditemukan.</div>)}

                    {activeDoc === 'shrinkage' && (
                        <div className="space-y-6 mt-6">
                            {/* KPI Overview Summary */}
                            <div className="grid gap-5 sm:grid-cols-3">
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total Susut Celup (Dyeing)</span>
                                    <span className="block text-2xl font-black text-amber-600 mt-2">
                                        {dyeingLoss.reduce((sum, d) => sum + parseFloat(d.total_loss || 0), 0).toLocaleString('id-ID')} <span className="text-xs font-semibold text-slate-400">kg</span>
                                    </span>
                                </div>
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total Susut Produksi (SPK)</span>
                                    <span className="block text-2xl font-black text-rose-600 mt-2">
                                        {productionLoss.reduce((sum, p) => sum + parseFloat(p.total_loss || 0), 0).toLocaleString('id-ID')} <span className="text-xs font-semibold text-slate-400">kg</span>
                                    </span>
                                </div>
                                <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-indigo-50/30 p-5 shadow-md">
                                    <span className="block text-xs font-bold text-indigo-500 uppercase tracking-wider">Grand Total Penyusutan</span>
                                    <span className="block text-3xl font-black text-indigo-700 mt-1">
                                        {(
                                            dyeingLoss.reduce((sum, d) => sum + parseFloat(d.total_loss || 0), 0) +
                                            productionLoss.reduce((sum, p) => sum + parseFloat(p.total_loss || 0), 0)
                                        ).toLocaleString('id-ID')} <span className="text-xs font-semibold text-indigo-400">kg</span>
                                    </span>
                                </div>
                            </div>

                            {/* Section Celup (Dyeing) */}
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                                <div className="h-1 bg-gradient-to-r from-amber-400 to-amber-500" />
                                <div className="p-6">
                                    <h3 className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                                        Penyusutan Tahap Celup (Dyeing PO)
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-1 font-medium">Data susut hasil celup dari vendor celup yang tercatat pada penerimaan celup.</p>
                                    
                                    <div className="mt-4 overflow-x-auto">
                                        <table className="w-full text-sm text-left text-slate-600 border-collapse">
                                            <thead>
                                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                                    <th className="py-3 px-4">Nama Bahan</th>
                                                    <th className="py-3 px-4">Target Warna</th>
                                                    <th className="py-3 px-4">Target Style</th>
                                                    <th className="py-3 px-4 text-right">Total Diterima</th>
                                                    <th className="py-3 px-4 text-right">Penyusutan (Susut)</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {dyeingLoss.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">Belum ada catatan penyusutan celup untuk PO ini.</td>
                                                    </tr>
                                                ) : (
                                                    dyeingLoss.map((d, i) => (
                                                        <tr key={i} className="hover:bg-slate-50/50">
                                                            <td className="py-3.5 px-4 font-semibold text-slate-800">{d.material_name}</td>
                                                            <td className="py-3.5 px-4">
                                                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-100">{d.color}</span>
                                                            </td>
                                                            <td className="py-3.5 px-4 text-slate-600 font-medium">{d.style || '-'}</td>
                                                            <td className="py-3.5 px-4 text-right tabular-nums text-slate-600">{Number(d.total_received || 0).toLocaleString('id-ID')} {d.unit}</td>
                                                            <td className="py-3.5 px-4 text-right tabular-nums font-bold text-amber-600">{Number(d.total_loss || 0).toLocaleString('id-ID')} {d.unit}</td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            {/* Section Produksi (SPK) */}
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                                <div className="h-1 bg-gradient-to-r from-rose-400 to-rose-500" />
                                <div className="p-6">
                                    <h3 className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                                        Penyusutan Tahap Pengerjaan Produksi (SPK)
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-1 font-medium">Data susut akumulatif dari setiap langkah pengerjaan SPK aktif.</p>
                                    
                                    <div className="mt-4 overflow-x-auto">
                                        <table className="w-full text-sm text-left text-slate-600 border-collapse">
                                            <thead>
                                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                                    <th className="py-3 px-4">No. SPK</th>
                                                    <th className="py-3 px-4">Nama Produk</th>
                                                    <th className="py-3 px-4">Nama Tahapan</th>
                                                    <th className="py-3 px-4 text-right">Penyusutan (Susut)</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {productionLoss.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={4} className="py-6 text-center text-slate-400 font-medium">Belum ada catatan penyusutan pengerjaan produksi untuk PO ini.</td>
                                                    </tr>
                                                ) : (
                                                    productionLoss.map((p, i) => (
                                                        <tr key={i} className="hover:bg-slate-50/50">
                                                            <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">{p.spk_number}</td>
                                                            <td className="py-3.5 px-4 text-slate-800 font-semibold">{p.product_name}</td>
                                                            <td className="py-3.5 px-4">
                                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">{p.step_name}</span>
                                                            </td>
                                                            <td className="py-3.5 px-4 text-right tabular-nums font-bold text-rose-600">{Number(p.total_loss || 0).toLocaleString('id-ID')} kg</td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Confirm Delete Modal */}
            <ConfirmActionModal 
                isOpen={confirmDeleteOpen}
                onClose={() => setConfirmDeleteOpen(false)}
                title="Hapus PO"
                message="Yakin ingin menghapus PO ini? Data yang sudah dihapus tidak dapat dikembalikan."
                actionUrl={route('po.orders.destroy', order.id)}
                actionMethod="delete"
                actionText="Hapus PO"
                actionColor="rose"
            />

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

            {/* Confirm Complete Modal */}
            <ConfirmActionModal 
                isOpen={confirmCompleteOpen}
                onClose={() => setConfirmCompleteOpen(false)}
                title="Tandai PO Selesai"
                message="Yakin ingin menandai PO ini sebagai Selesai? Jika selesai, PO ini tidak akan bisa dipilih lagi oleh staf gudang."
                actionUrl={route('po.orders.complete', order.id)}
                actionMethod="post"
                actionText="Tandai Selesai"
                actionColor="emerald"
                icon={<IconCheck className="w-8 h-8 text-emerald-600" />}
            />

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setShowRejectModal(false)} />
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            <div className="sm:flex sm:items-start">
                                <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-rose-100 sm:mx-0 sm:h-10 sm:w-10">
                                    <IconX className="h-6 w-6 text-rose-600" />
                                </div>
                                <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                                    <h3 className="text-lg font-bold leading-6 text-slate-900">Tolak / Revisi PO</h3>
                                    <div className="mt-2">
                                        <p className="text-sm text-slate-500 mb-4">Berikan catatan revisi agar Admin PO dapat memperbaiki pesanan ini.</p>
                                        <form onSubmit={handleReject} id="reject-form">
                                            <textarea
                                                value={rejectData.revision_note}
                                                onChange={e => setRejectData('revision_note', e.target.value)}
                                                rows="4"
                                                className="w-full rounded-xl border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm p-3"
                                                placeholder="Contoh: Tolong sesuaikan jumlah pesanan elastic band..."
                                                required
                                            />
                                            {rejectErrors.revision_note && <p className="mt-1 text-xs text-rose-600">{rejectErrors.revision_note}</p>}
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                            <button
                                type="submit"
                                form="reject-form"
                                disabled={rejectProcessing}
                                className="inline-flex w-full justify-center rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 sm:ml-3 sm:w-auto disabled:opacity-50"
                            >
                                {rejectProcessing ? 'Memproses...' : 'Kirim Catatan Revisi'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowRejectModal(false)}
                                disabled={rejectProcessing}
                                className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Modal */}
            {showCancelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setShowCancelModal(false)} />
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            <div className="sm:flex sm:items-start">
                                <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                                    <IconX className="h-6 w-6 text-red-600" />
                                </div>
                                <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                                    <h3 className="text-lg font-bold leading-6 text-slate-900">Batalkan PO</h3>
                                    <div className="mt-2">
                                        <p className="text-sm text-slate-500 mb-4">Berikan alasan kenapa PO ini dibatalkan.</p>
                                        <form onSubmit={handleCancel} id="cancel-form">
                                            <textarea
                                                value={cancelData.cancellation_reason}
                                                onChange={e => setCancelData('cancellation_reason', e.target.value)}
                                                rows="4"
                                                className="w-full rounded-xl border-slate-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-3"
                                                placeholder="Contoh: Salah input data produk..."
                                                required
                                            />
                                            {cancelErrors.cancellation_reason && <p className="mt-1 text-xs text-red-600">{cancelErrors.cancellation_reason}</p>}
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                            <button
                                type="submit"
                                form="cancel-form"
                                disabled={cancelProcessing}
                                className="inline-flex w-full justify-center rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:ml-3 sm:w-auto disabled:opacity-50"
                            >
                                {cancelProcessing ? 'Memproses...' : 'Batalkan PO'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowCancelModal(false)}
                                disabled={cancelProcessing}
                                className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto"
                            >
                                Kembali
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Request Revision Modal */}
            {showRequestRevisionModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setShowRequestRevisionModal(false)} />
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            <div className="sm:flex sm:items-start">
                                <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 sm:mx-0 sm:h-10 sm:w-10">
                                    <IconPencil className="h-6 w-6 text-amber-600" />
                                </div>
                                <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                                    <h3 className="text-lg font-bold leading-6 text-slate-900">Request Revisi PO</h3>
                                    <div className="mt-2">
                                        <p className="text-sm text-slate-500 mb-4">Berikan alasan mengapa Anda meminta revisi untuk PO yang sudah disetujui ini.</p>
                                        <form onSubmit={handleRequestRevision} id="request-revision-form">
                                            <textarea
                                                value={requestRevisionData.revision_request_reason}
                                                onChange={e => setRequestRevisionData('revision_request_reason', e.target.value)}
                                                rows="4"
                                                className="w-full rounded-xl border-slate-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm p-3"
                                                placeholder="Contoh: Ada perubahan jumlah dari pihak buyer..."
                                                required
                                            />
                                            {requestRevisionErrors.revision_request_reason && <p className="mt-1 text-xs text-rose-600">{requestRevisionErrors.revision_request_reason}</p>}
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                            <button
                                type="submit"
                                form="request-revision-form"
                                disabled={requestRevisionProcessing}
                                className="inline-flex w-full justify-center rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 sm:ml-3 sm:w-auto disabled:opacity-50"
                            >
                                {requestRevisionProcessing ? 'Memproses...' : 'Kirim Request'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowRequestRevisionModal(false)}
                                disabled={requestRevisionProcessing}
                                className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Force Status Modal */}
            {forceStatusData.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setForceStatusData({ isOpen: false, status: '', label: '' })} />
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-md">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            <div className="sm:flex sm:items-start">
                                <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-rose-100 sm:mx-0 sm:h-10 sm:w-10">
                                    <IconAlertTriangle className="h-6 w-6 text-rose-600" />
                                </div>
                                <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                                    <h3 className="text-lg font-bold leading-6 text-slate-900">Ubah Status Paksa (God Mode)</h3>
                                    <div className="mt-2">
                                        <p className="text-sm text-slate-500 mb-4">
                                            Anda akan merubah paksa PO ini menjadi status <span className="font-bold text-slate-900">"{forceStatusData.label}"</span>.
                                        </p>
                                        {['draft', 'submitted', 'revision', 'cancelled'].includes(forceStatusData.status) ? (
                                            <p className="text-sm text-rose-600 mb-4 font-medium bg-rose-50 p-3 rounded-lg border border-rose-100">
                                                <strong>Efek Domino:</strong> Karena Anda menarik mundur status, jika ada Surat Perintah Kerja (SPK) yang belum dikerjakan (Pending), <strong>sistem akan otomatis membatalkannya (Cancelled)</strong>. Pastikan Anda menarik kembali kertas fisik SPK dari pabrik agar tidak menjadi SPK hantu! Jika pabrik sudah terlanjur jalan, aksi ini akan diblokir.
                                            </p>
                                        ) : (
                                            <p className="text-sm text-slate-500 mb-4">
                                                Aksi ini akan melewati semua pengecekan normal dan bisa merubah otomatis riwayat pencatatan serta dokumen SPK.
                                            </p>
                                        )}
                                        <p className="text-sm font-semibold text-slate-700">Lanjutkan?</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                            <button
                                type="button"
                                onClick={() => {
                                    router.post(route('po.orders.force-status', order.id), { status: forceStatusData.status }, {
                                        preserveScroll: true,
                                        onSuccess: () => setForceStatusData({ isOpen: false, status: '', label: '' }),
                                    });
                                }}
                                className="inline-flex w-full justify-center rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 sm:ml-3 sm:w-auto"
                            >
                                Ya, Paksakan
                            </button>
                            <button
                                type="button"
                                onClick={() => setForceStatusData({ isOpen: false, status: '', label: '' })}
                                className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
