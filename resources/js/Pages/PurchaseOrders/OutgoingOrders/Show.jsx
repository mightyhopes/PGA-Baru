import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState } from 'react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import PurchaseOrderKeluar from '@/Components/Documents/PurchaseOrderKeluar';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';

/* ─── Icons ─── */
function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconCheck({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>);
}
function IconX({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>);
}

export default function Show({ order }) {
    const { auth } = usePage().props;
    const userRole = auth.user.role;
    const canPay = ['super_admin', 'finance', 'atasan'].includes(userRole);
    const canUnpay = userRole === 'super_admin';
    const canManage = ['super_admin', 'admin_po', 'atasan'].includes(userRole);

    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showUnpayConfirmModal, setShowUnpayConfirmModal] = useState(false);
    const [showApproveConfirmModal, setShowApproveConfirmModal] = useState(false);

    return (
        <AuthenticatedLayout>
            <Head title={`Detail PO Supplier - ${order.order_number}`} />

            <PageContainer>
                {/* Back Link */}
                <Link
                    href={route('po.outgoing-orders.index')}
                    className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                >
                    <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Daftar PO Supplier
                </Link>

                {/* Header with Quick Actions */}
                <PageHeader
                    title={`PO Supplier: ${order.order_number}`}
                    description={`Dokumen pemesanan pembelian keluar kepada ${order.supplier?.name || 'Supplier'}.`}
                >
                    {canManage && order.status === 'draft' && (
                        <button
                            onClick={() => setShowApproveConfirmModal(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition-all hover:shadow-lg hover:-translate-y-0.5"
                        >
                            <IconCheck className="h-4 w-4" />
                            Setujui PO Supplier
                        </button>
                    )}
                    {canPay && order.payment_status !== 'paid' && order.status !== 'draft' && (
                        <button
                            onClick={() => setShowConfirmModal(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all active:scale-95"
                        >
                            <IconCheck className="h-4 w-4" />
                            Tandai Lunas (Bayar)
                        </button>
                    )}
                    {canUnpay && order.payment_status === 'paid' && (
                        <button
                            onClick={() => setShowUnpayConfirmModal(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-rose-500 hover:bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all active:scale-95"
                        >
                            <IconX className="h-4 w-4" />
                            Batalkan Lunas
                        </button>
                    )}
                </PageHeader>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
                    <PurchaseOrderKeluar order={order} />
                </div>

                {/* Receipt History */}
                {order.receipts && order.receipts.length > 0 && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Riwayat Penerimaan Gudang</h3>
                        <div className="overflow-x-auto rounded-xl border border-slate-100">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    <tr>
                                        <th className="px-4 py-3">Tanggal Masuk</th>
                                        <th className="px-4 py-3">No Surat Jalan</th>
                                        <th className="px-4 py-3">Material</th>
                                        <th className="px-4 py-3 text-right">Qty Masuk</th>
                                        <th className="px-4 py-3 text-right">Qty Retur</th>
                                        <th className="px-4 py-3 text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {order.receipts.map((receipt) => (
                                        <tr key={receipt.id} className="hover:bg-slate-50/50">
                                            <td className="px-4 py-3">
                                                {new Date(receipt.receipt_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-slate-700">
                                                {receipt.surat_jalan || '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="font-semibold text-slate-800">{receipt.material?.name}</div>
                                                <div className="text-xs text-slate-500">{receipt.color} {receipt.style !== '-' ? `(${receipt.style})` : ''}</div>
                                            </td>
                                            <td className="px-4 py-3 text-right tabular-nums font-semibold text-emerald-600">
                                                {parseFloat(receipt.qty).toLocaleString('id-ID')} {receipt.unit}
                                            </td>
                                            <td className="px-4 py-3 text-right tabular-nums text-rose-600">
                                                {receipt.qty_rejected > 0 ? `${parseFloat(receipt.qty_rejected).toLocaleString('id-ID')} ${receipt.unit}` : '-'}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {parseFloat(receipt.qty) - (parseFloat(receipt.qty_rejected) || 0) > 0 ? (
                                                    <Link
                                                        href={route('po.outgoing-orders.create_return', receipt.id)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600 hover:bg-rose-100 transition-colors"
                                                    >
                                                        <IconX className="h-3.5 w-3.5" />
                                                        Buat Retur (Sub-PO)
                                                    </Link>
                                                ) : (
                                                    <span className="text-xs text-slate-400 italic">Sudah diretur penuh</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </PageContainer>

            <ConfirmActionModal
                isOpen={showConfirmModal}
                onClose={() => setShowConfirmModal(false)}
                title="Tandai PO Lunas"
                message="Apakah Anda yakin ingin menandai PO Supplier ini sebagai LUNAS? Tindakan ini akan mencatat Kas Keluar otomatis di Buku Kas."
                actionUrl={route('po.outgoing-orders.pay', order.id)}
                actionMethod="post"
                actionText="Tandai Lunas"
                actionColor="emerald"
                icon={<IconCheck className="w-8 h-8" />}
            />

            <ConfirmActionModal
                isOpen={showUnpayConfirmModal}
                onClose={() => setShowUnpayConfirmModal(false)}
                title="Batalkan Status Lunas"
                message="Apakah Anda yakin ingin MEMBATALKAN status Lunas pada PO ini? Kas Keluar yang terkait dengan PO ini juga akan dihapus dari Buku Kas."
                actionUrl={route('po.outgoing-orders.unpay', order.id)}
                actionMethod="post"
                actionText="Batalkan Lunas"
                actionColor="rose"
                icon={<IconX className="w-8 h-8" />}
            />

            <ConfirmActionModal
                isOpen={showApproveConfirmModal}
                onClose={() => setShowApproveConfirmModal(false)}
                title="Setujui PO Supplier"
                message="Apakah Anda yakin ingin menyetujui PO Supplier ini? Setelah disetujui, PO ini akan siap untuk proses penerimaan gudang."
                actionUrl={route('po.outgoing-orders.approve', order.id)}
                actionMethod="post"
                actionText="Ya, Setujui"
                actionColor="indigo"
                icon={<IconCheck className="w-8 h-8" />}
            />
        </AuthenticatedLayout>
    );
}
