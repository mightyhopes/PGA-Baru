import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import Modal from '@/Components/Modal';
import PurchaseOrderCelup from '@/Components/Documents/PurchaseOrderCelup';

/* ─── Icons ─── */
function IconBeaker({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" /></svg>);
}
function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconCheck({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>);
}
function IconList({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>);
}
function IconXMark({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>);
}
function IconAlertTriangle({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3Z" /></svg>);
}
function IconClock({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>);
}
function IconRefresh({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" /></svg>);
}
function IconTruck({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" /></svg>);
}
function IconInbox({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 0 1 2.012 1.244l.256.512a2.25 2.25 0 0 0 2.013 1.244h3.218a2.25 2.25 0 0 0 2.013-1.244l.256-.512a2.25 2.25 0 0 1 2.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 0 0-2.15-1.588H6.911a2.25 2.25 0 0 0-2.15 1.588L2.35 12.677a2.25 2.25 0 0 0-.1.661Z" /></svg>);
}
function IconDocument({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>);
}

const STATUS_CONFIG = {
    draft: { label: 'Draft', class: 'bg-slate-100 text-slate-600 ring-slate-300/40', dot: 'bg-slate-400' },
    sent: { label: 'Dalam Proses', class: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500 animate-pulse' },
    completed: { label: 'Selesai', class: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
    cancelled: { label: 'Dibatalkan', class: 'bg-rose-50 text-rose-700 ring-rose-600/20', dot: 'bg-rose-500' },
};

function StatusBadge({ status }) {
    const c = STATUS_CONFIG[status] || STATUS_CONFIG.sent;
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${c.class}`}>
            <span className={`h-2 w-2 rounded-full ${c.dot}`} />
            {c.label}
        </span>
    );
}

/* ─── Small metric box ─── */
function MetricBox({ label, value, unit, color = 'slate', icon, className = '' }) {
    const colors = {
        slate: 'bg-slate-50 border-slate-200/60 text-slate-800',
        emerald: 'bg-emerald-50 border-emerald-200/60 text-emerald-700',
        amber: 'bg-amber-50 border-amber-200/60 text-amber-700',
        rose: 'bg-rose-50 border-rose-200/60 text-rose-700',
        orange: 'bg-orange-50 border-orange-200/60 text-orange-700',
    };
    const labelColors = {
        slate: 'text-slate-500',
        emerald: 'text-emerald-600/80',
        amber: 'text-amber-600/80',
        rose: 'text-rose-600/80',
        orange: 'text-orange-600/80',
    };
    return (
        <div className={`rounded-xl p-3 border ${colors[color]} transition-all ${className}`}>
            <div className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${labelColors[color]} mb-1`}>
                {icon}
                {label}
            </div>
            <div className="flex items-baseline gap-1">
                <span className="text-lg font-black tabular-nums">{value}</span>
                <span className="text-[10px] font-bold opacity-60 uppercase">{unit}</span>
            </div>
        </div>
    );
}

export default function Show({ order }) {
    const receipts = order.receipts || [];
    const hasReceipts = receipts.length > 0;
    const subOrders = order.sub_orders || [];
    
    const [activeTab, setActiveTab] = useState('bahan');

    const { auth } = usePage().props;
    const userRole = auth.user.role;
    const canManage = ['super_admin', 'admin_po', 'atasan'].includes(userRole);
    const canReceive = ['super_admin', 'admin_gudang'].includes(userRole);
    const isSuperAdmin = userRole === 'super_admin';

    const [forceStatusData, setForceStatusData] = useState({ isOpen: false, status: '', label: '' });

    const [cancelOrder, setCancelOrder] = useState(null);
    const [cancelReason, setCancelReason] = useState('');
    const [isCancelling, setIsCancelling] = useState(false);

    const openCancelModal = (o) => {
        setCancelOrder(o);
        setCancelReason('');
    };

    const closeCancelModal = () => {
        if (!isCancelling) setCancelOrder(null);
    };

    const submitCancel = () => {
        if (cancelReason.length < 5) return;
        setIsCancelling(true);
        router.post(route('po.dyeing-orders.cancel', cancelOrder.id), {
            cancel_reason: cancelReason
        }, {
            onSuccess: () => closeCancelModal(),
            onFinish: () => setIsCancelling(false),
            preserveScroll: true
        });
    };

    /* ─── Returnable receipts: items with net received > 0 that don't already have a sub-order ─── */
    const returnableReceipts = useMemo(() => {
        const returnables = [];
        receipts.forEach(r => {
            (r.items || []).forEach(ri => {
                const qtyReceived = parseFloat(ri.qty_received || 0);
                const qtyRejected = parseFloat(ri.qty_rejected || 0);
                const netReceived = qtyReceived - qtyRejected;
                
                const relatedSubOrder = subOrders.find(sub => Number(sub.reject_receipt_item_id) === Number(ri.id));
                if (netReceived > 0 && !relatedSubOrder) {
                    returnables.push({ item: ri, receipt: r, netReceived, sourceTitle: `Penerimaan Utama — ${new Date(r.received_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}` });
                }
            });
        });

        subOrders.forEach(sub => {
            (sub.receipts || []).forEach(r => {
                (r.items || []).forEach(ri => {
                    const qtyReceived = parseFloat(ri.qty_received || 0);
                    const qtyRejected = parseFloat(ri.qty_rejected || 0);
                    const netReceived = qtyReceived - qtyRejected;

                    const relatedSubOrder = subOrders.find(s => Number(s.reject_receipt_item_id) === Number(ri.id));
                    if (netReceived > 0 && !relatedSubOrder) {
                        returnables.push({ item: ri, receipt: r, netReceived, sourceTitle: `Retur ${sub.dyeing_number} — ${new Date(r.received_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}` });
                    }
                });
            });
        });
        return returnables;
    }, [receipts, subOrders]);

    /* ─── Summary calculations ─── */
    const { totalSent, totalReceived, totalLoss, totalRejected, totalGood, totalRemaining } = useMemo(() => {
        let sent = 0, received = 0, loss = 0, rejected = 0, remaining = 0;
        
        order.items?.forEach(item => {
            const qtySent = parseFloat(item.qty_sent || 0);
            sent += qtySent;
            
            let itemReceived = 0, itemLoss = 0, itemRejected = 0;
            
            // Main receipts
            const mainReceiptItemIds = [];
            (item.receipt_items || []).forEach(r => {
                itemReceived += parseFloat(r.qty_received || 0);
                itemLoss += parseFloat(r.qty_loss || 0);
                itemRejected += parseFloat(r.qty_rejected || 0);
                mainReceiptItemIds.push(Number(r.id));
            });

            // Sub-order (retur) receipts
            const relatedSubOrders = subOrders.filter(sub => mainReceiptItemIds.includes(Number(sub.reject_receipt_item_id)));
            relatedSubOrders.forEach(sub => {
                (sub.receipts || []).forEach(r => {
                    (r.items || []).forEach(ri => {
                        itemReceived += parseFloat(ri.qty_received || 0);
                        itemLoss += parseFloat(ri.qty_loss || 0);
                        itemRejected += parseFloat(ri.qty_rejected || 0);
                    });
                });
            });

            received += itemReceived;
            loss += itemLoss;
            rejected += itemRejected;
            
            const itemNetGood = itemReceived - itemRejected;
            remaining += Math.max(0, parseFloat((qtySent - itemNetGood - itemLoss).toFixed(2)));
        });

        const good = received - rejected;

        return { totalSent: sent, totalReceived: received, totalLoss: loss, totalRejected: rejected, totalGood: good, totalRemaining: remaining };
    }, [order.items, subOrders]);

    const totalPercentReceived = useMemo(() => {
        const settled = totalGood + totalLoss;
        return totalSent > 0 ? Math.min(100, Math.round((settled / totalSent) * 100)) : 0;
    }, [totalGood, totalLoss, totalSent]);

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-';
    const formatDateShort = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

    return (
        <>
        <AuthenticatedLayout>
            <Head title={`Detail Celup — ${order.dyeing_number}`} />

            <div className="min-h-screen bg-white py-6 lg:py-8">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

                    <Link
                        href={userRole === 'admin_gudang' ? route('warehouse.dyeing-orders.receive.index') : route('po.dyeing-orders.index')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        {userRole === 'admin_gudang' ? 'Kembali ke Daftar Penerimaan' : 'Kembali ke Daftar PO Celup'}
                    </Link>

                    {/* ═══ Header Card ═══ */}
                    <div className="mb-6 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                        <div className={`h-1.5 ${
                            order.status === 'completed' ? 'bg-gradient-to-r from-emerald-400 to-teal-500' :
                            order.status === 'cancelled' ? 'bg-gradient-to-r from-rose-400 to-rose-500' :
                            'bg-gradient-to-r from-amber-400 to-orange-500'
                        }`} />
                        <div className="p-5 sm:p-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-200/50">
                                        <IconBeaker className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 flex-wrap">
                                            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">{order.dyeing_number}</h1>
                                            <StatusBadge status={order.status} />
                                        </div>
                                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                                            <span className="flex items-center gap-1.5">
                                                <IconTruck className="h-3.5 w-3.5 text-slate-400" />
                                                {order.supplier?.name || 'Tanpa PT Celup'}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <IconClock className="h-3.5 w-3.5 text-slate-400" />
                                                Kirim: {formatDate(order.sent_date)}
                                            </span>
                                        </div>
                                        {order.purchase_order && (
                                            <p className="mt-1.5 text-xs font-semibold text-slate-500">
                                                Ref. PO Customer: <Link href={route('po.orders.show', order.purchase_order.id)} className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline">{order.purchase_order.po_number}</Link>
                                            </p>
                                        )}
                                        {order.note && (
                                            <p className="mt-1.5 text-xs text-slate-400 italic">"{order.note}"</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2.5 shrink-0">
                                    {order.status === 'sent' && canReceive && (
                                        <Link
                                            href={route('warehouse.dyeing-orders.receive.create', order.id)}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-200/50 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all"
                                        >
                                            <IconInbox className="h-4 w-4" />
                                            Penerimaan
                                        </Link>
                                    )}
                                    {order.status === 'sent' && !hasReceipts && canManage && (
                                        <button
                                            onClick={() => openCancelModal(order)}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-500 transition-all hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 shadow-sm"
                                        >
                                            <IconXMark className="h-4 w-4" />
                                            Batalkan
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
                                                <option value="sent">Dalam Proses (Sent)</option>
                                                <option value="completed">Selesai</option>
                                                <option value="cancelled">Dibatalkan</option>
                                            </select>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ── Progress Bar ── */}
                            {hasReceipts && (
                                <div className="mt-5 pt-4 border-t border-slate-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-bold text-slate-500">Progress Penerimaan</span>
                                        <span className={`text-xs font-extrabold tabular-nums ${totalRemaining === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                            {totalPercentReceived}%
                                        </span>
                                    </div>
                                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-700 ease-out ${
                                                totalRemaining === 0 ? 'bg-gradient-to-r from-emerald-400 to-teal-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'
                                            }`}
                                            style={{ width: `${totalPercentReceived}%` }}
                                        />
                                    </div>
                                    {/* Summary numbers inline */}
                                    <div className="mt-3 flex flex-wrap sm:flex-nowrap gap-2">
                                        <div className="flex-1 text-center bg-slate-50/80 rounded-lg py-2 px-3 border border-slate-100">
                                            <span className="block text-[10px] font-bold text-slate-400 uppercase">Dikirim</span>
                                            <span className="block text-sm font-black text-slate-700 tabular-nums">{totalSent.toLocaleString('id-ID')} <span className="text-[10px] font-bold text-slate-400">kg</span></span>
                                        </div>
                                        <div className="flex-1 text-center bg-emerald-50/80 rounded-lg py-2 px-3 border border-emerald-100">
                                            <span className="block text-[10px] font-bold text-emerald-600 uppercase">Baik</span>
                                            <span className="block text-sm font-black text-emerald-700 tabular-nums">{totalGood.toLocaleString('id-ID')} <span className="text-[10px] font-bold text-emerald-500">kg</span></span>
                                        </div>
                                        {totalRejected > 0 && (
                                            <div className="flex-1 text-center bg-rose-50/80 rounded-lg py-2 px-3 border border-rose-100">
                                                <span className="block text-[10px] font-bold text-rose-500 uppercase">Retur</span>
                                                <span className="block text-sm font-black text-rose-600 tabular-nums">{totalRejected.toLocaleString('id-ID')} <span className="text-[10px] font-bold text-rose-500">kg</span></span>
                                            </div>
                                        )}
                                        {totalLoss > 0 && (
                                            <div className="flex-1 text-center bg-orange-50/80 rounded-lg py-2 px-3 border border-orange-100">
                                                <span className="block text-[10px] font-bold text-orange-500 uppercase">Susut</span>
                                                <span className="block text-sm font-black text-orange-600 tabular-nums">{totalLoss.toLocaleString('id-ID')} <span className="text-[10px] font-bold text-orange-500">kg</span></span>
                                            </div>
                                        )}
                                        <div className={`flex-1 text-center rounded-lg py-2 px-3 border ${totalRemaining === 0 ? 'bg-emerald-50/80 border-emerald-100' : 'bg-amber-50/80 border-amber-200'}`}>
                                            <span className={`block text-[10px] font-bold uppercase ${totalRemaining === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                {totalRemaining === 0 ? '✓ Selesai' : 'Tersisa'}
                                            </span>
                                            <span className={`block text-sm font-black tabular-nums ${totalRemaining === 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                                                {totalRemaining.toLocaleString('id-ID')} <span className={`text-[10px] font-bold ${totalRemaining === 0 ? 'text-emerald-500' : 'text-amber-500'}`}>kg</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ═══ Tabs ═══ */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        {/* Tab Header */}
                        <div className="flex overflow-x-auto overflow-y-hidden border-b border-slate-200 bg-white [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                            {[
                                { key: 'bahan', label: 'Daftar Bahan', icon: <IconList className="h-4 w-4" />, count: (order.items || []).length },
                                { key: 'retur', label: 'Retur Celup', icon: <IconRefresh className="h-4 w-4" />, count: returnableReceipts.length > 0 ? returnableReceipts.length : null, badge: returnableReceipts.length > 0 },
                                { key: 'riwayat', label: 'Riwayat', icon: <IconClock className="h-4 w-4" />, count: receipts.length + subOrders.reduce((s, sub) => s + (sub.receipts || []).length, 0) },
                                { key: 'dokumen', label: 'Dokumen', icon: <IconDocument className="h-4 w-4" />, count: null },
                            ].map(tab => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`whitespace-nowrap flex items-center gap-2 px-5 py-3.5 text-sm font-bold transition-all border-b-2 -mb-[1px] ${
                                        activeTab === tab.key
                                            ? tab.key === 'retur' ? 'border-rose-500 text-rose-700 bg-white' :
                                              tab.key === 'riwayat' ? 'border-emerald-500 text-emerald-700 bg-white' :
                                              tab.key === 'dokumen' ? 'border-blue-500 text-blue-700 bg-white' :
                                              'border-violet-500 text-violet-700 bg-white'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-white/50'
                                    }`}
                                >
                                    {tab.icon}
                                    {tab.label}
                                    {tab.count !== null && tab.count !== undefined && (
                                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                            activeTab === tab.key
                                                ? tab.key === 'retur' ? 'bg-rose-100 text-rose-700' :
                                                  tab.key === 'riwayat' ? 'bg-emerald-100 text-emerald-700' :
                                                  tab.key === 'dokumen' ? 'bg-blue-100 text-blue-700' :
                                                  'bg-violet-100 text-violet-700'
                                                : tab.badge ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-slate-200 text-slate-600'
                                        }`}>
                                            {tab.count}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <div className="p-5 sm:p-6">

                            {/* ═══ Tab: Dokumen PO Celup ═══ */}
                            {activeTab === 'dokumen' && (
                                <PurchaseOrderCelup order={order} />
                            )}

                            {/* ═══ Tab: Daftar Bahan ═══ */}
                            {activeTab === 'bahan' && (
                                <div className="space-y-4">
                                    {(order.items || []).map((item, idx) => {
                                        let prevReceived = 0, prevLoss = 0, prevRejected = 0;
                                        
                                        const mainReceiptItemIds = [];
                                        (item.receipt_items || []).forEach(r => {
                                            prevReceived += parseFloat(r.qty_received || 0);
                                            prevLoss += parseFloat(r.qty_loss || 0);
                                            prevRejected += parseFloat(r.qty_rejected || 0);
                                            mainReceiptItemIds.push(Number(r.id));
                                        });

                                        const relatedSubOrders = subOrders.filter(sub => mainReceiptItemIds.includes(Number(sub.reject_receipt_item_id)));
                                        relatedSubOrders.forEach(sub => {
                                            (sub.receipts || []).forEach(r => {
                                                (r.items || []).forEach(ri => {
                                                    prevReceived += parseFloat(ri.qty_received || 0);
                                                    prevLoss += parseFloat(ri.qty_loss || 0);
                                                    prevRejected += parseFloat(ri.qty_rejected || 0);
                                                });
                                            });
                                        });

                                        const qtySent = parseFloat(item.qty_sent) || 0;
                                        const netGood = prevReceived - prevRejected;
                                        const remaining = Math.max(0, parseFloat((qtySent - netGood - prevLoss).toFixed(2)));
                                        const settled = netGood + prevLoss;
                                        const percentReceived = qtySent > 0 ? Math.min(100, Math.round((settled / qtySent) * 100)) : 0;
                                        const hasItemReceipts = prevReceived > 0 || prevLoss > 0 || prevRejected > 0;

                                        return (
                                            <div
                                                key={item.id}
                                                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md transition-all"
                                            >
                                                {/* Item Header */}
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                                                    <div className="flex items-center gap-3">
                                                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-purple-100 text-sm font-extrabold text-violet-700">{idx + 1}</span>
                                                        <div>
                                                            <h4 className="text-sm font-extrabold text-slate-800">{item.material?.name}</h4>
                                                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                                                <span className="text-xs text-slate-500 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium">{item.original_color}</span>
                                                                <span className="text-slate-300 font-bold text-xs">→</span>
                                                                <span className="text-xs font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-md border border-violet-100">{item.target_color}</span>
                                                                {item.target_color_code && (
                                                                    <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                                                                        {item.target_color_code}
                                                                    </span>
                                                                )}
                                                                {item.target_style && item.target_style !== '-' && (
                                                                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-md">
                                                                        Style: {item.target_style}
                                                                    </span>
                                                                )}
                                                                {item.price_per_kg && (
                                                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md">
                                                                        Harga Celup: Rp {Number(item.price_per_kg).toLocaleString('id-ID')}/kg
                                                                    </span>
                                                                )}
                                                                {item.total_price && (
                                                                    <span className="text-[10px] font-extrabold text-teal-800 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-md">
                                                                        Total Biaya: Rp {Number(item.total_price).toLocaleString('id-ID')}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {remaining === 0 && hasItemReceipts && (
                                                        <span className="self-start sm:self-center inline-flex items-center gap-1 text-[10px] font-extrabold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
                                                            <IconCheck className="h-3 w-3" />
                                                            Selesai
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Metrics */}
                                                {hasItemReceipts ? (
                                                    <div className="mt-4 space-y-3">
                                                        {/* Progress */}
                                                        <div>
                                                            <div className="flex items-center justify-between mb-1.5">
                                                                <span className="text-[11px] font-bold text-slate-500">Progress</span>
                                                                <span className={`text-[11px] font-extrabold tabular-nums ${remaining === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>{percentReceived}%</span>
                                                            </div>
                                                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                                <div
                                                                    className={`h-full rounded-full transition-all duration-500 ${remaining === 0 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                                                    style={{ width: `${percentReceived}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                        {/* Numbers */}
                                                        <div className="flex flex-wrap sm:flex-nowrap gap-2">
                                                            <MetricBox className="flex-1" label="Dikirim" value={qtySent.toLocaleString('id-ID')} unit={item.unit} color="slate" icon={<IconTruck className="h-3 w-3" />} />
                                                            <MetricBox className="flex-1" label="Baik" value={netGood.toLocaleString('id-ID')} unit={item.unit} color="emerald" icon={<IconCheck className="h-3 w-3" />} />
                                                            {prevRejected > 0 && (
                                                                <MetricBox className="flex-1" label="Retur" value={prevRejected.toLocaleString('id-ID')} unit={item.unit} color="rose" icon={<IconRefresh className="h-3 w-3" />} />
                                                            )}
                                                            {prevLoss > 0 && (
                                                                <MetricBox className="flex-1" label="Susut" value={prevLoss.toLocaleString('id-ID')} unit={item.unit} color="orange" icon={<IconBeaker className="h-3 w-3" />} />
                                                            )}
                                                            <MetricBox className="flex-1"
                                                                label={remaining === 0 ? "Selesai" : "Tersisa"}
                                                                value={remaining.toLocaleString('id-ID')}
                                                                unit={item.unit}
                                                                color={remaining === 0 ? 'emerald' : 'amber'}
                                                                icon={remaining === 0 ? <IconCheck className="h-3 w-3" /> : <IconClock className="h-3 w-3" />}
                                                            />
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="mt-4 flex items-center justify-between bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4">
                                                        <div>
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Kirim</span>
                                                            <div className="flex items-baseline gap-1 mt-0.5">
                                                                <span className="text-lg font-black text-slate-800 tabular-nums">{qtySent.toLocaleString('id-ID')}</span>
                                                                <span className="text-xs font-bold text-slate-400">{item.unit}</span>
                                                            </div>
                                                        </div>
                                                        <span className="text-xs text-slate-400 font-semibold italic">Menunggu penerimaan dari gudang</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {/* Grand Total Summary */}
                                    {(() => {
                                        const grandTotal = (order.items || []).reduce((sum, item) => {
                                            const qty = parseFloat(item.qty_sent) || 0;
                                            const price = parseFloat(item.price_per_kg) || 0;
                                            return sum + (qty * price);
                                        }, 0);

                                        return grandTotal > 0 && (
                                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 mt-6 space-y-2">
                                                {order.has_ppn ? (
                                                    <>
                                                        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-500">
                                                            <span>Subtotal</span>
                                                            <span className="tabular-nums font-black text-slate-700">Rp {grandTotal.toLocaleString('id-ID')}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-500">
                                                            <span>PPN (11%)</span>
                                                            <span className="tabular-nums font-black text-slate-700">Rp {Math.round(grandTotal * 0.11).toLocaleString('id-ID')}</span>
                                                        </div>
                                                        <div className="h-px bg-slate-200 my-2" />
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Total Setelah PPN</span>
                                                            <span className="text-xl font-black text-indigo-700 tabular-nums">
                                                                Rp {Math.round(grandTotal * 1.11).toLocaleString('id-ID')}
                                                            </span>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Total Keseluruhan</span>
                                                        <span className="text-xl font-black text-indigo-700 tabular-nums">
                                                            Rp {grandTotal.toLocaleString('id-ID')}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })()}
                                </div>
                            )}

                            {/* ═══ Tab: Retur Celup ═══ */}
                            {activeTab === 'retur' && (
                                <div>
                                    {/* Active Sub-orders (Retur yang sudah dibuat) */}
                                    {subOrders.length > 0 && (
                                        <div className="mb-6">
                                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                                                <IconRefresh className="h-4 w-4" />
                                                Retur Celup Aktif ({subOrders.length})
                                            </h3>
                                            <div className="space-y-3">
                                                {subOrders.map(sub => {
                                                    const subTotalSent = (sub.items || []).reduce((s, i) => s + parseFloat(i.qty_sent || 0), 0);
                                                    const subTotalReceived = (sub.receipts || []).reduce((s, r) => s + (r.items || []).reduce((a, ri) => a + parseFloat(ri.qty_received || 0), 0), 0);
                                                    const subPercent = subTotalSent > 0 ? Math.min(100, Math.round((subTotalReceived / subTotalSent) * 100)) : 0;

                                                    return (
                                                        <div key={sub.id} className="rounded-xl border border-rose-200/60 bg-gradient-to-r from-rose-50/50 to-white p-4 hover:shadow-sm transition-all">
                                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                                                                <div className="flex items-center gap-3">
                                                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                                                                        <IconRefresh className="h-4 w-4" />
                                                                    </span>
                                                                    <div>
                                                                        <span className="text-sm font-extrabold text-rose-800">{sub.dyeing_number}</span>
                                                                        <span className="block text-[10px] text-slate-500">
                                                                            Dibuat: {formatDateShort(sub.created_at)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <StatusBadge status={sub.status} />
                                                                    {(sub.status === 'sent') && canReceive && (
                                                                        <Link
                                                                            href={route('warehouse.dyeing-orders.receive.create', sub.id)}
                                                                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[10px] font-bold text-white hover:bg-emerald-500 transition-all shadow-sm"
                                                                        >
                                                                            <IconInbox className="h-3 w-3" />
                                                                            Terima
                                                                        </Link>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            {/* Sub items */}
                                                            <div className="space-y-1.5 pl-11">
                                                                {(sub.items || []).map(item => (
                                                                    <div key={item.id} className="flex items-center justify-between text-xs bg-white/80 rounded-lg py-2 px-3 border border-rose-100/50">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="font-bold text-slate-700">{item.material?.name}</span>
                                                                            <span className="text-slate-300">|</span>
                                                                            <span className="text-violet-600 font-semibold">{item.target_color}</span>
                                                                        </div>
                                                                        <span className="font-extrabold text-rose-700">{Number(item.qty_sent).toLocaleString('id-ID')} <span className="text-[10px] text-slate-500 font-normal">{item.unit}</span></span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                            {/* Progress */}
                                                            {(sub.receipts || []).length > 0 && (
                                                                <div className="mt-3 pl-11">
                                                                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-1">
                                                                        <span>Progress Penerimaan Retur</span>
                                                                        <span className={subPercent >= 100 ? 'text-emerald-600' : 'text-amber-600'}>{subPercent}%</span>
                                                                    </div>
                                                                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                                        <div className={`h-full rounded-full transition-all ${subPercent >= 100 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${subPercent}%` }} />
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Returnable items (bisa dibuat retur baru) */}
                                    {canManage && returnableReceipts.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                                                <IconBeaker className="h-4 w-4" />
                                                Barang yang Dapat Diretur ({returnableReceipts.length})
                                            </h3>
                                            <div className="space-y-2.5">
                                                {returnableReceipts.map((defect, i) => (
                                                    <div key={i} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200/60 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="font-bold text-slate-700 text-xs">{defect.item.order_item?.material?.name || 'Bahan'}</span>
                                                                <span className="text-[10px] text-slate-300">|</span>
                                                                <span className="font-semibold text-violet-600 text-xs">{defect.item.order_item?.target_color || '-'}</span>
                                                            </div>
                                                            <div className="text-[10px] text-slate-400 italic">
                                                                Sumber: {defect.sourceTitle}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            <div className="flex flex-col items-end">
                                                                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">Tersedia</span>
                                                                <span className="font-extrabold text-emerald-600 text-sm leading-none">{defect.netReceived.toLocaleString('id-ID')}</span>
                                                            </div>
                                                            <Link
                                                                href={route('po.dyeing-orders.create', {
                                                                    reprocess_from: order.id,
                                                                    reject_receipt_item_id: defect.item.id,
                                                                    reject_qty: defect.netReceived
                                                                })}
                                                                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-500 transition-all"
                                                            >
                                                                <IconRefresh className="h-3.5 w-3.5" />
                                                                Buat Retur
                                                            </Link>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Empty state */}
                                    {subOrders.length === 0 && returnableReceipts.length === 0 && (
                                        <div className="text-center py-12 px-4">
                                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 mb-4">
                                                <IconRefresh className="h-7 w-7 text-slate-400" />
                                            </div>
                                            <h3 className="text-sm font-bold text-slate-500">Tidak Ada Retur</h3>
                                            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Belum ada retur celup untuk PO ini. Retur dapat dibuat setelah ada penerimaan dengan barang cacat.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ═══ Tab: Riwayat ═══ */}
                            {activeTab === 'riwayat' && (
                                <div>
                                    {(() => {
                                        const timeline = [];

                                        // Main receipts
                                        receipts.forEach((r, i) => {
                                            timeline.push({
                                                type: 'receipt',
                                                date: r.received_date,
                                                receipt: r,
                                                label: `Penerimaan #${i + 1}`,
                                                source: order.dyeing_number,
                                            });
                                        });

                                        // Sub-order events
                                        subOrders.forEach((sub) => {
                                            timeline.push({
                                                type: 'retur_order',
                                                date: sub.sent_date || sub.created_at,
                                                subOrder: sub,
                                                label: `Retur Celup — ${sub.dyeing_number}`,
                                                source: sub.dyeing_number,
                                            });

                                            (sub.receipts || []).forEach((r, rIdx) => {
                                                timeline.push({
                                                    type: 'retur_receipt',
                                                    date: r.received_date,
                                                    receipt: r,
                                                    subOrder: sub,
                                                    label: `Penerimaan Retur #${rIdx + 1}`,
                                                    source: sub.dyeing_number,
                                                });
                                            });
                                        });

                                        // Sort newest first
                                        timeline.sort((a, b) => new Date(b.date) - new Date(a.date));

                                        if (timeline.length === 0) {
                                            return (
                                                <div className="text-center py-12 px-4">
                                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 mb-4">
                                                        <IconClock className="h-7 w-7 text-slate-400" />
                                                    </div>
                                                    <h3 className="text-sm font-bold text-slate-500">Belum Ada Riwayat</h3>
                                                    <p className="text-xs text-slate-400 mt-1">Belum ada penerimaan atau retur untuk PO ini.</p>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div className="space-y-3">
                                                {timeline.map((entry, tIdx) => {
                                                    const isRetur = entry.type === 'retur_order';
                                                    const isReturReceipt = entry.type === 'retur_receipt';

                                                    // --- Retur Order Entry ---
                                                    if (isRetur) {
                                                        const sub = entry.subOrder;
                                                        return (
                                                            <div key={`retur-${sub.id}`} className="rounded-xl border border-rose-200/60 bg-gradient-to-r from-rose-50/40 to-white p-4">
                                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                                                                    <div className="flex items-center gap-3">
                                                                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100">
                                                                            <IconRefresh className="w-3.5 h-3.5 text-rose-700" />
                                                                        </span>
                                                                        <div>
                                                                            <span className="text-sm font-bold text-rose-800">{entry.label}</span>
                                                                            <span className="block text-[10px] text-slate-500">
                                                                                {formatDateShort(entry.date)}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <StatusBadge status={sub.status} />
                                                                </div>
                                                                <div className="flex flex-col gap-1.5 pl-10">
                                                                    {(sub.items || []).map((item) => (
                                                                        <div key={item.id} className="flex items-center justify-between text-xs bg-white/80 rounded-lg py-2 px-3 border border-rose-100/50">
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="font-bold text-slate-700">{item.material?.name}</span>
                                                                                <span className="text-slate-300">|</span>
                                                                                <span className="text-violet-600 font-semibold">{item.target_color}</span>
                                                                                {item.target_color_code && (
                                                                                    <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                                                                        {item.target_color_code}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                            <span className="font-extrabold text-rose-700">{Number(item.qty_sent).toLocaleString('id-ID')} <span className="text-[10px] text-slate-500 font-normal">{item.unit}</span></span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        );
                                                    }

                                                    // --- Receipt Entry (main or retur) ---
                                                    const r = entry.receipt;
                                                    return (
                                                        <div key={`receipt-${r.id}-${tIdx}`} className={`rounded-xl border p-4 ${isReturReceipt ? 'border-blue-200/60 bg-gradient-to-r from-blue-50/30 to-white' : 'border-slate-200/60 bg-white'}`}>
                                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                                                                <div className="flex items-center gap-3">
                                                                    <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${isReturReceipt ? 'bg-blue-100' : 'bg-emerald-100'}`}>
                                                                        {isReturReceipt ? (
                                                                            <IconCheck className="w-3.5 h-3.5 text-blue-700" />
                                                                        ) : (
                                                                            <IconInbox className="w-3.5 h-3.5 text-emerald-700" />
                                                                        )}
                                                                    </span>
                                                                    <div>
                                                                        <span className="text-sm font-bold text-slate-800">{entry.label}</span>
                                                                        {isReturReceipt && (
                                                                            <span className="block text-[10px] text-rose-600 font-semibold">dari {entry.source}</span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <span className="text-xs font-medium text-slate-500">
                                                                        {formatDate(r.received_date)}
                                                                    </span>
                                                                    {r.note && <span className="text-[10px] text-slate-400 italic max-w-[200px] truncate">"{r.note}"</span>}
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-col gap-1.5 pl-10">
                                                                {(!r.items || r.items.length === 0) ? (
                                                                    <div className="text-[10px] text-slate-400 italic bg-slate-50 border border-slate-100 rounded-lg py-2 px-3">
                                                                        Menunggu rincian bahan diterima oleh gudang.
                                                                    </div>
                                                                ) : (
                                                                    (r.items || []).map((ri) => {
                                                                        const qtyReceived = parseFloat(ri.qty_received || 0);
                                                                        const qtyLoss = parseFloat(ri.qty_loss || 0);
                                                                        const qtyRejected = parseFloat(ri.qty_rejected || 0);
                                                                        const netReceived = qtyReceived - qtyRejected;
                                                                        const materialName = ri.order_item?.material?.name || 'Bahan';
                                                                        const color = ri.order_item?.target_color || '-';
                                                                        const isPerfect = qtyReceived > 0 && netReceived === qtyReceived && qtyLoss === 0;

                                                                        return (
                                                                            <div key={ri.id} className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs rounded-lg py-2.5 px-3 border transition-colors ${isPerfect ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200'}`}>
                                                                                <div className="flex items-center flex-wrap gap-2">
                                                                                    <span className={`font-bold ${isPerfect ? 'text-emerald-800' : 'text-slate-700'}`}>{materialName}</span>
                                                                                    <span className="text-slate-300">|</span>
                                                                                    <span className={`font-semibold ${isPerfect ? 'text-emerald-600' : 'text-violet-600'}`}>{color}</span>
                                                                                    {isPerfect && (
                                                                                        <span className="inline-flex items-center rounded-md bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                                                                                            Kondisi Sempurna
                                                                                        </span>
                                                                                    )}
                                                                                </div>
                                                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                                                                    <div className="flex flex-col">
                                                                                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Tiba</span>
                                                                                        <span className="font-extrabold text-indigo-700">{qtyReceived.toLocaleString('id-ID')}</span>
                                                                                    </div>
                                                                                    <div className="flex flex-col">
                                                                                        <span className={`text-[9px] font-bold uppercase tracking-wider ${isPerfect ? 'text-emerald-600/70' : 'text-slate-400'}`}>Baik</span>
                                                                                        <span className={`font-extrabold ${isPerfect ? 'text-emerald-600' : 'text-emerald-700'}`}>{netReceived.toLocaleString('id-ID')}</span>
                                                                                    </div>
                                                                                    {qtyRejected > 0 && (
                                                                                        <div className="flex flex-col">
                                                                                            <span className="text-[9px] font-bold uppercase tracking-wider text-rose-500">Cacat</span>
                                                                                            <span className="font-extrabold text-rose-600">{qtyRejected.toLocaleString('id-ID')}</span>
                                                                                        </div>
                                                                                    )}
                                                                                    {qtyLoss > 0 && (
                                                                                        <div className="flex flex-col">
                                                                                            <span className="text-[9px] font-bold uppercase tracking-wider text-orange-500">Susut</span>
                                                                                            <span className="font-extrabold text-orange-500">{qtyLoss.toLocaleString('id-ID')}</span>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        );
                                    })()}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
        {/* Cancel Modal */}
        <Modal show={!!cancelOrder} onClose={closeCancelModal} maxWidth="md">
            {cancelOrder && (
                <div className="p-6 text-center text-slate-800">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100">
                        <IconXMark className="h-7 w-7 text-rose-600" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-900">Konfirmasi Pembatalan PO Celup</h3>
                    <p className="mt-2 text-sm text-slate-600">
                        Yakin ingin membatalkan PO Celup <span className="font-bold text-slate-900">{cancelOrder.dyeing_number}</span>?
                    </p>
                    <div className="mt-4 text-left">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">Alasan Batal <span className="text-rose-500">*</span></label>
                        <textarea
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            rows="3"
                            className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-rose-500 focus:ring-rose-500"
                            placeholder="Tulis alasan kenapa PO ini dibatalkan (min. 5 karakter)..."
                        />
                        {cancelReason.length > 0 && cancelReason.length < 5 && (
                            <p className="mt-1 text-xs text-rose-600">Alasan minimal 5 karakter.</p>
                        )}
                    </div>
                    <div className="mt-4 rounded-xl bg-rose-50 p-3 text-left ring-1 ring-inset ring-rose-200/60">
                        <p className="text-xs font-semibold text-rose-700">Peringatan:</p>
                        <p className="mt-1 text-xs text-rose-600">Membatalkan PO Celup akan mengembalikan semua stok bahan aslinya ke gudang dan status PO menjadi "Dibatalkan". Proses ini tidak dapat di-undo.</p>
                    </div>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <button type="button" onClick={closeCancelModal} disabled={isCancelling} className="w-full rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 sm:w-auto disabled:opacity-50">Tutup</button>
                        <button type="button" onClick={submitCancel} disabled={cancelReason.length < 5 || isCancelling} className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition-all hover:shadow-lg sm:w-auto disabled:opacity-50 disabled:hover:shadow-md disabled:cursor-not-allowed">
                            {isCancelling ? 'Membatalkan...' : 'Ya, Batalkan PO Celup'}
                        </button>
                    </div>
                </div>
            )}
        </Modal>

        <Modal show={forceStatusData.isOpen} onClose={() => setForceStatusData({ isOpen: false, status: '', label: '' })} maxWidth="md">
            {forceStatusData.isOpen && (
                <div className="p-6 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 mb-4">
                        <IconAlertTriangle className="h-8 w-8 text-rose-600" />
                    </div>
                    <h2 className="text-lg font-black text-slate-900">Ubah Status Paksa (God Mode)</h2>
                    <div className="mt-4 text-left text-sm text-slate-600 space-y-3">
                        <p>
                            Anda akan merubah paksa PO Celup ini menjadi status <span className="font-bold text-slate-900">"{forceStatusData.label}"</span>.
                        </p>
                        {['draft', 'cancelled'].includes(forceStatusData.status) ? (
                            <div className="bg-rose-50 p-3 rounded-xl border border-rose-100 text-rose-700">
                                <p className="font-bold mb-1">Peringatan Efek Domino:</p>
                                <ul className="list-disc pl-4 space-y-1">
                                    <li>Sistem akan memulihkan/menarik kembali stok bahan baku mentah yang terpotong.</li>
                                    <li>Jika PO ini adalah Retur, sistem akan otomatis membuka kunci (mengurangi angka reject) pada penerimaan induknya.</li>
                                </ul>
                                <p className="mt-2 font-bold text-rose-800">Note: Pastikan tidak ada Riwayat Penerimaan, atau aksi ini akan ditolak otomatis oleh sistem!</p>
                            </div>
                        ) : (
                            <p className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                Aksi ini akan melewati semua validasi normal. Harap berhati-hati.
                            </p>
                        )}
                        <p className="font-bold text-slate-800 text-center pt-2">Lanjutkan?</p>
                    </div>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <button type="button" onClick={() => setForceStatusData({ isOpen: false, status: '', label: '' })} className="w-full rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 sm:w-auto">Batal</button>
                        <button 
                            type="button" 
                            onClick={() => {
                                router.post(route('po.dyeing-orders.force-status', order.id), { status: forceStatusData.status }, {
                                    preserveScroll: true,
                                    onSuccess: () => setForceStatusData({ isOpen: false, status: '', label: '' }),
                                });
                            }} 
                            className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition-all hover:shadow-lg sm:w-auto"
                        >
                            Ya, Paksakan
                        </button>
                    </div>
                </div>
            )}
        </Modal>
        </>
    );
}
