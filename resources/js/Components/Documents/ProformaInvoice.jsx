import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { router } from '@inertiajs/react';

function IconPrinter({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0v-2.94a2.25 2.25 0 0 1 2.25-2.25h6a2.25 2.25 0 0 1 2.25 2.25v2.94ZM15 12h-.008v.008H15V12Zm-3 0h-.008v.008H12V12Zm-3 0h-.008v.008H9V12Z" /></svg>);
}

const sanitizeFilename = (name) => name.replace(/[\/\\:*?"<>|]/g, '-').replace(/\s+/g, '_');

export default function ProformaInvoice({ document: doc, order, auth }) {
    const content = doc.content || {};
    const [termOfPayment, setTermOfPayment] = useState(content.payment_terms || '30 days from invoice date');

    const handleSaveTop = () => {
        router.put(route('po.documents.update-content', doc.id), {
            content: {
                payment_terms: termOfPayment
            }
        }, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const formatCurrency = (amount) => {
        if (content.currency === 'USD') {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount);
        }
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 4 }).format(amount);
    };

    const contentRef = useRef(null);
    const handlePrint = useReactToPrint({
        contentRef: contentRef,
        documentTitle: sanitizeFilename(`Proforma_Invoice_${doc.document_number}`),
    });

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
                        placeholder="Misal: 30 days from invoice date"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                    {auth && ['finance', 'super_admin', 'atasan'].includes(auth.user?.role) && (
                        <button
                            type="button"
                            onClick={() => {
                                router.post(route('finance.proforma-invoices.toggle-approval', order.id), {}, {
                                    preserveScroll: true
                                });
                            }}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold ring-1 ring-inset transition-all cursor-pointer ${
                                order.pi_approved_by_finance
                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 hover:bg-emerald-100'
                                    : 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700'
                            }`}
                        >
                            {order.pi_approved_by_finance ? '✓ PI Approved' : 'Approve PI'}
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
            <div className="mx-auto max-w-3xl overflow-x-auto rounded-2xl border border-black shadow-lg print:overflow-visible print:border-0 print:shadow-none print:p-0 print:m-0">
                <div ref={contentRef} className="bg-white w-full min-w-[768px] print-document-container">
                    <div className="relative flex items-center border-b-4 border-double border-black bg-white pb-4 px-8 pt-6">
                        <div className="flex-shrink-0 mr-4">
                            <img src="/Logo PGA.png" alt="Logo PGA" style={{ width: '128px', height: '128px' }} />
                        </div>
                        <div className="text-center flex-grow">
                            <h2 className="text-xl sm:text-2xl font-bold text-black tracking-wider">PT. PERFECT GARMENT ACCESSORIES</h2>
                            <p className="text-xs sm:text-sm text-black mt-1.5 font-semibold">Jl. Raya Bandung Cirebon No. 8 Dsn. Cikalong, Desa Tomo,</p>
                            <p className="text-xs sm:text-sm text-black font-semibold">Kec. Tomo, Kabupaten Sumedang 45382. Telp: 0233-3602024</p>
                        </div>
                        {doc.status === 'locked' && (
                            <div className="pdf-hide print:hidden absolute right-0 bottom-4">
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">✓ DISETUJUI</span>
                            </div>
                        )}
                    </div>

                    <div className="bg-white px-8 py-3">
                        <h1 className="text-center text-xl font-extrabold tracking-widest text-black">PROFORMA INVOICE</h1>
                    </div>

                    <div className="border-b border-black px-8 py-4">
                        <div className="grid grid-cols-2 gap-4 text-sm text-black">
                            <div>
                                <p className="text-black font-medium text-xs">PI No.</p>
                                <p className="font-bold text-black">{doc.document_number}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Ref. PO</p>
                                <p className="font-bold text-black">{content.po_number}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Date</p>
                                <p className="font-bold text-black">{content.order_date}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Currency</p>
                                <p className="font-bold text-black">{content.currency}</p>
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-black px-8 py-4 text-black">
                        <p className="text-xs font-bold uppercase tracking-wider text-black mb-2">Bill To</p>
                        <p className="text-sm font-bold text-black">{content.buyer?.company || content.buyer?.name || '-'}</p>
                        {content.buyer?.address && <p className="text-xs text-black mt-1">{content.buyer.address}</p>}
                        {content.buyer?.phone && <p className="text-xs text-black">Telp: {content.buyer.phone}</p>}
                        {content.buyer?.npwp && content.buyer.npwp !== '-' && <p className="text-xs text-black">NPWP: {content.buyer.npwp}</p>}
                    </div>

                    <div className="px-8 py-4 text-black">
                        <table className="w-full text-sm text-black">
                            <thead>
                                <tr className="border-b-2 border-black">
                                    <th className="py-2 px-2 text-center font-bold text-black w-[5%]">No</th>
                                    <th className="py-2 px-2 text-left font-bold text-black w-[30%]">Description</th>
                                    <th className="py-2 px-2 text-center font-bold text-black w-[15%]">Size</th>
                                    <th className="py-2 px-2 text-center font-bold text-black w-[15%]">Qty</th>
                                    <th className="py-2 px-2 text-center font-bold text-black w-[15%]">Unit Price</th>
                                    <th className="py-2 px-2 text-right font-bold text-black w-[20%]">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black">
                                {content.items?.map((item, i) => (
                                    <tr key={i}>
                                        <td className="py-2 px-2 text-center align-top text-black">{i + 1}</td>
                                        <td className="py-2 px-2 align-top text-left">
                                            <p className="font-semibold text-black">{item.product}</p>
                                            {item.tip_end && item.tip_end !== 'Tanpa Tip End' && item.tip_end !== 'Tanpa Tipend' && (
                                                <p className="mt-0.5 text-[10px] font-bold text-black">
                                                    (Tip End: {item.tip_end})
                                                </p>
                                            )}
                                            <p className="text-xs text-black mt-0.5">{item.description} {item.style && `· ${item.style}`} {item.color && `· ${item.color}`}</p>
                                        </td>
                                        <td className="py-2 px-2 text-center align-top text-black">
                                            {item.size && (
                                                <p className="font-bold text-black mb-1">{item.size}</p>
                                            )}
                                            {item.sizes && item.sizes.length > 0 ? (
                                                <div className="space-y-1 text-[11px] whitespace-nowrap text-black">
                                                    {item.sizes.map((sz, idx) => (
                                                        <p key={idx} className="text-black">
                                                            <span className="font-medium text-black">{sz.size}</span> : {Number(sz.qty).toLocaleString('id-ID')} pcs
                                                        </p>
                                                    ))}
                                                </div>
                                            ) : (
                                                !item.size && '-'
                                            )}
                                        </td>
                                        <td className="py-2 px-2 text-center align-top tabular-nums text-black">{Number(item.qty).toLocaleString('id-ID')} {item.unit}</td>
                                        <td className="py-2 px-2 text-center align-top tabular-nums text-black">
                                            {item.price > 0 ? formatCurrency(item.price) : (item.sizes?.some(s => s.price > 0) ? (
                                                <div className="space-y-0.5 text-[11px] whitespace-nowrap">
                                                    {item.sizes.map((sz, idx) => (
                                                        <p key={idx}>{Number(sz.qty).toLocaleString('id-ID')} pcs x {formatCurrency(sz.price || 0)}</p>
                                                    ))}
                                                </div>
                                            ) : formatCurrency(0))}
                                        </td>
                                        <td className="py-2 px-2 text-right align-top tabular-nums font-bold text-black">{formatCurrency(item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="mt-2 border-t-2 border-black pt-2 space-y-1">
                            {content.is_ppn && (
                                <>
                                    <div className="flex justify-between text-sm text-red-600">
                                        <span className="font-semibold text-red-600">Subtotal</span>
                                        <span className="font-bold tabular-nums text-red-600">{formatCurrency(content.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-red-600">
                                        <span className="font-semibold text-red-600">VAT (11%)</span>
                                        <span className="font-bold tabular-nums text-red-600">{formatCurrency(content.ppn)}</span>
                                    </div>
                                </>
                            )}
                            <div className={`flex justify-between ${content.is_ppn ? 'border-t-2 border-black pt-3' : ''} text-red-600`}>
                                <span className="text-base font-extrabold text-red-600">{content.is_ppn ? 'GRAND TOTAL' : 'TOTAL'}</span>
                                <span className="text-xl font-extrabold tabular-nums text-red-600">{formatCurrency(content.grand_total || content.total_amount)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-black bg-white px-8 py-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-black mb-3">Payment Information</p>
                        <div className="space-y-2 text-sm text-black">
                            <div className="flex justify-between">
                                <span className="text-black font-medium">Payment Terms</span>
                                <span className="font-semibold text-black">{termOfPayment}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-black font-medium">Account Name</span>
                                <span className="font-semibold text-black">PT. PERFECT GARMENT ACCESSORIES</span>
                            </div>
                            <div className="flex justify-between items-start">
                                <span className="text-black font-medium mt-0.5">Bank</span>
                                <div className="text-right text-black">
                                    <p className="font-semibold text-black">BANK MANDIRI</p>
                                    <p className="font-semibold text-black">A/C (USD) : 182 0006 404040</p>
                                    <p className="font-semibold text-black">A/C (IDR) : 182 0008 202020</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-black px-8 py-4 print:break-inside-avoid">
                        <div className="grid grid-cols-3 gap-4 text-center text-sm text-black">
                            <div>
                                <p className="font-semibold text-black">Sincerely,</p>
                                <div className="mt-10 border-t border-black pt-2">
                                    <p className="font-bold text-black">{content.created_by}</p>
                                    <p className="text-xs text-black">PO Admin</p>
                                </div>
                            </div>
                            <div className="relative">
                                <p className="font-semibold text-black">Verified by,</p>
                                {!order.pi_approved_by_finance && (
                                    <div className="absolute top-9 left-1/2 -translate-x-1/2 text-xs text-slate-300 italic select-none print:hidden whitespace-nowrap">
                                        [ Belum Di-ACC ]
                                    </div>
                                )}
                                <div className="mt-10 border-t border-black pt-2">
                                    <p className="font-bold text-black">{order.pi_approved_by_finance ? 'Finance Dept.' : '...................'}</p>
                                    <p className="text-xs text-black">Finance</p>
                                </div>
                            </div>
                            <div>
                                <p className="font-semibold text-black">Approved by,</p>
                                <div className="mt-10 border-t border-black pt-2">
                                    <p className="font-bold text-black">{order.approver?.name || '...................'}</p>
                                    <p className="text-xs text-black">Manager / Director</p>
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
                    .print-document-container {
                        font-size: 11px !important;
                        padding: 0 !important;
                    }
                    .print-document-container table { font-size: 11px !important; }
                    .print-document-container th, .print-document-container td { padding-top: 3px !important; padding-bottom: 3px !important; }
                    .print-document-container tr { page-break-inside: avoid; break-inside: avoid; }
                }
            `}} />
        </div>
    );
}
