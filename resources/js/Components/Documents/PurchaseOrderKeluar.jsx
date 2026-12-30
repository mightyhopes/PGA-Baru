import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

function IconPrinter({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0v-2.94a2.25 2.25 0 0 1 2.25-2.25h6a2.25 2.25 0 0 1 2.25 2.25v2.94ZM15 12h-.008v.008H15V12Zm-3 0h-.008v.008H12V12Zm-3 0h-.008v.008H9V12Z" /></svg>);
}

const sanitizeFilename = (name) => name.replace(/[\/\\:*?"<>|]/g, '-').replace(/\s+/g, '_');

export default function PurchaseOrderKeluar({ order }) {
    const contentRef = useRef(null);
    
    const handlePrint = useReactToPrint({
        contentRef: contentRef,
        documentTitle: sanitizeFilename(`PO_Keluar_${order.order_number}`),
    });

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div>
            {/* Action Bar */}
            <div className="mb-4 flex justify-end bg-slate-50 p-4 rounded-xl border border-slate-200 print:hidden">
                <button
                    onClick={handlePrint}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                >
                    <IconPrinter className="h-4 w-4" />
                    Cetak / Simpan PDF
                </button>
            </div>
            
            <div className="mx-auto max-w-4xl overflow-x-auto rounded-2xl border border-slate-200 shadow-lg print:overflow-visible print:border-0 print:shadow-none print:p-0 print:m-0">
                <div ref={contentRef} className="bg-white w-full min-w-[768px] print-document-container pb-12">
                    {/* Header */}
                    <div className="relative flex items-center border-b-4 border-double border-black bg-white pb-4 px-8 pt-6">
                        <div className="flex-shrink-0 mr-4">
                            <img src="/Logo PGA.png" alt="Logo PGA" style={{ width: '128px', height: '128px' }} />
                        </div>
                        <div className="text-center flex-grow">
                            <h2 className="text-xl sm:text-2xl font-bold text-black tracking-wider">PT. PERFECT GARMENT ACCESSORIES</h2>
                            <p className="text-xs sm:text-sm text-black mt-1.5 font-semibold">Jl. Raya Bandung Cirebon No. 8 Dsn. Cikalong, Desa Tomo,</p>
                            <p className="text-xs sm:text-sm text-black font-semibold">Kec. Tomo, Kabupaten Sumedang 45382. Telp: 0233-3602024</p>
                        </div>
                    </div>

                    {/* Title */}
                    <div className="bg-white px-8 py-3">
                        <h1 className="text-center text-xl font-extrabold tracking-widest text-black">
                            {order.parent_id ? 'PURCHASE ORDER (RETUR KELUAR)' : 'PURCHASE ORDER (KELUAR)'}
                        </h1>
                    </div>

                    {/* Doc Info */}
                    <div className="border-b border-black px-8 py-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-black font-medium text-xs">PO Keluar No.</p>
                                <p className="font-bold text-black text-base">{order.order_number}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Supplier</p>
                                <p className="font-bold text-black">{order.supplier ? order.supplier.name : '-'}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">PO Date</p>
                                <p className="font-bold text-black">{formatDate(order.order_date)}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Term of Payment</p>
                                <p className="font-bold text-black">{order.term_of_payment || '-'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Detail Table */}
                    <div className="px-8 py-6">
                        <table className="w-full border border-black border-collapse text-left text-sm text-black">
                            <thead>
                                <tr className="border-b border-black bg-slate-50 font-bold">
                                    <th className="border-r border-black px-4 py-2 text-center w-12">No</th>
                                    <th className="border-r border-black px-4 py-2">Nama Material / Alat</th>
                                    <th className="border-r border-black px-4 py-2 text-center w-28">Qty</th>
                                    <th className="border-r border-black px-4 py-2 text-center w-24">Satuan</th>
                                    <th className="border-r border-black px-4 py-2 text-right w-36">Harga Satuan</th>
                                    <th className="px-4 py-2 text-right w-44">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items && order.items.map((item, idx) => (
                                    <tr key={item.id} className="border-b border-black">
                                        <td className="border-r border-black px-4 py-2 text-center">{idx + 1}</td>
                                        <td className="border-r border-black px-4 py-2 font-medium">
                                            {item.material ? item.material.name : '-'}
                                            {item.type_variant ? ` (${item.type_variant})` : ''}
                                            {item.color_variant ? ` - ${item.color_variant}` : ''}
                                            {item.size ? ` - Ukuran: ${item.size}${item.size_unit ? ' ' + item.size_unit : ''}` : ''}
                                            
                                            {/* Progress Info */}
                                            <div className="mt-2 flex flex-col gap-1 print:hidden">
                                                <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                                    <span>Terima: {item.received_qty || 0}</span>
                                                    <span>Sisa: {Math.max(0, item.qty - (item.received_qty || 0))}</span>
                                                </div>
                                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full ${item.received_qty >= item.qty ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                                                        style={{ width: `${Math.min(100, ((item.received_qty || 0) / item.qty) * 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="border-r border-black px-4 py-2 text-center tabular-nums">{parseFloat(item.qty).toLocaleString('id-ID')}</td>
                                        <td className="border-r border-black px-4 py-2 text-center">{item.unit || 'pcs'}</td>
                                        <td className="border-r border-black px-4 py-2 text-right tabular-nums">{formatCurrency(item.price_per_unit)}</td>
                                        <td className="px-4 py-2 text-right tabular-nums">{formatCurrency(item.total_price)}</td>
                                    </tr>
                                ))}
                                
                                {/* Calculations */}
                                <tr className="border-b border-black font-semibold">
                                    <td colSpan={4} className="border-r border-black px-4 py-2 text-right bg-slate-50">Subtotal</td>
                                    <td colSpan={2} className="px-4 py-2 text-right tabular-nums">{formatCurrency(order.total_amount)}</td>
                                </tr>
                                {order.has_ppn && (
                                    <tr className="border-b border-black font-semibold text-indigo-700">
                                        <td colSpan={4} className="border-r border-black px-4 py-2 text-right bg-indigo-50/20">PPN 11%</td>
                                        <td colSpan={2} className="px-4 py-2 text-right tabular-nums">{formatCurrency(order.tax_amount)}</td>
                                    </tr>
                                )}
                                <tr className="font-extrabold text-base bg-slate-100">
                                    <td colSpan={4} className="border-r border-black px-4 py-2.5 text-right">TOTAL</td>
                                    <td colSpan={2} className="px-4 py-2.5 text-right tabular-nums">{formatCurrency(order.grand_total)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Notes & Signatures */}
                    <div className="px-8 pt-4 pb-6 flex flex-col sm:flex-row justify-between gap-8 sm:gap-4 page-break-inside-avoid">
                        <div className="flex-1">
                            {order.note && (
                                <div className="text-sm text-black">
                                    <p className="font-bold underline mb-1">Catatan:</p>
                                    <p className="whitespace-pre-line leading-relaxed">{order.note}</p>
                                </div>
                            )}
                        </div>
                        <div className="flex flex-row justify-end gap-12 pt-4 sm:pt-0 pr-8">
                            <div className="text-center w-40 relative">
                                <p className="text-sm font-semibold text-black mb-20">Direktur,</p>
                                <p className="font-bold text-black text-sm underline underline-offset-4 decoration-2">Mr. Wang</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
