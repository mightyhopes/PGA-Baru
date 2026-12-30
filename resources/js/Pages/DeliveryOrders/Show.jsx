import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, useForm, router } from '@inertiajs/react';
import { IconCheck, IconX, IconTruck, IconBox, IconAlertTriangle, IconPrinter } from '@/Components/Icons';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';
import SuratJalanDocument from '@/Components/DeliveryOrder/SuratJalanDocument';
import LabelKardusDocument from '@/Components/DeliveryOrder/LabelKardusDocument';
import InvoiceDocument from '@/Components/DeliveryOrder/InvoiceDocument';
import InvoiceCustomsDocument from '@/Components/DeliveryOrder/InvoiceCustomsDocument';
import PackingListDocument from '@/Components/DeliveryOrder/PackingListDocument';
import DeliveryTracker from '@/Components/DeliveryTracker';

function IconOverview({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" /></svg>);
}
function IconDocumentText({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>);
}
function IconClipboardDocument({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V8.25ZM6.75 21h10.5A2.25 2.25 0 0 0 19.5 18.75V8.25A2.25 2.25 0 0 0 17.25 6H15M15 6V4.5M15 6h-3.75m3.75 0v1.5m0 0h-3.75" /></svg>);
}
function IconBanknotes({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" /></svg>);
}

function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconTrash({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>);
}
function IconPencil({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>);
}
function IconList({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>);
}

const STATUS_CONFIG = {
    'pending_approval': { label: 'Menunggu ACC', class: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500 animate-pulse' },
    'needs_revision': { label: 'Perlu Revisi', class: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500' },
    'approved': { label: 'Siap Dikirim', class: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
    'sedang_dikirim': { label: 'Sedang Dikirim', class: 'bg-blue-50 text-blue-700 ring-blue-600/20', dot: 'bg-blue-500' },
    'selesai': { label: 'Selesai', class: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20', dot: 'bg-indigo-500' },
};

const DOC_TABS = [
    { key: 'overview', label: 'Overview', icon: IconOverview },
    { key: 'sj', label: 'Surat Jalan', icon: IconDocumentText },
    { key: 'label', label: 'Label', icon: IconClipboardDocument },
    { key: 'packing_list', label: 'Packing List', icon: IconList },
    { key: 'invoice', label: 'Invoice', icon: IconBanknotes },
];

export default function Show({ deliveryOrder }) {
    const { auth } = usePage().props;
    const isGudang = auth.user.role === 'admin_gudang';
    const isPO = auth.user.role === 'admin_po' || auth.user.role === 'super_admin';
    const isManager = auth.user.role === 'atasan' || auth.user.role === 'super_admin';

    const [activeDoc, setActiveDoc] = useState('overview');
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
    const [confirmDispatchOpen, setConfirmDispatchOpen] = useState(false);
    const [confirmCompleteOpen, setConfirmCompleteOpen] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [forceStatusData, setForceStatusData] = useState({ isOpen: false, status: '', label: '' });

    // Lifted state for Invoice (IDR) to prevent resetting when switching tabs
    const [exchangeRateInput, setExchangeRateInput] = useState(
        deliveryOrder.exchange_rate ? deliveryOrder.exchange_rate.toString().replace('.', ',') : ''
    );
    const [exchangeRate, setExchangeRate] = useState(deliveryOrder.exchange_rate || '');
    
    // Lifted state for approver name shared across Invoice documents
    const [approverName, setApproverName] = useState(deliveryOrder.approver_name || '');
    
    // Dedicated state for packing list to separate its signatory from the invoice
    const [packingListApprover, setPackingListApprover] = useState(deliveryOrder.packing_list_approver || '');

    const handleSaveDetails = (newName, newRate, newPackingApprover) => {
        router.put(route('po.delivery-orders.update-invoice-details', deliveryOrder.id), {
            approver_name: newName,
            exchange_rate: newRate,
            packing_list_approver: newPackingApprover,
        }, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const { post: postReject, data: rejectData, setData: setRejectData, processing: rejectProcessing, errors: rejectErrors } = useForm({ revision_note: '' });

    const handleReject = (e) => {
        e.preventDefault();
        postReject(route('po.delivery-orders.reject', deliveryOrder.id), {
            onSuccess: () => setShowRejectModal(false),
        });
    };

    const order = deliveryOrder.purchase_order;
    const buyer = deliveryOrder.buyer || order?.buyer;
    const st = STATUS_CONFIG[deliveryOrder.status] || { label: deliveryOrder.status, class: 'bg-slate-100 text-slate-600 ring-slate-500/20', dot: 'bg-slate-500' };

    const hasElastic = deliveryOrder.items?.some(item => {
        const name = (item.purchase_order_item?.product?.name || '').toLowerCase();
        const style = (item.purchase_order_item?.style || '').toLowerCase();
        return name.includes('elastic') || style.includes('elastic');
    });
    const hasNonElastic = deliveryOrder.items?.some(item => {
        const name = (item.purchase_order_item?.product?.name || '').toLowerCase();
        const style = (item.purchase_order_item?.style || '').toLowerCase();
        return !name.includes('elastic') && !style.includes('elastic');
    });
    let packageLabel = "Jumlah Box/Karung";
    if (hasElastic && !hasNonElastic) packageLabel = "Jumlah Box";
    if (!hasElastic && hasNonElastic) packageLabel = "Jumlah Karung";

    let totalUnit = "Box/Krg";
    if (hasElastic && !hasNonElastic) totalUnit = "Box";
    if (!hasElastic && hasNonElastic) totalUnit = "Karung";

    // Extract unique PO numbers from items
    const poNumbers = Array.from(new Set(deliveryOrder.items?.map(item => item.purchase_order_item?.purchase_order?.po_number).filter(Boolean)));

    const isSuperAdmin = auth.user.role === 'super_admin';
    const isFinanceApproved = deliveryOrder.invoice_approved_by_finance && deliveryOrder.packing_list_approved_by_finance;
    const canDelete = (deliveryOrder.status === 'pending_approval' && (isGudang || isManager)) || isSuperAdmin;
    const canEdit = (deliveryOrder.status === 'needs_revision' && (isGudang || isManager)) || isSuperAdmin;
    const canApprove = deliveryOrder.status === 'pending_approval' && isPO;
    const canDispatch = deliveryOrder.status === 'approved' && (isGudang || isManager) && isFinanceApproved;
    const canComplete = deliveryOrder.status === 'sedang_dikirim' && (isGudang || isManager);
    const canPrint = ['approved', 'sedang_dikirim', 'selesai'].includes(deliveryOrder.status) || isSuperAdmin;

    return (
        <AuthenticatedLayout>
            <Head title={`Surat Jalan - ${deliveryOrder.do_number}`} />

            <div className="py-6 lg:py-8">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

                    <Link
                        href={typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('back') === 'finance' ? route('finance.invoices.index') : route('po.delivery-orders.index')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        {typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('back') === 'finance' ? 'Kembali ke Rekap Invoice' : 'Kembali ke Daftar'}
                    </Link>

                    {/* Finance Approval Banner */}
                    {['finance', 'super_admin', 'atasan'].includes(auth.user.role) && (
                        <div className="mb-6 rounded-2xl bg-slate-50 border border-slate-200 p-5 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                        </svg>
                                        Persetujuan Finansial (Finance ACC)
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Tanpa ada approval dari Finance, Surat Jalan tidak akan dapat diberangkatkan oleh gudang.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <button
                                        onClick={() => {
                                            router.post(route('finance.invoices.toggle-invoice-approval', deliveryOrder.id), {}, {
                                                preserveScroll: true
                                            });
                                        }}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ring-1 ring-inset transition-colors cursor-pointer ${
                                            deliveryOrder.invoice_approved_by_finance 
                                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 hover:bg-emerald-100'
                                                : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        {deliveryOrder.invoice_approved_by_finance ? '✓ Invoice Approved' : 'Approve Invoice'}
                                    </button>

                                    <button
                                        onClick={() => {
                                            router.post(route('finance.invoices.toggle-packing-list-approval', deliveryOrder.id), {}, {
                                                preserveScroll: true
                                            });
                                        }}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ring-1 ring-inset transition-colors cursor-pointer ${
                                            deliveryOrder.packing_list_approved_by_finance 
                                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 hover:bg-emerald-100'
                                                : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        {deliveryOrder.packing_list_approved_by_finance ? '✓ Packing List Approved' : 'Approve Packing List'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Warehouse Warning if not approved by Finance */}
                    {!['finance', 'super_admin', 'atasan'].includes(auth.user.role) && (!deliveryOrder.invoice_approved_by_finance || !deliveryOrder.packing_list_approved_by_finance) && (
                        <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-amber-800 text-xs font-semibold flex items-center gap-2">
                            <svg className="w-5 h-5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3Z" />
                            </svg>
                            <span>Barang belum dapat dikirim karena Invoice dan Packing List sedang menunggu persetujuan (ACC) dari departemen Finansial.</span>
                        </div>
                    )}

                    {/* Header */}
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{deliveryOrder.do_number}</h1>
                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${st.class}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                                    {st.label}
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-600">
                                PO: <span className="font-semibold text-slate-800">{poNumbers.join(', ') || order?.po_number || '-'}</span>
                                {buyer && <> — <span className="text-slate-500">{buyer.name}</span></>}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {canEdit && (
                                <Link
                                    href={route('po.delivery-orders.edit', deliveryOrder.id)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-50 transition-all"
                                >
                                    <IconPencil className="h-4 w-4" />
                                    Perbaiki
                                </Link>
                            )}
                            {canDelete && (
                                <button
                                    onClick={() => setConfirmDeleteOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-all"
                                >
                                    <IconTrash className="h-4 w-4" />
                                    Batalkan
                                </button>
                            )}
                            {canApprove && (
                                <>
                                    <button
                                        onClick={() => setShowRejectModal(true)}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-all"
                                    >
                                        <IconX className="h-4 w-4" />
                                        Revisi
                                    </button>
                                    <button
                                        onClick={() => setConfirmApproveOpen(true)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition-all hover:shadow-lg hover:-translate-y-0.5"
                                    >
                                        <IconCheck className="h-4 w-4" />
                                        ACC Surat Jalan
                                    </button>
                                </>
                            )}
                            {canDispatch && (
                                <button
                                    onClick={() => setConfirmDispatchOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-lg"
                                >
                                    <IconTruck className="h-4 w-4" />
                                    Berangkat
                                </button>
                            )}
                            {canComplete && (
                                <button
                                    onClick={() => setConfirmCompleteOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-lg"
                                >
                                    <IconBox className="h-4 w-4" />
                                    Sampai / Selesai
                                </button>
                            )}
                            {/* Print buttons moved to tabs */}
                            
                            {isSuperAdmin && (
                                <div className="flex items-center gap-2 border-l-2 border-slate-200 pl-4 ml-1">
                                    <span className="text-[10px] font-black text-rose-500 tracking-wider uppercase">Force Status:</span>
                                    <select 
                                        defaultValue={deliveryOrder.status}
                                        onChange={(e) => {
                                            const label = e.target.options[e.target.selectedIndex].text;
                                            setForceStatusData({ isOpen: true, status: e.target.value, label });
                                            e.target.value = deliveryOrder.status;
                                        }}
                                        className="rounded-lg border-slate-300 py-1.5 pl-3 pr-8 text-xs font-bold text-slate-700 shadow-sm focus:border-rose-500 focus:ring-rose-500 bg-rose-50/30"
                                    >
                                        <option value="pending_approval">Menunggu ACC</option>
                                        <option value="needs_revision">Perlu Revisi</option>
                                        <option value="approved">Siap Dikirim</option>
                                        <option value="sedang_dikirim">Sedang Dikirim</option>
                                        <option value="selesai">Selesai</option>
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Revision Note */}
                    {deliveryOrder.status === 'needs_revision' && deliveryOrder.revision_note && (
                        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 shadow-sm">
                            <div className="flex items-start gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                                    <IconAlertTriangle className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-rose-800">Catatan Revisi dari Admin PO:</h3>
                                    <p className="mt-1 text-sm font-medium text-rose-700 italic">"{deliveryOrder.revision_note}"</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab Navigation */}
                    <div className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-200 pb-px">
                        {(() => {
                            const tabsToRender = [...DOC_TABS];
                            if (order?.currency === 'USD') {
                                const invoiceIndex = tabsToRender.findIndex(t => t.key === 'invoice');
                                if (invoiceIndex !== -1) {
                                    tabsToRender.splice(invoiceIndex + 1, 0, { key: 'invoice_idr', label: 'Invoice (IDR)', icon: IconBanknotes });
                                }
                            }
                            return tabsToRender;
                        })().map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeDoc === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveDoc(tab.key)}
                                    className={`group inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-all ${
                                        isActive
                                            ? 'border-indigo-500 text-indigo-600'
                                            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                                    }`}
                                >
                                    <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-500' : 'text-slate-400 group-hover:text-slate-500'}`} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {activeDoc === 'overview' && (
                        <>
                            {/* Timeline Tracker Surat Jalan */}
                    <div className="mb-6 bg-white overflow-hidden shadow-sm sm:rounded-2xl border border-slate-200">
                        <div className="bg-slate-50 border-b border-slate-100 px-6 py-4">
                            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <IconTruck className="w-5 h-5 text-indigo-500" />
                                Pelacakan Status Surat Jalan
                            </h2>
                        </div>
                        <div className="p-6">
                            <DeliveryTracker currentStatus={deliveryOrder.status} />
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid gap-6 lg:grid-cols-2">

                        {/* Info Pengiriman */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                            <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
                            <div className="p-6 space-y-4">
                                <h3 className="text-base font-bold text-slate-900">Informasi Pengiriman</h3>
                                <dl className="space-y-3 text-sm">
                                    <div className="flex justify-between"><dt className="text-slate-500">Tanggal Kirim</dt><dd className="font-semibold text-slate-800">{new Date(deliveryOrder.delivery_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
                                    <div className="flex justify-between"><dt className="text-slate-500">Pengemudi</dt><dd className="font-semibold text-slate-800">{deliveryOrder.driver_name || '-'}</dd></div>
                                    <div className="flex justify-between"><dt className="text-slate-500">Nomor Kendaraan</dt><dd className="font-semibold text-slate-800">{deliveryOrder.license_plate || '-'}</dd></div>
                                    <div className="flex justify-between"><dt className="text-slate-500">{packageLabel}</dt><dd className="font-semibold text-slate-800">{deliveryOrder.package_qty || '-'}</dd></div>
                                    <div className="flex justify-between"><dt className="text-slate-500">Dibuat oleh</dt><dd className="font-semibold text-slate-800">{deliveryOrder.created_by || '-'}</dd></div>
                                    {deliveryOrder.note && (
                                        <div className="rounded-lg bg-slate-50 p-3">
                                            <dt className="text-xs font-bold text-slate-500 mb-1">Catatan:</dt>
                                            <dd className="text-sm text-slate-700">{deliveryOrder.note}</dd>
                                        </div>
                                    )}
                                </dl>
                            </div>
                        </div>

                        {/* Info Pembeli */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                            <div className="h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />
                            <div className="p-6 space-y-4">
                                <h3 className="text-base font-bold text-slate-900">Informasi Pembeli</h3>
                                <dl className="space-y-3 text-sm">
                                    <div className="flex justify-between"><dt className="text-slate-500">Nama</dt><dd className="font-semibold text-slate-800">{buyer?.name || '-'}</dd></div>
                                    <div className="flex justify-between"><dt className="text-slate-500">Perusahaan</dt><dd className="font-semibold text-slate-800">{buyer?.company || '-'}</dd></div>
                                    {buyer?.address && <div className="flex justify-between gap-4"><dt className="text-slate-500 shrink-0">Alamat</dt><dd className="font-semibold text-slate-800 text-right">{buyer.address}</dd></div>}
                                    {buyer?.phone && <div className="flex justify-between"><dt className="text-slate-500">Telepon</dt><dd className="font-semibold text-slate-800">{buyer.phone}</dd></div>}
                                </dl>
                            </div>
                        </div>

                        {/* Daftar Barang */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md lg:col-span-2">
                            <div className="h-1 bg-gradient-to-r from-indigo-400 to-violet-500" />
                            <div className="p-6">
                                <h3 className="mb-4 text-base font-bold text-slate-900">Barang yang Dikirim ({deliveryOrder.items?.length || 0} item)</h3>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-sm">
                                        <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b border-slate-200">
                                            <tr>
                                                <th className="px-4 py-3 text-left font-bold">No</th>
                                                <th className="px-4 py-3 text-left font-bold">No PO</th>
                                                <th className="px-4 py-3 text-left font-bold">Nama Barang</th>
                                                <th className="px-4 py-3 text-left font-bold">Style</th>
                                                <th className="px-4 py-3 text-right font-bold">Jml Box/Krg</th>
                                                <th className="px-4 py-3 text-right font-bold">Qty Kirim</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {(() => {
                                                 const sortedItems = [...(deliveryOrder.items || [])].sort((a, b) => {
                                                     const poA = a.purchase_order_item?.purchase_order?.po_number || '';
                                                     const poB = b.purchase_order_item?.purchase_order?.po_number || '';
                                                     return poA.localeCompare(poB);
                                                 });
                                                 return sortedItems.map((item, idx) => {
                                                     const prevItem = idx > 0 ? sortedItems[idx - 1] : null;
                                                     const prevPo = prevItem?.purchase_order_item?.purchase_order?.po_number;
                                                     const currPo = item.purchase_order_item?.purchase_order?.po_number;
                                                     const isNewPo = idx === 0 || (idx > 0 && prevPo !== currPo);
                                                     const borderClass = isNewPo ? 'border-t-2 border-slate-300' : '';

                                                     return (
                                                         <tr key={item.id} className={`hover:bg-slate-50 transition-colors ${borderClass}`}>
                                                             <td className="px-4 py-3 text-slate-500 font-semibold">{idx + 1}</td>
                                                             <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">
                                                                 {currPo || '-'}
                                                             </td>
                                                             <td className="px-4 py-3">
                                                                 <div className="font-bold text-slate-800">
                                                                     {item.purchase_order_item?.product?.name || '-'}
                                                                     {item.purchase_order_item?.color && (
                                                                         <span className="text-xs font-normal text-slate-500 block mt-0.5">Warna: {item.purchase_order_item.color}</span>
                                                                     )}
                                                                 </div>
                                                             </td>
                                                             <td className="px-4 py-3 text-slate-600 font-medium">
                                                                 {item.purchase_order_item?.style || '-'}
                                                             </td>
                                                             <td className="px-4 py-3 text-right font-semibold text-slate-700">
                                                                 {item.package_qty !== null && item.package_qty !== undefined ? `${item.package_qty} ${((item.purchase_order_item?.product?.name || '').toLowerCase().includes('elastic') || (item.purchase_order_item?.style || '').toLowerCase().includes('elastic')) ? 'Box' : 'Karung'}` : '-'}
                                                             </td>
                                                             <td className="px-4 py-3 text-right">
                                                                 <div className="font-extrabold text-indigo-600 tabular-nums">
                                                                     {Number(item.delivered_qty).toLocaleString('id-ID')} <span className="text-xs text-slate-500 font-normal">Kg</span>
                                                                 </div>
                                                                 {item.delivered_qty_buyer > 0 && (
                                                                     <div className="text-xs text-slate-500 font-bold mt-0.5 tabular-nums">
                                                                         {Number(item.delivered_qty_buyer).toLocaleString('id-ID')} <span className="font-normal">{item.purchase_order_item?.unit || 'Yds'}</span>
                                                                     </div>
                                                                 )}
                                                             </td>
                                                         </tr>
                                                     );
                                                 });
                                             })()}
                                        </tbody>
                                        <tfoot className="border-t-2 border-slate-200 bg-slate-50">
                                            <tr>
                                                <td colSpan="4" className="px-4 py-3 text-right font-bold text-slate-700">Total</td>
                                                <td className="px-4 py-3 text-right font-semibold text-slate-700 tabular-nums">
                                                    {deliveryOrder.items?.reduce((sum, item) => sum + Number(item.package_qty || 0), 0)} {totalUnit}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="font-extrabold text-lg text-indigo-600 tabular-nums">
                                                        {deliveryOrder.items?.reduce((sum, item) => sum + Number(item.delivered_qty || 0), 0).toLocaleString('id-ID')} <span className="text-xs text-slate-500 font-normal">Kg</span>
                                                    </div>
                                                    {deliveryOrder.items?.some(item => Number(item.delivered_qty_buyer) > 0) && (
                                                        <div className="text-xs text-slate-500 font-bold mt-0.5 tabular-nums">
                                                            {deliveryOrder.items?.reduce((sum, item) => sum + Number(item.delivered_qty_buyer || 0), 0).toLocaleString('id-ID')} <span className="font-normal">{deliveryOrder.items?.[0]?.purchase_order_item?.unit || 'Yds'}</span>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                    </>
                    )}

                    {activeDoc === 'sj' && (
                        <div className="mt-6">
                            <SuratJalanDocument deliveryOrder={deliveryOrder} buyer={buyer} />
                        </div>
                    )}

                    {activeDoc === 'label' && (
                        <div className="mt-6">
                            <LabelKardusDocument deliveryOrder={deliveryOrder} buyer={buyer} />
                        </div>
                    )}

                    {activeDoc === 'invoice' && (
                        <div className="mt-6">
                            <InvoiceDocument 
                                deliveryOrder={deliveryOrder} 
                                approverName={approverName}
                                setApproverName={setApproverName}
                                onSaveDetails={() => handleSaveDetails(approverName, exchangeRate, packingListApprover)}
                                auth={auth}
                                router={router}
                            />
                        </div>
                    )}

                    {activeDoc === 'invoice_idr' && (
                        <div className="mt-6">
                            <InvoiceCustomsDocument 
                                deliveryOrder={deliveryOrder} 
                                exchangeRateInput={exchangeRateInput}
                                setExchangeRateInput={setExchangeRateInput}
                                exchangeRate={exchangeRate}
                                setExchangeRate={setExchangeRate}
                                approverName={approverName}
                                onSaveDetails={() => handleSaveDetails(approverName, exchangeRate, packingListApprover)}
                                auth={auth}
                                router={router}
                            />
                        </div>
                    )}

                    {activeDoc === 'packing_list' && (
                        <div className="mt-6">
                            <PackingListDocument 
                                deliveryOrder={deliveryOrder} 
                                approverName={packingListApprover}
                                setApproverName={setPackingListApprover}
                                onSaveDetails={() => handleSaveDetails(approverName, exchangeRate, packingListApprover)}
                                auth={auth}
                                router={router}
                            />
                        </div>
                    )}

                </div>
            </div>

            {/* Confirm Delete Modal */}
            <ConfirmActionModal
                isOpen={confirmDeleteOpen}
                onClose={() => setConfirmDeleteOpen(false)}
                title="Batalkan Surat Jalan"
                message={`Yakin ingin membatalkan Surat Jalan ${deliveryOrder.do_number}? Data yang sudah dihapus tidak dapat dikembalikan.`}
                actionUrl={route('po.delivery-orders.destroy', deliveryOrder.id)}
                actionMethod="delete"
                actionText="Ya, Batalkan"
                actionColor="rose"
                icon={<IconTrash className="w-8 h-8 text-rose-600" />}
            />

            {/* Confirm Approve Modal */}
            <ConfirmActionModal
                isOpen={confirmApproveOpen}
                onClose={() => setConfirmApproveOpen(false)}
                title="ACC Surat Jalan"
                message={`Yakin ingin MENYETUJUI Surat Jalan ${deliveryOrder.do_number}? Setelah disetujui, dokumen ini bisa dicetak dan dikirim.`}
                actionUrl={route('po.delivery-orders.approve', deliveryOrder.id)}
                actionMethod="post"
                actionText="Ya, ACC Surat Jalan"
                actionColor="emerald"
                icon={<IconCheck className="w-8 h-8 text-emerald-600" />}
            />

            {/* Confirm Dispatch Modal */}
            <ConfirmActionModal
                isOpen={confirmDispatchOpen}
                onClose={() => setConfirmDispatchOpen(false)}
                title="Berangkatkan Pengiriman"
                message={`Yakin ingin mengubah status menjadi Sedang Dikirim? Ini berarti barang sudah berangkat dari gudang.`}
                actionUrl={route('po.delivery-orders.dispatch', deliveryOrder.id)}
                actionMethod="post"
                actionText="Ya, Berangkat"
                actionColor="indigo"
                icon={<IconTruck className="w-8 h-8 text-blue-600" />}
            />

            {/* Confirm Complete Modal */}
            <ConfirmActionModal
                isOpen={confirmCompleteOpen}
                onClose={() => setConfirmCompleteOpen(false)}
                title="Barang Sampai / Selesai"
                message={`Yakin ingin menandai pengiriman ini sebagai Selesai? Ini berarti barang sudah diterima oleh pembeli.`}
                actionUrl={route('po.delivery-orders.complete', deliveryOrder.id)}
                actionMethod="post"
                actionText="Ya, Sudah Sampai"
                actionColor="emerald"
                icon={<IconCheck className="w-8 h-8 text-emerald-600" />}
            />

            {/* Reject / Revisi Modal */}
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
                                    <h3 className="text-lg font-bold leading-6 text-slate-900">Revisi Surat Jalan</h3>
                                    <div className="mt-2">
                                        <p className="text-sm text-slate-500 mb-4">Berikan catatan revisi agar Admin Gudang dapat memperbaiki Surat Jalan ini.</p>
                                        <form onSubmit={handleReject} id="reject-sj-form">
                                            <textarea
                                                value={rejectData.revision_note}
                                                onChange={e => setRejectData('revision_note', e.target.value)}
                                                rows="4"
                                                className="w-full rounded-xl border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm p-3"
                                                placeholder="Misal: Kurangi qty karena pembeli telpon minta kurangi..."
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
                                form="reject-sj-form"
                                disabled={rejectProcessing}
                                className="inline-flex w-full justify-center rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500 sm:ml-3 sm:w-auto disabled:opacity-50"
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

            {/* Force Status Confirm Modal */}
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
                                            Anda akan mengubah paksa Surat Jalan ini menjadi status <span className="font-bold text-slate-900">"{forceStatusData.label}"</span>.
                                            <br /><br />
                                            Aksi ini akan melewati semua pengecekan normal dan mungkin berdampak pada kalkulasi PO. Lanjutkan?
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                            <button
                                type="button"
                                onClick={() => {
                                    import('@inertiajs/react').then(({ router }) => {
                                        router.post(route('po.delivery-orders.force-status', deliveryOrder.id), { status: forceStatusData.status }, {
                                            preserveScroll: true,
                                            onSuccess: () => setForceStatusData({ isOpen: false, status: '', label: '' }),
                                        });
                                    });
                                }}
                                className="inline-flex w-full justify-center rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500 sm:ml-3 sm:w-auto"
                            >
                                Ya, Ubah Paksa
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
