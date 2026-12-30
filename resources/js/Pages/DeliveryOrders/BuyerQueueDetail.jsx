import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

// ─── Inline SVG Icons ─────────────────────────────────────────────────────────

const IcoArrowLeft = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
    </svg>
);

const IcoTruck = ({ className = 'h-5 w-5' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
    </svg>
);

const IcoClipboard = ({ className = 'h-5 w-5' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
    </svg>
);

const IcoBuilding = ({ className = 'h-6 w-6' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.053.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75Z" />
    </svg>
);

const IcoSearch = ({ className = 'h-5 w-5' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

export default function BuyerQueueDetail({ buyer, orders }) {
    const { auth } = usePage().props;
    const isGudang = auth.user.role === 'admin_gudang' || auth.user.role === 'super_admin';

    const [searchQuery, setSearchQuery] = useState('');

    // Calculate aggregated statistics based on total orders passed
    const totalRemainingKg = orders.reduce((sum, po) => sum + (Number(po.remaining_qty) || 0), 0);
    // For consolidation: pick PO with the smallest po_number as anchor
    const sortedByPoNumber = [...orders].sort((a, b) => (a.po_number || '').localeCompare(b.po_number || ''));
    const smallestPoId = sortedByPoNumber[0]?.id;

    // Filter pending POs based on search query
    const filteredOrders = useMemo(() => {
        if (!searchQuery) return orders;
        const q = searchQuery.toLowerCase();
        return orders.filter(po => {
            const matchPoNumber = po.po_number?.toLowerCase().includes(q);
            const matchStyle = po.items[0]?.style?.toLowerCase().includes(q);
            const matchItems = po.items.some(item => 
                item.product?.name?.toLowerCase().includes(q) || 
                item.color?.toLowerCase().includes(q)
            );
            return matchPoNumber || matchStyle || matchItems;
        });
    }, [orders, searchQuery]);

    return (
        <AuthenticatedLayout>
            <Head title={`Antrean Pengiriman - ${buyer.company || buyer.name}`} />

            <div className="py-6 lg:py-8 min-h-screen bg-slate-50/50">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    
                    {/* Back Button */}
                    <Link
                        href={route('po.delivery-orders.index')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-slate-50 hover:text-indigo-600"
                    >
                        <IcoArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Daftar Surat Jalan
                    </Link>

                    {/* Buyer Profile Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm mb-6">
                        <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500" />
                        <div className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600">
                                    <IcoBuilding className="h-6 w-6" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-extrabold text-slate-900 leading-tight">
                                        {buyer.company || buyer.name}
                                    </h1>
                                    <p className="text-sm font-semibold text-slate-500 mt-1">
                                        Buyer Code: <span className="text-slate-700 font-bold">{buyer.code || buyer.id}</span>
                                    </p>
                                    {buyer.address && (
                                        <p className="text-xs text-slate-400 mt-1.5 max-w-xl leading-relaxed">
                                            {buyer.address}
                                        </p>
                                    )}
                                </div>
                            </div>
                            
                            {/* Summary Badges */}
                            <div className="flex flex-wrap gap-3">
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center min-w-[110px]">
                                    <div className="text-xs font-semibold text-slate-500">Antrean PO</div>
                                    <div className="text-lg font-black text-slate-800 mt-0.5">{orders.length} PO</div>
                                </div>
                                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-center min-w-[150px]">
                                    <div className="text-xs font-semibold text-indigo-600">Total Siap Kirim</div>
                                    <div className="text-lg font-black text-indigo-700 mt-0.5">
                                        {totalRemainingKg.toLocaleString('id-ID')} Kg
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="mb-6">
                        <div className="relative">
                            <IcoSearch className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Cari berdasarkan nomor PO, nama barang, warna, atau style..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-11 pr-10 text-sm text-slate-900 placeholder-slate-400 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    Batal
                                </button>
                            )}
                        </div>
                    </div>

                    {/* PO List Header */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <IcoClipboard className="h-5 w-5 text-indigo-600" />
                            <h2 className="text-base font-extrabold text-slate-800">
                                Daftar Rincian PO Siap Kirim
                            </h2>
                        </div>
                        {searchQuery && (
                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                                Menampilkan {filteredOrders.length} dari {orders.length} PO
                            </span>
                        )}
                    </div>

                    {/* PO List */}
                    {filteredOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white py-14 text-center shadow-sm">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50">
                                <IcoTruck className="h-7 w-7 text-slate-300" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-700">
                                    {searchQuery ? 'Hasil pencarian kosong' : 'Tidak ada PO yang siap kirim'}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-400">
                                    {searchQuery 
                                        ? 'Coba gunakan kata kunci pencarian yang lain.' 
                                        : 'Semua PO untuk buyer ini sudah terkirim atau belum menyelesaikan proses packing.'}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filteredOrders.map(po => {
                                return (
                                    <div key={po.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                        {/* PO Header */}
                                        <div className="bg-slate-50/70 border-b border-slate-200/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-sm font-black text-slate-900">
                                                        {po.po_number}
                                                    </span>
                                                    <span className="text-slate-300">•</span>
                                                    <span className="inline-flex items-center rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                                                        Style: {po.items[0]?.style || '-'}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-400 font-semibold">
                                                    Tanggal Order: {po.order_date ? new Date(po.order_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100">
                                                    {Number(po.remaining_qty).toLocaleString('id-ID')} Kg Siap Kirim
                                                </span>
                                                {isGudang && (
                                                    <Link
                                                        href={route('po.delivery-orders.create', po.id)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-indigo-700 active:scale-[0.98]"
                                                    >
                                                        <IcoTruck className="h-3.5 w-3.5" />
                                                        Buat SJ PO Ini
                                                    </Link>
                                                )}
                                            </div>
                                        </div>

                                        {/* Table representing items in this PO */}
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full text-xs text-left">
                                                <thead className="bg-slate-50/50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                                                    <tr>
                                                        <th className="px-5 py-3 font-bold text-slate-500 w-[24%]">Nama Barang / Warna</th>
                                                        <th className="px-4 py-3 text-right font-bold text-slate-500 w-[17%]">Target PO</th>
                                                        <th className="px-4 py-3 text-right font-bold text-slate-500 w-[17%]">Sudah Dikirim (Terkirim)</th>
                                                        <th className="px-4 py-3 text-right font-bold text-slate-500 w-[17%]">Sisa Belum Dikirim</th>
                                                        <th className="px-5 py-3 text-right font-bold text-slate-500 w-[25%]">Siap Kirim di Gudang (Packing)</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {po.items.map(item => {
                                                        const dois = item.delivery_order_items || item.deliveryOrderItems || [];
                                                        const deliveredKg = dois.reduce((sum, doi) => sum + Number(doi.delivered_qty || 0), 0);
                                                        const deliveredBuyer = dois.reduce((sum, doi) => sum + Number(doi.delivered_qty_buyer || 0), 0);

                                                        let packedQty = 0;
                                                        const prod = item.production;
                                                        if (prod) {
                                                            const steps = prod.steps || prod.productionSteps || [];
                                                            const packingStep = steps.find(s => s.step_name === 'Packing');
                                                            if (packingStep && packingStep.status === 'completed') {
                                                                packedQty = Number(packingStep.output_qty) || 0;
                                                            }
                                                        }

                                                        const remainingKg = Math.max(0, packedQty - deliveredKg);
                                                        const remainingBuyer = Math.max(0, Number(item.qty || 0) - deliveredBuyer);
                                                        const remainingPoKg = Math.max(0, Number(item.qty_kg || 0) - deliveredKg);
                                                        
                                                        const conversionRatio = Number(item.qty_kg) > 0 ? Number(item.qty) / Number(item.qty_kg) : 0;
                                                        const remainingReadyBuyer = remainingKg * conversionRatio;
                                                        
                                                        const pctShipped = item.qty > 0 ? Math.min(100, Math.round((deliveredBuyer / item.qty) * 100)) : 0;
                                                        const isCompleted = remainingBuyer === 0;

                                                        return (
                                                            <tr key={item.id} className="hover:bg-slate-50/30 transition-colors">
                                                                <td className="px-5 py-4 font-semibold text-slate-800">
                                                                    <div className="font-bold text-slate-900 text-sm">{item.product?.name || '-'}</div>
                                                                    {item.color && (
                                                                        <div className="text-slate-500 font-normal text-[11px] mt-0.5">
                                                                            Warna: <span className="font-semibold text-slate-600">{item.color}</span>
                                                                        </div>
                                                                    )}
                                                                    
                                                                    {/* Shipping Progress Bar */}
                                                                    <div className="mt-2.5 space-y-1 max-w-[170px]">
                                                                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
                                                                            <span>Terkirim:</span>
                                                                            <span className={isCompleted ? "text-emerald-600 font-black" : "text-slate-600 font-black"}>
                                                                                {pctShipped}%
                                                                            </span>
                                                                        </div>
                                                                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                                            <div 
                                                                                className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                                                                                style={{ width: `${pctShipped}%` }}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                
                                                                {/* Target PO Column */}
                                                                <td className="px-4 py-4 text-right font-medium text-slate-600">
                                                                    <div className="font-bold text-slate-800">{Number(item.qty).toLocaleString('id-ID')} <span className="text-[10px] font-normal text-slate-400">{item.unit || 'Yds'}</span></div>
                                                                    <div className="text-[11px] text-slate-400 font-semibold mt-0.5">~{Number(item.qty_kg).toLocaleString('id-ID')} Kg</div>
                                                                </td>
                                                                
                                                                {/* Sudah Dikirim (Terkirim) Column */}
                                                                <td className="px-4 py-4 text-right font-bold">
                                                                    <div className="text-emerald-600 font-extrabold">{deliveredBuyer.toLocaleString('id-ID')} <span className="text-[10px] text-emerald-500 font-normal">{item.unit || 'Yds'}</span></div>
                                                                    <div className="text-[11px] text-slate-400 font-semibold mt-0.5">~{deliveredKg.toLocaleString('id-ID')} Kg</div>
                                                                </td>
                                                                
                                                                {/* Sisa Belum Dikirim Column */}
                                                                <td className="px-4 py-4 text-right font-bold">
                                                                    {isCompleted ? (
                                                                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-250 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                                            Selesai
                                                                        </span>
                                                                    ) : (
                                                                        <>
                                                                            <div className="text-rose-600 font-extrabold">
                                                                                {remainingBuyer.toLocaleString('id-ID')} <span className="text-[10px] text-rose-500 font-normal">{item.unit || 'Yds'}</span>
                                                                            </div>
                                                                            <div className="text-[11px] text-rose-400/80 font-semibold mt-0.5">~{remainingPoKg.toLocaleString('id-ID')} Kg</div>
                                                                        </>
                                                                    )}
                                                                </td>
                                                                
                                                                {/* Siap Kirim di Gudang (Ready Stock) Column */}
                                                                <td className="px-5 py-4 text-right font-black">
                                                                    {remainingKg > 0 ? (
                                                                        <div>
                                                                            <div className="inline-flex items-center justify-end gap-1.5">
                                                                                <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                                                                                <span className="text-blue-600 text-sm font-extrabold">{remainingKg.toLocaleString('id-ID')}</span>
                                                                                <span className="text-[10px] text-blue-400 font-normal">Kg</span>
                                                                            </div>
                                                                            {remainingReadyBuyer > 0 && (
                                                                                <div className="text-[11px] text-slate-400 font-semibold mt-0.5">
                                                                                    ~{remainingReadyBuyer.toLocaleString('id-ID', { maximumFractionDigits: 2 })} <span className="text-[9px] font-normal">{item.unit || 'Yds'}</span>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <span className="text-slate-300 font-normal text-xs">-</span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Bottom Consolidation Floating Action Bar */}
                    {isGudang && filteredOrders.length > 1 && (
                        <div className="mt-8 rounded-2xl bg-gradient-to-r from-indigo-650 to-blue-600 text-white p-6 shadow-lg shadow-indigo-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                            <div>
                                <h3 className="text-base font-black">Kirim Konsolidasi PO</h3>
                                <p className="text-xs text-indigo-100 mt-1 max-w-md">
                                    Terdapat {filteredOrders.length} PO aktif hasil filter untuk buyer ini. Anda dapat menggabungkan pengiriman seluruh PO ini dalam satu Surat Jalan.
                                </p>
                            </div>
                            <Link
                                href={`${route('po.delivery-orders.create', smallestPoId)}?consolidation=true`}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-indigo-700 shadow-md transition-all hover:bg-slate-50 hover:shadow-lg active:scale-[0.98] shrink-0"
                            >
                                <IcoTruck className="h-4 w-4 text-indigo-650" />
                                Buat SJ Konsolidasi ({filteredOrders.length} PO)
                            </Link>
                        </div>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
