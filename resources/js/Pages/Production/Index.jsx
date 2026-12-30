import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { IconBox, IconSearch, IconClock, IconCheck, IconX, IconDocument, IconPrinter } from '@/Components/Icons';
import SimplePagination from '@/Components/SimplePagination';
import Modal from '@/Components/Modal';
import SuratPerintahKerja from '@/Components/Documents/SuratPerintahKerja';

export default function Index({ auth, productions, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'active');
    
    // Collapsible states
    const [expandedSpks, setExpandedSpks] = useState({});

    const toggleSpk = (spkNumber) => {
        setExpandedSpks(prev => ({
            ...prev,
            [spkNumber]: !prev[spkNumber]
        }));
    };

    // Modal states
    const [showSpkModal, setShowSpkModal] = useState(false);
    const [selectedSpkDoc, setSelectedSpkDoc] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const openSpkModal = (prod) => {
        const order = prod.purchase_order_item?.purchase_order;
        const spkDoc = order?.documents?.find(d => d?.type?.toUpperCase() === 'SPK');
        setSelectedSpkDoc(spkDoc);
        setSelectedOrder(order);
        setShowSpkModal(true);
    };

    const openSpkModalForGroup = (group) => {
        const prod = group.items?.[0];
        if (prod) {
            openSpkModal(prod);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('production.index'), { search, status }, { preserveState: true });
    };

    const handleStatusChange = (newStatus) => {
        setStatus(newStatus);
        router.get(route('production.index'), { search, status: newStatus }, { preserveState: true });
    };

    const statusOptions = auth?.user?.role === 'admin_gudang' ? [
        { key: 'active', label: 'Semua Antrean' },
        { key: 'pending', label: 'Belum Dikeluarkan' },
        { key: 'in_progress', label: 'Sudah Dikeluarkan' },
        { key: 'completed', label: 'Selesai' },
    ] : [
        { key: 'active', label: 'Sedang Proses (Active)' },
        { key: 'completed', label: 'Selesai' },
        { key: 'pending', label: 'Menunggu' },
        { key: 'all', label: 'Semua Status' },
    ];

    const getStatusBadge = (production) => {
        const status = production.status;
        if (auth?.user?.role === 'admin_gudang') {
            switch(status) {
                case 'completed': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700 uppercase whitespace-nowrap">Selesai</span>;
                case 'in_progress': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-700 uppercase whitespace-nowrap">Barang Dikeluarkan</span>;
                case 'pending': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase whitespace-nowrap">Belum Dikeluarkan</span>;
                case 'cancelled': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-rose-100 text-rose-700 uppercase whitespace-nowrap">Dibatalkan</span>;
                default: return null;
            }
        }

        if (status === 'in_progress') {
            const firstStep = production.steps?.[0];
            if (firstStep && firstStep.status === 'pending') {
                return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-violet-100 text-violet-700 uppercase whitespace-nowrap">Siap Produksi</span>;
            }
            return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-700 uppercase whitespace-nowrap">Proses</span>;
        }

        switch(status) {
            case 'completed': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700 uppercase whitespace-nowrap">Selesai</span>;
            case 'pending': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase whitespace-nowrap">Menunggu Barang</span>;
            case 'cancelled': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-rose-100 text-rose-700 uppercase whitespace-nowrap">Dibatalkan</span>;
            default: return null;
        }
    };

    const getGroupStatusBadge = (group) => {
        const status = group.status;
        if (auth?.user?.role === 'admin_gudang') {
            switch(status) {
                case 'completed': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700 uppercase whitespace-nowrap">Selesai</span>;
                case 'in_progress': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-700 uppercase whitespace-nowrap">Aktif</span>;
                case 'pending': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase whitespace-nowrap">Belum Dikeluarkan</span>;
                case 'cancelled': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-rose-100 text-rose-700 uppercase whitespace-nowrap">Dibatalkan</span>;
                default: return null;
            }
        }

        switch(status) {
            case 'completed': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700 uppercase whitespace-nowrap">Selesai</span>;
            case 'in_progress': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-700 uppercase whitespace-nowrap">Proses</span>;
            case 'pending': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase whitespace-nowrap">Menunggu Barang</span>;
            case 'cancelled': return <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-rose-100 text-rose-700 uppercase whitespace-nowrap">Dibatalkan</span>;
            default: return null;
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Antrean Produksi" />

            <PageContainer>
                    
                    {/* Header Section */}
                    <PageHeader 
                        title="Antrean Pekerjaan"
                        description="Pantau pesanan yang sedang atau siap diproses di pabrik."
                        icon={IconBox}
                    />

                    {/* Filters & Search */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <IconBox className="w-5 h-5 text-violet-500" />
                                <h3 className="font-bold text-slate-900">Antrean Pekerjaan</h3>
                            </div>
                            <form onSubmit={handleSearch} className="relative w-full md:w-80">
                                <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Cari SPK atau nama produk..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:border-violet-500 focus:ring-violet-500 transition-colors"
                                />
                            </form>
                        </div>
                        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex gap-2 overflow-x-auto">
                            {statusOptions.map(opt => (
                                <button
                                    key={opt.key}
                                    onClick={() => handleStatusChange(opt.key)}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors
                                        ${status === opt.key ? 'bg-violet-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}
                                    `}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-200">
                                        <th className="w-10 px-6 py-4"></th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">No. SPK</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Detail PO & Buyer</th>
                                        <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Jumlah Item & Qty</th>
                                        <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Progress SPK</th>
                                        <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white">
                                    {productions.data.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-12 text-center">
                                                <div className="flex flex-col items-center">
                                                    <IconBox className="w-12 h-12 text-slate-300" />
                                                    <p className="mt-2 text-sm font-medium text-slate-500">Tidak ada data produksi ditemukan.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        productions.data.map(group => {
                                            const isExpanded = !!expandedSpks[group.spk_number];
                                            const totalItems = group.items.length;
                                            const completedItems = group.items.filter(i => i.status === 'completed').length;
                                            
                                            // Aggregate quantities by unit
                                            const qtySummary = {};
                                            group.items.forEach(i => {
                                                const unit = i.purchase_order_item?.unit || 'kg';
                                                const qty = parseFloat(i.target_qty || 0);
                                                qtySummary[unit] = (qtySummary[unit] || 0) + qty;
                                            });
                                            const qtyString = Object.entries(qtySummary)
                                                .map(([unit, qty]) => `${Number(qty).toLocaleString('id-ID')} ${unit}`)
                                                .join(' & ');

                                            const firstItem = group.items[0] || {};
                                            const po = firstItem.purchase_order_item?.purchase_order || {};
                                            const buyerName = po.buyer?.name || '-';

                                            return (
                                                <React.Fragment key={group.spk_number}>
                                                    {/* Main SPK Group Row */}
                                                    <tr className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors group">
                                                        <td className="px-6 py-4 text-center">
                                                            <button 
                                                                onClick={() => toggleSpk(group.spk_number)}
                                                                className="p-1 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 group-hover:text-slate-600"
                                                            >
                                                                <svg 
                                                                    xmlns="http://www.w3.org/2000/svg" 
                                                                    fill="none" 
                                                                    viewBox="0 0 24 24" 
                                                                    strokeWidth={2.5} 
                                                                    stroke="currentColor" 
                                                                    className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                                                                >
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                                                                </svg>
                                                            </button>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="font-mono text-sm font-bold text-violet-700 bg-violet-50 px-2.5 py-1.5 rounded-lg border border-violet-100 shadow-sm">{group.spk_number}</span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="text-sm font-bold text-slate-800">Buyer: {buyerName}</div>
                                                            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                                                                <IconDocument className="w-3.5 h-3.5" />
                                                                PO: {po.po_number || '-'}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <div className="text-sm font-semibold text-slate-700">{totalItems} Item / Warna</div>
                                                            <div className="text-xs text-slate-500 mt-1 font-bold">{qtyString}</div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            {getGroupStatusBadge(group)}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <div className="text-xs font-bold text-slate-700">{completedItems} / {totalItems} Selesai</div>
                                                            <div className="w-24 bg-slate-100 rounded-full h-1.5 mx-auto mt-1.5 overflow-hidden">
                                                                <div 
                                                                    className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                                                                    style={{ width: `${(completedItems / totalItems) * 100}%` }}
                                                                ></div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <div className="flex items-center justify-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openSpkModalForGroup(group)}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 rounded-lg text-xs font-semibold transition-colors shadow-sm border border-slate-200"
                                                                    title="Lihat SPK"
                                                                >
                                                                    <IconPrinter className="w-4 h-4" />
                                                                    SPK
                                                                </button>
                                                                <Link
                                                                    href={route('production.show', firstItem.id)}
                                                                    className="inline-flex items-center px-3 py-1.5 bg-violet-600 border border-violet-600 rounded-lg text-xs font-semibold text-white hover:bg-violet-700 transition-colors shadow-sm whitespace-nowrap"
                                                                >
                                                                    Detail SPK
                                                                </Link>
                                                            </div>
                                                        </td>
                                                    </tr>

                                                    {/* Collapsible Child Items */}
                                                    {isExpanded && (
                                                        <tr className="bg-slate-50/50">
                                                            <td colSpan="7" className="px-8 py-4 border-b border-slate-200/60 shadow-inner">
                                                                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                                                                    <table className="w-full">
                                                                        <thead>
                                                                            <tr className="bg-slate-50 border-b border-slate-100 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                                                                                <th className="px-6 py-3">Produk / Item</th>
                                                                                <th className="px-6 py-3 text-center">Target Qty</th>
                                                                                <th className="px-6 py-3 text-center">Status</th>
                                                                                <th className="px-6 py-3 text-center">Tahap Aktif</th>
                                                                                <th className="px-6 py-3 text-center">Aksi</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody className="divide-y divide-slate-100 text-sm">
                                                                            {group.items.map(item => {
                                                                                const activeStep = [...item.steps].reverse().find(s => s.status !== 'pending');
                                                                                return (
                                                                                    <tr key={item.id} className="hover:bg-slate-50/30 transition-colors">
                                                                                        <td className="px-6 py-3">
                                                                                            <div className="font-bold text-slate-800">{item.purchase_order_item?.product?.name}</div>
                                                                                            <div className="text-xs text-slate-500 mt-0.5">
                                                                                                Warna: <span className="font-bold text-slate-700">{item.purchase_order_item?.color || '-'}</span> | Size: <span className="font-bold text-slate-700">{item.purchase_order_item?.size || '-'}</span>
                                                                                            </div>
                                                                                        </td>
                                                                                        <td className="px-6 py-3 text-center font-extrabold text-slate-700">
                                                                                            {Number(item.target_qty).toLocaleString('id-ID')} {item.purchase_order_item?.unit}
                                                                                        </td>
                                                                                        <td className="px-6 py-3 text-center">
                                                                                            {getStatusBadge(item)}
                                                                                        </td>
                                                                                        <td className="px-6 py-3 text-center">
                                                                                            {activeStep ? (
                                                                                                <div className="flex items-center justify-center gap-1.5">
                                                                                                    <span className={`w-2 h-2 rounded-full ${activeStep.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-400'}`}></span>
                                                                                                    <span className="font-medium text-slate-700">{activeStep.step_name}</span>
                                                                                                </div>
                                                                                            ) : (
                                                                                                <span className="text-slate-400 text-xs font-medium">Belum Mulai</span>
                                                                                            )}
                                                                                        </td>
                                                                                        <td className="px-6 py-3 text-center">
                                                                                            <div className="flex items-center justify-center gap-2">
                                                                                                {auth.user.role === 'admin_gudang' && item.status === 'pending' && (
                                                                                                    <button
                                                                                                        onClick={(e) => {
                                                                                                            e.preventDefault();
                                                                                                            router.post(route('production.start', item.id), {}, { preserveScroll: true });
                                                                                                        }}
                                                                                                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-violet-600 text-white hover:bg-violet-700 rounded-md text-[11px] font-bold transition-colors shadow-sm whitespace-nowrap"
                                                                                                    >
                                                                                                        <IconBox className="w-3.5 h-3.5 shrink-0" />
                                                                                                        Keluarkan
                                                                                                    </button>
                                                                                                )}
                                                                                                <Link
                                                                                                    href={route('production.show', item.id)}
                                                                                                    className="inline-flex items-center px-2.5 py-1 bg-white border border-slate-200 hover:border-violet-300 hover:text-violet-600 rounded-md text-[11px] font-bold text-slate-600 transition-colors shadow-sm whitespace-nowrap"
                                                                                                >
                                                                                                    Track & Update
                                                                                                </Link>
                                                                                            </div>
                                                                                        </td>
                                                                                    </tr>
                                                                                );
                                                                            })}
                                                                        </tbody>
                                                                    </table>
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
                        </div>
                        {productions.links && productions.links.length > 3 && (
                            <div className="border-t border-slate-100 p-4 bg-slate-50">
                                <SimplePagination 
                                    currentPage={productions.current_page}
                                    lastPage={productions.last_page}
                                    links={productions.links}
                                />
                            </div>
                        )}
                    </div>
            </PageContainer>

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
                        {selectedSpkDoc ? (
                            <SuratPerintahKerja document={selectedSpkDoc} order={selectedOrder} />
                        ) : (
                            <div className="text-center py-10 text-slate-500 bg-slate-50 border border-slate-200 rounded-xl">
                                Dokumen SPK tidak ditemukan untuk antrean ini.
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
        </AuthenticatedLayout>
    );
}
