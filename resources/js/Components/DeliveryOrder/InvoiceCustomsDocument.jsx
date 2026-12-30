import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { router } from '@inertiajs/react';

function IconPrinter({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0v-2.94a2.25 2.25 0 0 1 2.25-2.25h6a2.25 2.25 0 0 1 2.25 2.25v2.94ZM15 12h-.008v.008H15V12Zm-3 0h-.008v.008H12V12Zm-3 0h-.008v.008H9V12Z" /></svg>);
}

const sanitizeFilename = (name) => name.replace(/[\/\\:*?"<>|]/g, '-').replace(/\s+/g, '_');

export default function InvoiceCustomsDocument({ 
    deliveryOrder, 
    exchangeRateInput, 
    setExchangeRateInput, 
    exchangeRate, 
    setExchangeRate,
    approverName,
    onSaveDetails,
    auth
}) {
    const buyer = deliveryOrder.buyer || {};
    const order = deliveryOrder.purchase_order || {};

    const parseLocalNumber = (val) => {
        if (!val) return '';
        let cleaned = val.replace(/\./g, ''); // remove thousand separators (dots)
        cleaned = cleaned.replace(/,/g, '.'); // replace decimal separator (comma) with dot
        return cleaned;
    };

    // Extract unique PO numbers from items
    const poNumbers = Array.from(new Set(deliveryOrder.items?.map(item => item.purchase_order_item?.purchase_order?.po_number).filter(Boolean)));

    // Pre-calculate rowSpan for PO column
    let currentPO = null;
    const itemsWithSpan = (deliveryOrder.items || []).filter(i => Number(i.delivered_qty_buyer || i.delivered_qty) > 0).map((item, index, arr) => {
        const poNumber = item.purchase_order_item?.purchase_order?.po_number || '-';
        let rowSpan = 1;
        let showPO = true;

        if (poNumber === currentPO) {
            showPO = false;
            rowSpan = 0;
        } else {
            currentPO = poNumber;
            let count = 1;
            for (let i = index + 1; i < arr.length; i++) {
                if ((arr[i].purchase_order_item?.purchase_order?.po_number || '-') === poNumber) {
                    count++;
                } else {
                    break;
                }
            }
            rowSpan = count;
        }

        return { ...item, showPO, poRowSpan: rowSpan, poNumber };
    });
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount);
    };

    const contentRef = useRef(null);
    const handlePrint = useReactToPrint({
        contentRef: contentRef,
        documentTitle: sanitizeFilename(`Invoice_${deliveryOrder.invoice_number}`),
    });



    return (
        <div>
            {/* Action Bar */}
            <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                    <label htmlFor="exchangeRate" className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                        Kurs (1 USD = IDR):
                    </label>
                    <input 
                        type="text" 
                        id="exchangeRate"
                        value={exchangeRateInput}
                        onChange={(e) => {
                            setExchangeRateInput(e.target.value);
                            const parsed = parseLocalNumber(e.target.value);
                            setExchangeRate(parsed ? Number(parsed) : '');
                        }}
                        onBlur={onSaveDetails}
                        placeholder="Misal: 17.985,35"
                        className="w-full sm:w-32 border-slate-300 rounded-lg shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                    {auth && ['finance', 'super_admin', 'atasan'].includes(auth.user?.role) && (
                        <button
                            type="button"
                            onClick={() => {
                                router.post(route('finance.invoices.toggle-invoice-approval', deliveryOrder.id), {}, {
                                    preserveScroll: true
                                });
                            }}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ring-1 ring-inset transition-all cursor-pointer ${
                                deliveryOrder.invoice_approved_by_finance
                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 hover:bg-emerald-100'
                                    : 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700'
                            }`}
                        >
                            {deliveryOrder.invoice_approved_by_finance ? '✓ Invoice Approved' : 'Approve Invoice'}
                        </button>
                    )}

                    <button
                        onClick={handlePrint}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-700 hover:shadow-lg focus:outline-none"
                    >
                        <IconPrinter className="h-4 w-4" />
                        Cetak / Simpan PDF
                    </button>
                </div>
            </div>
            <div className="mx-auto max-w-3xl overflow-x-auto rounded-2xl border border-slate-200 shadow-lg print:overflow-visible print:border-0 print:shadow-none print:p-0 print:m-0">
                <div ref={contentRef} className="bg-white w-full min-w-[768px] print-invoice-container">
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
                        <h1 className="text-center text-xl font-extrabold tracking-widest text-black">INVOICE</h1>
                    </div>

                    {/* Doc Info */}
                    <div className="border-b border-black px-8 py-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-black font-medium text-xs">Invoice No.</p>
                                <p className="font-bold text-black">{deliveryOrder.invoice_number || '-'}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Ref. Surat Jalan</p>
                                <p className="font-bold text-black">{deliveryOrder.do_number || '-'}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Date</p>
                                <p className="font-bold text-black">{new Date(deliveryOrder.delivery_date).toLocaleDateString('en-GB')}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Currency</p>
                                <p className="font-bold text-black">IDR</p>
                            </div>
                        </div>
                    </div>

                    {/* Buyer Info */}
                    <div className="border-b border-black px-8 py-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-black mb-2">Bill To</p>
                        <p className="text-sm font-bold text-black">{buyer.company || buyer.name || '-'}</p>
                        {buyer.address && <p className="text-xs text-black mt-1">{buyer.address}</p>}
                        {buyer.phone && <p className="text-xs text-black">Telp: {buyer.phone}</p>}
                        {buyer.npwp && buyer.npwp !== '-' && <p className="text-xs text-black">NPWP: {buyer.npwp}</p>}
                    </div>

                    {/* Items Table */}
                    <div className="px-8 py-4">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b-2 border-black align-middle text-center">
                                    <th className="px-2 py-2 w-[5%] font-bold uppercase tracking-wider text-black">No</th>
                                    <th className="px-2 py-2 w-[20%] font-bold uppercase tracking-wider text-black">PO No.</th>
                                    <th className="px-2 py-2 w-[25%] font-bold uppercase tracking-wider text-black text-left">Description</th>
                                    <th className="px-2 py-2 w-[15%] font-bold uppercase tracking-wider text-black">Size</th>
                                    <th className="px-2 py-2 w-[10%] font-bold uppercase tracking-wider text-black">Qty</th>
                                    <th className="px-2 py-2 w-[12%] text-right font-bold uppercase tracking-wider text-black">Unit Price</th>
                                    <th className="px-2 py-2 w-[13%] text-right font-bold uppercase tracking-wider text-black">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black">
                                {itemsWithSpan.map((item, i) => {
                                    const poItem = item.purchase_order_item || {};
                                    const qty = Number(item.delivered_qty_buyer) > 0 ? Number(item.delivered_qty_buyer) : Number(item.delivered_qty);
                                    const unit = item.delivered_qty_buyer > 0 ? poItem.unit : 'Kg';
                                    const rawPrice = Number(poItem.price_per_unit || 0) * (exchangeRate || 0);
                                    const price = Math.round(rawPrice * 100) / 100;
                                    const amount = qty * price;
                                    const isNewPO = item.showPO;
                                    const borderTopClass = isNewPO ? 'border-t-2 border-black' : '';

                                    return (
                                        <tr key={i}>
                                            <td className={`py-2 px-2 text-black align-middle text-center ${borderTopClass}`}>{i + 1}</td>
                                            {item.showPO && (
                                                <td rowSpan={item.poRowSpan} className={`py-2 px-2 text-black font-semibold align-middle text-center whitespace-nowrap border-l border-r border-black ${borderTopClass}`}>
                                                    {item.poNumber}
                                                </td>
                                            )}
                                            <td className={`py-2 px-2 align-middle text-left ${borderTopClass}`}>
                                                <p className="font-semibold text-black">{poItem.product?.name || '-'}</p>
                                                {poItem.tip_end && poItem.tip_end !== 'Tanpa Tip End' && (
                                                    <p className="mt-0.5 text-[10px] font-bold text-black">
                                                        (Tip End: {poItem.tip_end})
                                                    </p>
                                                )}
                                                <p className="text-xs text-black mt-0.5">{poItem.description} {poItem.style && `· ${poItem.style}`} {poItem.color && `· ${poItem.color}`}</p>
                                            </td>
                                            <td className={`py-2 px-2 text-black text-center align-middle ${borderTopClass}`}>
                                                {poItem.size || (poItem.sizes && poItem.sizes.length > 0 ? poItem.sizes.map(sz => sz.size).join(', ') : '-')}
                                            </td>
                                            <td className={`py-2 px-2 text-center tabular-nums text-black align-middle ${borderTopClass}`}>
                                                {Number(qty).toLocaleString('id-ID')} {unit}
                                            </td>
                                            <td className={`py-2 px-2 text-right tabular-nums text-black align-middle ${borderTopClass}`}>{formatCurrency(price)}</td>
                                            <td className={`py-2 px-2 text-right tabular-nums font-bold text-black align-middle ${borderTopClass}`}>{formatCurrency(amount)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {/* Totals */}
                        {(() => {
                            const subtotal = deliveryOrder.items?.reduce((sum, item) => {
                                const poItem = item.purchase_order_item || {};
                                const qty = Number(item.delivered_qty_buyer) > 0 ? Number(item.delivered_qty_buyer) : Number(item.delivered_qty);
                                const rawPriceInIdr = Number(poItem.price_per_unit || 0) * (exchangeRate || 0);
                                const priceInIdr = Math.round(rawPriceInIdr * 100) / 100;
                                return sum + (qty * priceInIdr);
                            }, 0) || 0;
                            const isPpn = order.is_ppn;
                            const ppn = isPpn ? subtotal * 0.11 : 0;
                            const grandTotal = subtotal + ppn;

                            return (
                                <div className="mt-2 border-t-2 border-black pt-2 space-y-1">
                                    {isPpn && (
                                        <>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-black font-semibold">Subtotal</span>
                                                <span className="font-bold tabular-nums text-black">{formatCurrency(subtotal)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-black font-semibold">VAT (11%)</span>
                                                <span className="font-bold tabular-nums text-black">{formatCurrency(ppn)}</span>
                                            </div>
                                        </>
                                    )}
                                    <div className={`flex justify-between ${isPpn ? 'border-t-2 border-black pt-3' : ''}`}>
                                        <span className="text-base font-extrabold text-black">{isPpn ? 'GRAND TOTAL' : 'TOTAL'}</span>
                                        <span className="text-xl font-extrabold tabular-nums text-red-600">{formatCurrency(grandTotal)}</span>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Payment Info */}
                    <div className="border-t border-black bg-white px-8 py-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-black mb-3">Payment Information</p>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-black font-medium">Payment Terms</span>
                                <span className="font-semibold text-black">{order.payment_terms === '30 hari dari tanggal invoice' ? '30 days from invoice date' : (order.payment_terms || '30 days from invoice date')}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-black font-medium">Account Name</span>
                                <span className="font-semibold text-black">PT. PERFECT GARMENT ACCESSORIES</span>
                            </div>
                            <div className="flex justify-between items-start">
                                <span className="text-black font-medium mt-0.5">Bank</span>
                                <div className="text-right">
                                    <p className="font-semibold text-black">BANK MANDIRI</p>
                                    <p className="font-semibold text-black">A/C (USD) : 182 0006 404040</p>
                                    <p className="font-semibold text-black">A/C (IDR) : 182 0008 202020</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Signatures */}
                    <div className="border-t border-black px-8 py-4 print:break-inside-avoid">
                        <div className="grid grid-cols-2 gap-8 text-center text-sm">
                            <div>
                                <p className="font-semibold text-black">Sincerely,</p>
                                <div className="mt-10 border-t border-black pt-2">
                                    <p className="font-bold text-black">{deliveryOrder.created_by}</p>
                                    <p className="text-xs text-black">Admin Gudang</p>
                                </div>
                            </div>
                            <div className="relative">
                                <p className="font-semibold text-black">Approved by,</p>
                                <div className="h-10 flex items-center justify-center relative my-1">
                                    {!deliveryOrder.invoice_approved_by_finance && (
                                        <span className="text-xs text-slate-300 italic select-none print:hidden">[ Belum Di-ACC ]</span>
                                    )}
                                </div>
                                <div className="border-t border-black pt-2">
                                    <p className="font-bold text-black">{approverName || '...................'}</p>
                                    <p className="text-xs text-black">Finance</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Print Styles */}
            <style dangerouslySetInnerHTML={{__html: `
                @media print {
                    @page { margin: 10mm 8mm; size: portrait; }
                    body { background-color: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    .pdf-hide { display: none !important; }
                    #nav-menu { display: none !important; }
                    /* Shrink spacing and text to fit single A4 portrait page if possible */
                    .print-invoice-container {
                        font-size: 11px !important;
                        padding: 0 !important;
                    }
                    .print-invoice-container table { font-size: 11px !important; }
                    .print-invoice-container th, .print-invoice-container td { padding-top: 3px !important; padding-bottom: 3px !important; }
                    .print-invoice-container tr { page-break-inside: avoid; break-inside: avoid; }
                }
            `}} />
        </div>
    );
}
