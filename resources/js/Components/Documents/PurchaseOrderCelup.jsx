import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { router } from '@inertiajs/react';

function IconPrinter({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0v-2.94a2.25 2.25 0 0 1 2.25-2.25h6a2.25 2.25 0 0 1 2.25 2.25v2.94ZM15 12h-.008v.008H15V12Zm-3 0h-.008v.008H12V12Zm-3 0h-.008v.008H9V12Z" /></svg>);
}

const sanitizeFilename = (name) => name.replace(/[\/\\:*?"<>|]/g, '-').replace(/\s+/g, '_');

export default function PurchaseOrderCelup({ order }) {
    const [termOfPayment, setTermOfPayment] = useState(order?.term_of_payment || '');
    const contentRef = useRef(null);
    
    const handleSaveTop = () => {
        router.put(route('po.dyeing-orders.update-top', order.id), {
            term_of_payment: termOfPayment
        }, {
            preserveScroll: true,
            preserveState: true,
        });
    };
    
    const handlePrint = useReactToPrint({
        contentRef: contentRef,
        documentTitle: sanitizeFilename(`PO_Celup_${order.dyeing_number}`),
    });

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const uniqueStyles = Array.from(new Set((order.items || []).map(i => i.target_style).filter(s => s && s !== '-'))).join(', ');

    return (
        <div>
            {/* Action Bar */}
            <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 print:hidden">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <label htmlFor="termOfPayment" className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                        Term of Payment (ToP):
                    </label>
                    <input 
                        type="text" 
                        id="termOfPayment"
                        value={termOfPayment}
                        onChange={(e) => setTermOfPayment(e.target.value)}
                        onBlur={handleSaveTop}
                        className="flex-1 sm:w-64 border-slate-300 rounded-lg shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm"
                        placeholder="Misal: 30 Hari"
                    />
                </div>
                <button
                    onClick={handlePrint}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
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
                        <h1 className="text-center text-xl font-extrabold tracking-widest text-black">PURCHASE ORDER (CELUP)</h1>
                    </div>

                    {/* Doc Info */}
                    <div className="border-b border-black px-8 py-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-black font-medium text-xs">Dyeing PO No.</p>
                                <p className="font-bold text-black text-base">{order.dyeing_number}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">PO-Buyer</p>
                                <p className="font-bold text-black">{order.purchase_order ? order.purchase_order.po_number : '-'}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Order Date</p>
                                <p className="font-bold text-black">{formatDate(order.created_at)}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Delivery Date</p>
                                <p className="font-bold text-black">{formatDate(order.sent_date)}</p>
                            </div>
                            {uniqueStyles && (
                                <div className="col-span-2">
                                    <p className="text-black font-medium text-xs">Style</p>
                                    <p className="font-bold text-black">{uniqueStyles}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Supplier Info */}
                    <div className="border-b border-black px-8 py-5 print:py-3 flex justify-between">
                        <div className="w-1/2 pr-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-black mb-2">TO.</p>
                            <p className="text-sm font-bold text-black">{order.supplier?.name || '-'}</p>
                            {order.supplier?.address && <p className="text-xs text-black mt-1">{order.supplier.address}</p>}
                            {order.supplier?.phone && <p className="text-xs text-black">Telp: {order.supplier.phone}</p>}
                        </div>
                        <div className="w-1/2 pl-4 text-xs text-black">
                            <table className="w-full text-black leading-snug">
                                <tbody>
                                    <tr>
                                        <td className="align-top py-0.5 whitespace-nowrap pr-2">Delivery To</td>
                                        <td className="align-top py-0.5 px-1">:</td>
                                        <td className="py-0.5">Accessories Jl. Raya Bandung - Cirebon RT.001/001 Desa Tomo Kecamatan Tomo Kabupaten Sumedang</td>
                                    </tr>
                                    <tr>
                                        <td className="align-top py-0.5 whitespace-nowrap pr-2">Telephone</td>
                                        <td className="align-top py-0.5 px-1">:</td>
                                        <td className="py-0.5">0233-3602024</td>
                                    </tr>
                                    <tr>
                                        <td className="align-top py-0.5 whitespace-nowrap pr-2">Currency</td>
                                        <td className="align-top py-0.5 px-1">:</td>
                                        <td className="py-0.5">IDR</td>
                                    </tr>
                                    <tr>
                                        <td className="align-top py-0.5 whitespace-nowrap pr-2">ToP</td>
                                        <td className="align-top py-0.5 px-1">:</td>
                                        <td className="py-0.5 min-h-[1.5rem] inline-block w-full font-semibold">{termOfPayment || '.......................................................'}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="px-8 py-2">
                        <table className="w-full text-sm border-collapse border border-black mb-2">
                            <thead className="bg-slate-50 print:bg-transparent">
                                <tr>
                                    <th className="border border-black py-2 px-2 text-center font-bold text-black">No</th>
                                    <th className="border border-black py-2 px-2 text-center font-bold text-black">Material</th>
                                    <th className="border border-black py-2 px-2 text-center font-bold text-black">Color Code</th>
                                    <th className="border border-black py-2 px-2 text-center font-bold text-black">Color</th>
                                    <th className="border border-black py-2 px-2 text-center font-bold text-black">Qty Sent</th>
                                    <th className="border border-black py-2 px-2 text-center font-bold text-black">Unit</th>
                                    <th className="border border-black py-2 px-2 text-center font-bold text-black">Price</th>
                                    <th className="border border-black py-2 px-2 text-center font-bold text-black">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(order.items || []).map((item, idx) => (
                                    <tr key={item.id} className="border-b border-black">
                                        <td className="border border-black py-2 px-2 text-center text-black font-medium">{idx + 1}</td>
                                        <td className="border border-black py-2 px-2 text-center text-black font-bold">
                                            {item.material?.name || '-'}
                                        </td>
                                        <td className="border border-black py-2 px-2 text-center text-black font-medium">{item.target_color_code || '-'}</td>
                                        <td className="border border-black py-2 px-2 text-center text-black font-medium">{item.target_color || '-'}</td>
                                        <td className="border border-black py-2 px-2 text-center text-black font-bold tabular-nums">
                                            {parseFloat(item.qty_sent || 0).toLocaleString('id-ID')}
                                        </td>
                                        <td className="border border-black py-2 px-2 text-center text-black text-xs font-bold uppercase">{item.unit}</td>
                                        <td className="border border-black py-2 px-2 text-center text-black font-medium tabular-nums">
                                            {item.price_per_kg ? parseFloat(item.price_per_kg).toLocaleString('id-ID') : '-'}
                                        </td>
                                        <td className="border border-black py-2 px-2 text-center text-black font-bold tabular-nums">
                                            {item.total_price ? parseFloat(item.total_price).toLocaleString('id-ID') : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                {order.has_ppn ? (
                                    <>
                                        <tr className="border-t-2 border-black">
                                            <td colSpan="7" className="border border-black py-1.5 px-2 text-right text-black font-bold uppercase tracking-wider">
                                                Subtotal (IDR)
                                            </td>
                                            <td className="border border-black py-1.5 px-2 text-center text-black font-bold tabular-nums">
                                                {parseFloat((order.items || []).reduce((acc, curr) => acc + (parseFloat(curr.total_price) || 0), 0)).toLocaleString('id-ID')}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colSpan="7" className="border border-black py-1.5 px-2 text-right text-black font-bold uppercase tracking-wider">
                                                PPN 11%
                                            </td>
                                            <td className="border border-black py-1.5 px-2 text-center text-black font-bold tabular-nums">
                                                {parseFloat((order.items || []).reduce((acc, curr) => acc + (parseFloat(curr.total_price) || 0), 0) * 0.11).toLocaleString('id-ID')}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td colSpan="7" className="border border-black py-1.5 px-2 text-right text-black font-bold uppercase tracking-wider">
                                                Grand Total (IDR)
                                            </td>
                                            <td className="border border-black py-1.5 px-2 text-center text-black font-bold tabular-nums">
                                                {parseFloat((order.items || []).reduce((acc, curr) => acc + (parseFloat(curr.total_price) || 0), 0) * 1.11).toLocaleString('id-ID')}
                                            </td>
                                        </tr>
                                    </>
                                ) : (
                                    <tr className="border-t-2 border-black">
                                        <td colSpan="7" className="border border-black py-2 px-2 text-right text-black font-bold uppercase tracking-wider">
                                            Total Price (IDR)
                                        </td>
                                        <td className="border border-black py-2 px-2 text-center text-black font-bold tabular-nums">
                                            {parseFloat((order.items || []).reduce((acc, curr) => acc + (parseFloat(curr.total_price) || 0), 0)).toLocaleString('id-ID')}
                                        </td>
                                    </tr>
                                )}
                            </tfoot>
                        </table>
                    </div>

                    {/* Notes & Signatures */}
                    <div className="px-8 pt-2 pb-4 flex flex-col sm:flex-row justify-between gap-8 sm:gap-4 page-break-inside-avoid">
                        <div className="flex-1">
                            {order.note && (
                                <>
                                    <p className="text-xs font-bold text-black uppercase mb-1">Special Notes</p>
                                    <div className="p-2 bg-slate-50 border border-black rounded-md text-sm text-black italic print:bg-transparent">
                                        {order.note}
                                    </div>
                                </>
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
