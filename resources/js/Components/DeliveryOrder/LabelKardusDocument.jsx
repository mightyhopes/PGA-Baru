import React, { useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

function IconPrinter({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0v-2.94a2.25 2.25 0 0 1 2.25-2.25h6a2.25 2.25 0 0 1 2.25 2.25v2.94ZM15 12h-.008v.008H15V12Zm-3 0h-.008v.008H12V12Zm-3 0h-.008v.008H9V12Z" /></svg>);
}

const sanitizeFilename = (name) => name.replace(/[\/\\:*?"<>|]/g, '-').replace(/\s+/g, '_');

const SingleLabel = ({ deliveryOrder, buyer, item, index, totalItems, isPrintView = false }) => {
    const poNumber = item.purchase_order_item?.purchase_order?.po_number || '-';
 
    return (
        <div className={`bg-white mx-auto relative flex flex-col justify-between print-label-container ${isPrintView ? 'w-full' : 'w-full aspect-[1.414]'}`} style={isPrintView ? { padding: '0' } : { padding: '5%' }}>
            <div className="text-black h-full flex flex-col justify-between">
                <div className="flex justify-between items-start mb-2 text-black">
                    <div>
                        <h1 className="text-2xl font-bold text-black">PT. Perfect Garment Accessories</h1>
                        <h2 className="text-xl font-bold mt-1 underline uppercase tracking-wider text-black">LABEL</h2>
                        <p className="text-base italic mb-2 text-black subtitle-do">Delivery Order</p>
                    </div>
                    <div className="text-base text-right mt-0 text-black date-block">
                        <p className="text-black">Sumedang, {new Date(deliveryOrder.delivery_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                </div>
 
                {/* Header Info */}
                <div className="flex justify-between items-start mb-4 text-black">
                    {/* Left Side */}
                    <table className="text-base w-[60%] text-black info-table">
                        <tbody>
                            <tr>
                                <td className="pr-2 py-1 whitespace-nowrap w-[140px] text-black">Nomor Surat Jalan</td>
                                <td className="px-2 py-1 w-[10px] text-black">:</td>
                                <td className="font-bold py-1 text-lg tracking-wide text-black">{deliveryOrder.do_number}</td>
                            </tr>
                        </tbody>
                    </table>
 
                    {/* Right Side */}
                    <div className="w-[35%] text-left">
                        <table className="text-base text-black info-table">
                            <tbody>
                                <tr>
                                    <td className="pr-2 align-top py-1 text-black">Kepada</td>
                                    <td className="px-2 align-top py-1 text-black">:</td>
                                    <td className="font-bold py-1 max-w-[250px] leading-snug text-black">
                                        {buyer?.company || buyer?.name || '-'}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
 
                <table className="w-full border-collapse border border-black text-base mt-2 mb-2 text-black items-table">
                    <thead>
                        <tr className="bg-white">
                            <th className="border border-black px-1 py-1 font-bold w-[18%] text-black text-center align-middle">BANYAKNYA</th>
                            <th className="border border-black px-1 py-1 font-bold w-[10%] text-black text-center align-middle">
                                {((item.purchase_order_item?.product?.name || '').toLowerCase().includes('elastic') || (item.purchase_order_item?.style || '').toLowerCase().includes('elastic')) ? 'JML BOX' : 'JML KARUNG'}
                            </th>
                            <th className="border border-black px-1 py-1 font-bold w-[16%] text-black text-center align-middle">NO. PO</th>
                            <th className="border border-black px-1 py-1 font-bold w-[21%] text-black text-center align-middle">STYLE</th>
                            <th className="border border-black px-1 py-1 font-bold w-[35%] text-black text-center align-middle">NAMA BARANG</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="border-x border-black p-0">
                                <div className="w-full min-h-[48px] flex flex-col justify-center px-4 py-1 text-black">
                                    <div className="font-semibold text-right text-black">
                                        {item.purchase_order_item?.unit || 'Pcs'}
                                    </div>
                                    <div className="mt-1.5 pt-1.5 border-t border-dotted border-black font-semibold text-right text-black">
                                        Kg
                                    </div>
                                </div>
                            </td>
                            <td className="border-x border-black p-0">
                                <div className="w-full min-h-[48px] flex items-center justify-center text-center px-1 py-1 font-medium text-black">
                                    {`..... / ${(item.package_qty !== null && item.package_qty !== undefined) ? item.package_qty : '-'} ${((item.purchase_order_item?.product?.name || '').toLowerCase().includes('elastic') || (item.purchase_order_item?.style || '').toLowerCase().includes('elastic')) ? 'Box' : 'Karung'}`}
                                </div>
                            </td>
                            <td className="border-x border-black p-0">
                                <div className="w-full min-h-[48px] flex items-center justify-center text-center px-1 py-1 text-sm font-mono font-bold leading-tight text-black">
                                    {poNumber}
                                </div>
                            </td>
                            <td className="border-x border-black p-0">
                                <div className="w-full min-h-[48px] flex items-center justify-center text-center px-2 py-1 font-medium text-black">
                                    {item.purchase_order_item?.style || '-'}
                                </div>
                            </td>
                            <td className="border-x border-black p-0">
                                <div className="w-full min-h-[48px] flex items-center justify-center text-center px-2 py-1 font-medium text-black">
                                    {item.purchase_order_item?.product?.name || '-'}
                                    {item.purchase_order_item?.color && ` - ${item.purchase_order_item.color}`}
                                </div>
                            </td>
                        </tr>
                        {/* Empty rows to fill space (only on screen preview to look nice) */}
                        {!isPrintView && (
                            <>
                                <tr key="empty-1">
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                </tr>
                                <tr key="empty-2">
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                    <td className="border-x border-black px-2 py-1 h-5"></td>
                                </tr>
                            </>
                        )}
 
                        <tr className="border-t border-black text-black">
                            <td colSpan="5" className="p-0 border-x-0 border-black align-middle text-base text-black">
                                <div className="w-full min-h-[32px] flex items-center justify-start gap-1 px-3 py-1.5">
                                    <span className="font-bold w-[90px]">Keterangan</span>
                                    <span>: {deliveryOrder.note || '-'}</span>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
 
                {/* Footer Signatures */}
                <div className="flex justify-between items-start mt-2 text-base text-black" style={{ pageBreakInside: 'avoid' }}>
                    <div className="w-1/3 text-[10px] leading-tight space-y-0.5 text-black">
                        {/* Kosong */}
                    </div>
                    <div className="w-2/3 flex justify-around text-center mt-0 text-black signature-section">
                        <div className="flex flex-col text-black px-1">
                            <p className="text-black mb-10">Admin Gudang,</p>
                            <p className="text-black font-semibold">( {deliveryOrder.created_by || '_________________'} )</p>
                        </div>
                    </div>
                </div>
 
                <div className="flex justify-between items-end mt-4 text-sm text-black print-footer-note">
                    <div className="w-full text-center text-black font-medium italic mt-4">
                        * Label ini dicetak sebagai identitas barang pengiriman. ({index + 1} of {totalItems})
                    </div>
                </div>
 
            </div>
        </div>
    );
};

export default function LabelKardusDocument({ deliveryOrder, buyer }) {
    const [currentPage, setCurrentPage] = useState(0);
    const contentRef = useRef(null);
 
    // Chunk the items array into pairs of 2 for 2 labels per A4 page
    const chunkedItems = [];
    for (let i = 0; i < (deliveryOrder.items || []).length; i += 2) {
        chunkedItems.push(deliveryOrder.items.slice(i, i + 2));
    }
 
    const handlePrint = useReactToPrint({
        contentRef: contentRef,
        documentTitle: sanitizeFilename(`Label_${deliveryOrder.do_number}`),
    });



    const activePage = Math.min(currentPage, Math.max(0, chunkedItems.length - 1));

    return (
        <div className="w-full">
            <div className="mb-4 flex flex-col sm:flex-row justify-between items-center gap-4 w-full">
                <div className="flex flex-wrap items-center gap-2">
                    {chunkedItems.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentPage(idx)}
                            className={`px-3 py-1.5 rounded-full flex items-center justify-center text-sm font-bold transition-all ${activePage === idx
                                    ? 'bg-indigo-600 text-white shadow-md'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                }`}
                        >
                            Halaman {idx + 1}
                        </button>
                    ))}
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={handlePrint}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                    >
                        <IconPrinter className="h-4 w-4" />
                        Cetak / Simpan PDF
                    </button>
                </div>
            </div>

            {/* Screen View (Shows 2 labels per page stacked) */}
            <div className="mx-auto max-w-4xl space-y-6">
                {(chunkedItems[activePage] || []).map((item, idx) => {
                    const itemIndex = activePage * 2 + idx;
                    return (
                        <div key={itemIndex} className="overflow-hidden rounded-2xl border border-slate-200 shadow-lg bg-white p-6">
                            <SingleLabel 
                                deliveryOrder={deliveryOrder} 
                                buyer={buyer} 
                                item={item} 
                                index={itemIndex} 
                                totalItems={deliveryOrder.items.length} 
                                isPrintView={false} 
                            />
                        </div>
                    );
                })}
            </div>

            {/* Print View (Off-screen but printable) */}
            <div className="absolute top-0 left-[-9999px] overflow-visible print-container-wrapper">
                <div ref={contentRef} className="space-y-0 w-[210mm]">
                    {chunkedItems.map((chunk, pageIndex) => {
                        const topItem = chunk[0];
                        const bottomItem = chunk[1]; // may be undefined for odd page numbers
 
                        return (
                            <div key={pageIndex} className="mx-auto w-[210mm] h-[295mm] bg-white print-sj-portrait" style={{ padding: '4mm 15mm', boxSizing: 'border-box', pageBreakInside: 'avoid', pageBreakAfter: pageIndex === chunkedItems.length - 1 ? 'auto' : 'always' }}>
                                {/* Top half: Sized to 137mm to allow a gap between stacked labels */}
                                <div className="print-top-half" style={{ height: '137mm', overflow: 'hidden' }}>
                                    <div className="print-copy-wrapper">
                                        <SingleLabel deliveryOrder={deliveryOrder} buyer={buyer} item={topItem} index={pageIndex * 2} totalItems={deliveryOrder.items.length} isPrintView={true} />
                                    </div>
                                </div>
 
                                {/* Spacing gap between labels */}
                                <div style={{ height: '9mm' }}></div>
 
                                {/* Bottom half: Fits second copy if it exists, otherwise renders an invisible spacer wrapper */}
                                {bottomItem ? (
                                    <div className="print-top-half" style={{ height: '137mm', overflow: 'hidden' }}>
                                        <div className="print-copy-wrapper">
                                            <SingleLabel deliveryOrder={deliveryOrder} buyer={buyer} item={bottomItem} index={pageIndex * 2 + 1} totalItems={deliveryOrder.items.length} isPrintView={true} />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="invisible print:hidden" style={{ height: '137mm' }}></div>
                                )}
                            </div>
                        );
                    })}
                    <style dangerouslySetInnerHTML={{
                        __html: `
                        @media print {
                            @page { margin: 0; size: portrait; }
                            body { background-color: white; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                            .pdf-hide { display: none !important; }
                            #nav-menu { display: none !important; }
                            
                            .print-sj-portrait {
                                 width: 210mm !important;
                                 height: auto !important;
                                 min-height: auto !important;
                                 padding: 4mm 15mm !important;
                                 box-sizing: border-box !important;
                                 background-color: white !important;
                                 page-break-after: always !important;
                             }
                             .print-top-half {
                                 height: auto !important;
                                 min-height: auto !important;
                                 overflow: hidden !important;
                            }
                            .print-copy-wrapper {
                                height: auto !important;
                            }
                            /* Headers (Enlarged) */
                            .print-copy-wrapper h1 { font-size: 18px !important; margin: 0 !important; font-weight: bold !important; }
                            .print-copy-wrapper h2 { font-size: 15px !important; margin-top: 2px !important; font-weight: bold !important; }
                            .print-copy-wrapper p.subtitle-do { font-size: 12px !important; margin: 0 !important; }
                            .print-copy-wrapper .date-block p { font-size: 13px !important; margin: 0 !important; }
 
                            /* Info Tables (Enlarged) */
                            .print-copy-wrapper table.info-table { font-size: 13px !important; }
                            .print-copy-wrapper table.info-table td { padding: 3px 4px !important; font-size: 13px !important; }
                            .print-copy-wrapper table.info-table td.font-bold { font-size: 15px !important; }
 
                            /* Items Table (Enlarged but fits A5) */
                            .print-copy-wrapper table.items-table { font-size: 11px !important; }
                            .print-copy-wrapper table.items-table th, 
                            .print-copy-wrapper table.items-table td { 
                                padding: 6px 4px !important; 
                                vertical-align: middle !important; 
                            }
                            .print-copy-wrapper table.items-table th.text-center,
                            .print-copy-wrapper table.items-table td.text-center {
                                text-align: center !important;
                            }
                            
                            /* Keterangan Table (Slightly larger) */
                            .print-copy-wrapper table.keterangan-table { font-size: 12px !important; }
                            .print-copy-wrapper table.keterangan-table td { font-size: 12px !important; }
 
                            /* Footer note (Legible size) */
                            .print-copy-wrapper .print-footer-note div { font-size: 10px !important; margin: 0 !important; line-height: 1.25 !important; }
                            
                            /* Signatures Section (Enlarged text and larger signature spacing) */
                            .print-copy-wrapper .signature-section > div {
                                 height: auto !important;
                                 display: flex !important;
                                 flex-direction: column !important;
                             }
                             .print-copy-wrapper .signature-section p {
                                 font-size: 12px !important;
                                 margin: 0 !important;
                             }
                             .print-copy-wrapper .signature-section p.mb-10 {
                                 margin-bottom: 6mm !important;
                             }
                         }
                    `}} />
                </div>
            </div>
        </div>
    );
}
