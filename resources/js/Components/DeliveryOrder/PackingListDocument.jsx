import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { router } from '@inertiajs/react';

function IconPrinter({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0v-2.94a2.25 2.25 0 0 1 2.25-2.25h6a2.25 2.25 0 0 1 2.25 2.25v2.94ZM15 12h-.008v.008H15V12Zm-3 0h-.008v.008H12V12Zm-3 0h-.008v.008H9V12Z" /></svg>);
}

const sanitizeFilename = (name) => name.replace(/[\/\\:*?"<>|]/g, '-').replace(/\s+/g, '_');

export default function PackingListDocument({ deliveryOrder, approverName, setApproverName, onSaveDetails, auth }) {
    const buyer = deliveryOrder.buyer || {};

    const contentRef = useRef(null);
    const handlePrint = useReactToPrint({
        contentRef: contentRef,
        documentTitle: sanitizeFilename(`PackingList_${deliveryOrder.do_number}`),
    });

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const items = (deliveryOrder.items || []).filter(i => Number(i.delivered_qty_buyer || i.delivered_qty) > 0);

    const totalQty = items.reduce((sum, item) => sum + Number(item.delivered_qty_buyer || 0), 0);
    const totalNetto = items.reduce((sum, item) => sum + Number(item.delivered_qty || 0), 0);

    const uniqueUnits = Array.from(new Set(items.map(item => item.purchase_order_item?.unit || 'YDS')));
    const unitText = uniqueUnits.length === 1 ? uniqueUnits[0] : '';

    return (
        <div>
            {/* Action Bar */}
            <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <label htmlFor="signatoryName" className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                        Nama Penandatangan:
                    </label>
                    <input 
                        type="text" 
                        id="approverName"
                        value={approverName}
                        onChange={(e) => setApproverName(e.target.value)}
                        onBlur={onSaveDetails}
                        className="flex-1 sm:w-64 border-slate-300 rounded-lg shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm"
                        placeholder="Contoh: WINDI LUSIANI"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                    {auth && ['finance', 'super_admin', 'atasan'].includes(auth.user?.role) && (
                        <button
                            type="button"
                            onClick={() => {
                                router.post(route('finance.invoices.toggle-packing-list-approval', deliveryOrder.id), {}, {
                                    preserveScroll: true
                                });
                            }}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ring-1 ring-inset transition-all cursor-pointer ${
                                deliveryOrder.packing_list_approved_by_finance
                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 hover:bg-emerald-100'
                                    : 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700'
                            }`}
                        >
                            {deliveryOrder.packing_list_approved_by_finance ? '✓ Packing List Approved' : 'Approve Packing List'}
                        </button>
                    )}

                    <button
                        onClick={handlePrint}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-700 hover:shadow-lg focus:outline-none"
                    >
                        <IconPrinter className="h-4 w-4" />
                        Cetak / Simpan PDF
                    </button>
                </div>
            </div>
            
            {/* Document Container */}
            <div className="mx-auto max-w-4xl overflow-x-auto rounded-2xl border border-slate-200 shadow-lg print:overflow-visible print:border-0 print:shadow-none print:p-0 print:m-0">
                <div ref={contentRef} className="bg-white w-full min-w-[768px] print-document-container pb-12">
                    
                    {/* Header PGA */}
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
                        <h1 className="text-center text-xl font-extrabold tracking-widest text-black">PACKING LIST</h1>
                    </div>

                    {/* Doc Info */}
                    <div className="border-b border-black px-8 py-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-black font-medium text-xs">Invoice No.</p>
                                <p className="font-bold text-black">{deliveryOrder.invoice_number || '-'}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Date</p>
                                <p className="font-bold text-black">{formatDate(deliveryOrder.delivery_date)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Buyer Info */}
                    <div className="border-b border-black px-8 py-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-black mb-2">Customer</p>
                        <p className="text-sm font-bold text-black">{buyer.company || buyer.name || '-'}</p>
                        {buyer.address && <p className="text-xs text-black mt-1">{buyer.address}</p>}
                    </div>

                    {/* Table */}
                    <div className="px-8 py-4">
                        <table className="w-full text-sm border-collapse border border-black">
                            <thead>
                                <tr className="align-middle text-center">
                                    <th className="px-2 py-3 w-[5%] font-bold uppercase tracking-wider text-black border border-black">No</th>
                                    <th className="px-2 py-3 w-[45%] font-bold uppercase tracking-wider text-black text-left border border-black">Description</th>
                                    <th className="px-2 py-3 w-[15%] font-bold uppercase tracking-wider text-black border border-black">Quantity</th>
                                    <th className="px-2 py-3 w-[15%] font-bold uppercase tracking-wider text-black border border-black">Netto (Kgs)</th>
                                    <th className="px-2 py-3 w-[15%] font-bold uppercase tracking-wider text-black border border-black">Bruto (Kgs)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, idx) => {
                                    const poItem = item.purchase_order_item || {};
                                    const poNumber = poItem.purchase_order?.po_number || '-';
                                    const style = poItem.style || '-';
                                    const productName = poItem.product?.name || '-';
                                    const color = poItem.color ? `COL. ${poItem.color}` : '';
                                    const size = poItem.size || (poItem.sizes && poItem.sizes.length > 0 ? poItem.sizes.map(sz => sz.size).join(', ') : '');
                                    
                                    const formatNum = (num) => parseFloat(num || 0).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 3 });

                                    return (
                                        <tr key={item.id}>
                                            <td className="py-4 px-2 text-black text-center align-middle border border-black">{idx + 1}</td>
                                            <td className="py-4 px-2 text-black text-left align-middle leading-relaxed border border-black">
                                                {idx === 0 && (
                                                    <div className="font-bold mb-1">SJ NO. {deliveryOrder.do_number}</div>
                                                )}
                                                <div>({poNumber}) STYLE : {style}</div>
                                                <div>{productName} {color} {size}</div>
                                            </td>
                                            <td className="py-4 px-2 text-center align-middle text-black font-medium border border-black">
                                                {formatNum(item.delivered_qty_buyer)} {poItem.unit || 'YDS'}
                                            </td>
                                            <td className="py-4 px-2 text-center align-middle text-black font-medium border border-black">
                                                {formatNum(item.delivered_qty)} KG
                                            </td>
                                            <td className="py-4 px-2 text-center align-middle text-black font-medium border border-black">
                                                {/* Kosong */}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {/* Total Row */}
                                <tr className="font-bold border border-black">
                                    <td colSpan="2" className="py-4 px-2 text-center text-black tracking-widest uppercase border border-black">Total</td>
                                    <td className="py-4 px-2 text-center text-black border border-black">
                                        {parseFloat(totalQty).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} {unitText}
                                    </td>
                                    <td className="py-4 px-2 text-center text-black border border-black">
                                        {parseFloat(totalNetto).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} KG
                                    </td>
                                    <td className="py-4 px-2 text-center text-black border border-black">
                                        {/* Kosong */}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Signature */}
                    <div className="flex justify-end pt-8 pr-16 page-break-inside-avoid relative">
                        <div className="text-center w-64 relative">
                            <p className="text-xs font-bold text-black mb-2 uppercase">PT. PERFECT GARMENT ACCESSORIES</p>
                            <div className="h-16 flex items-center justify-center relative my-1">
                                {!deliveryOrder.packing_list_approved_by_finance && (
                                    <span className="text-xs text-slate-300 italic select-none print:hidden">[ Belum Di-ACC ]</span>
                                )}
                            </div>
                            <p className="font-bold text-black text-sm underline underline-offset-4 decoration-2">{approverName || '...................'}</p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
