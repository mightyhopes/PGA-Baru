import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

function IconPrinter({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0v-2.94a2.25 2.25 0 0 1 2.25-2.25h6a2.25 2.25 0 0 1 2.25 2.25v2.94ZM15 12h-.008v.008H15V12Zm-3 0h-.008v.008H12V12Zm-3 0h-.008v.008H9V12Z" /></svg>);
}

const sanitizeFilename = (name) => name.replace(/[\/\\:*?"<>|]/g, '-').replace(/\s+/g, '_');

function SuratJalanContent({ deliveryOrder, buyer, itemsWithSpan, isPrint = false }) {
    const hasElastic = itemsWithSpan.some(item => {
        const name = (item.purchase_order_item?.product?.name || '').toLowerCase();
        const style = (item.purchase_order_item?.style || '').toLowerCase();
        return name.includes('elastic') || style.includes('elastic');
    });
    const hasNonElastic = itemsWithSpan.some(item => {
        const name = (item.purchase_order_item?.product?.name || '').toLowerCase();
        const style = (item.purchase_order_item?.style || '').toLowerCase();
        return !name.includes('elastic') && !style.includes('elastic');
    });
    let totalUnit = "Box/Krg";
    if (hasElastic && !hasNonElastic) totalUnit = "Box";
    if (!hasElastic && hasNonElastic) totalUnit = "Krg";

    return (
        <div className="bg-white w-full mx-auto relative flex flex-col justify-between" style={{ padding: isPrint ? '0' : '2% 3%' }}>
            <div className="flex justify-between items-start mb-1">
                <div>
                    <h1 className="text-base font-bold text-black leading-tight">PT. Perfect Garment Accessories</h1>
                    <h2 className="text-sm font-bold underline uppercase tracking-wider text-black">SURAT JALAN</h2>
                    <p className="text-[10px] italic text-black subtitle-do">Delivery Order</p>
                </div>
                <div className="text-[10px] text-right mt-0 text-black date-block">
                    <p>Sumedang, {new Date(deliveryOrder.delivery_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
            </div>

            {/* Header Info */}
            <div className="flex justify-between items-start mb-2 text-black">
                {/* Left Side */}
                <table className="text-[11px] w-[60%] text-black leading-tight info-table">
                    <tbody>
                        <tr>
                            <td className="pr-2 py-0.5 whitespace-nowrap w-[120px] text-black">Nomor</td>
                            <td className="px-2 py-0.5 w-[10px] text-black">:</td>
                            <td className="font-bold py-0.5 text-xs tracking-wide text-black">{deliveryOrder.do_number}</td>
                        </tr>
                        <tr>
                            <td className="pr-2 py-0.5 whitespace-nowrap text-black">Nomor Kendaraan</td>
                            <td className="px-2 py-0.5 text-black">:</td>
                            <td className="py-0.5">
                                <div className="inline-block min-w-[150px] px-2 text-left font-bold text-black">
                                    {deliveryOrder.license_plate || '-'}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td className="pr-2 py-0.5 whitespace-nowrap text-black">Pengemudi</td>
                            <td className="px-2 py-0.5 text-black">:</td>
                            <td className="py-0.5">
                                <div className="inline-block min-w-[150px] px-2 text-left font-bold uppercase text-black">
                                    {deliveryOrder.driver_name || '-'}
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>

                {/* Right Side */}
                <div className="w-[38%] text-left">
                    <table className="text-[11px] text-black leading-tight info-table">
                        <tbody>
                            <tr>
                                <td className="pr-2 align-top py-0.5 text-black">Kepada</td>
                                <td className="px-2 align-top py-0.5 text-black">:</td>
                                <td className="font-bold py-0.5 max-w-[250px] leading-snug text-black">
                                    {buyer?.company || buyer?.name || '-'}
                                </td>
                            </tr>
                            <tr>
                                <td className="pr-2 align-top py-0.5 text-black">Alamat</td>
                                <td className="px-2 align-top py-0.5 text-black">:</td>
                                <td className="py-0.5 max-w-[250px] whitespace-pre-wrap leading-snug text-black">{buyer?.address || '-'}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <table className="w-full border-collapse border border-black text-[11px] mt-1 mb-1 text-black items-table">
                <thead>
                    <tr className="bg-white border-b border-black">
                        <th className="border-r border-black px-1.5 py-1.5 font-bold w-[18%] text-black text-center align-middle">BANYAKNYA</th>
                        <th className="border-r border-black px-1.5 py-1.5 font-bold w-[10%] text-black text-center align-middle">JML BOX/KRG</th>
                        <th className="border-r border-black px-1.5 py-1.5 font-bold w-[16%] text-black text-center align-middle">NO. PO</th>
                        <th className="border-r border-black px-1.5 py-1.5 font-bold w-[21%] text-black text-center align-middle">STYLE</th>
                        <th className="px-1.5 py-1.5 font-bold w-[35%] text-black text-center align-middle">NAMA BARANG</th>
                    </tr>
                </thead>
                <tbody>
                    {itemsWithSpan.map((item, idx) => {
                        const borderTopClass = item.showPO ? 'border-t border-black' : '';
                        return (
                            <tr key={item.id}>
                                <td className={`border-r border-black px-1.5 py-2 text-center align-middle text-black ${borderTopClass}`}>
                                    {item.delivered_qty_buyer > 0 ? (
                                        <>
                                            <div className="font-semibold text-black">
                                                {Number(item.delivered_qty_buyer).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} {item.purchase_order_item?.unit || 'Yds'}
                                            </div>
                                            <div className="mt-1.5 pt-1.5 border-t border-dotted border-black font-semibold text-black">
                                                {Number(item.delivered_qty).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} Kg
                                            </div>
                                        </>
                                    ) : (
                                        <div className="font-semibold text-black">
                                            {Number(item.delivered_qty).toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} Kg
                                        </div>
                                    )}
                                </td>
                                <td className={`border-r border-black px-1.5 py-2 text-center align-middle font-medium text-black ${borderTopClass}`}>
                                    {item.package_qty !== null && item.package_qty !== undefined ? item.package_qty : '-'}
                                </td>
                                {item.showPO && (
                                    <td rowSpan={item.poRowSpan} className={`border-r border-black px-1.5 py-2 text-center align-middle text-[10px] font-mono font-bold leading-tight text-black ${borderTopClass}`}>
                                        {item.poNumber}
                                    </td>
                                )}
                                <td className={`border-r border-black px-1.5 py-2 text-center align-middle font-medium text-black ${borderTopClass}`}>
                                    {item.purchase_order_item?.style || '-'}
                                </td>
                                <td className={`px-1.5 py-2 text-center align-middle font-medium text-black ${borderTopClass}`}>
                                    {item.purchase_order_item?.product?.name || '-'}
                                    {item.purchase_order_item?.color && ` - ${item.purchase_order_item.color}`}
                                </td>
                            </tr>
                        );
                    })}
                    {/* Empty rows to fill space */}
                    {Array.from({ length: Math.max(0, 3 - itemsWithSpan.length) }).map((_, idx) => (
                        <tr key={`empty-${idx}`}>
                            <td className="border-r border-black px-1.5 py-2 h-8 text-center align-middle"></td>
                            <td className="border-r border-black px-1.5 py-2 h-8 text-center align-middle"></td>
                            <td className="border-r border-black px-1.5 py-2 h-8 text-center align-middle"></td>
                            <td className="border-r border-black px-1.5 py-2 h-8 text-center align-middle"></td>
                            <td className="px-1.5 py-2 h-8 text-center align-middle"></td>
                        </tr>
                    ))}
                    {/* Total Row */}
                    <tr className="font-bold bg-white border-t border-black text-red-600">
                        <td className="border-r border-black px-1.5 py-2 text-center align-middle font-bold text-red-600">
                            TOTAL
                        </td>
                        <td className="border-r border-black px-1.5 py-2 text-center align-middle font-bold text-red-600">
                            {itemsWithSpan.reduce((sum, item) => sum + Number(item.package_qty || 0), 0)} {totalUnit}
                        </td>
                        <td colSpan="3" className="px-1.5 py-2 text-left align-middle text-red-600">
                            {/* Kosong sesuai request */}
                        </td>
                    </tr>

                    {/* Keterangan */}
                    <tr className="border-t border-black text-black">
                        <td colSpan="5" className="px-3 py-2 border-x-0 border-black align-middle text-[10px] text-black">
                            <span className="font-bold inline-block w-[70px]">Keterangan</span>
                            <span>: {deliveryOrder.note || '-'}</span>
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* Footer Signatures */}
            <div className="flex justify-between items-start mt-1 text-[9px] text-black leading-tight" style={{ pageBreakInside: 'avoid' }}>
                <div className="w-[45%] text-[8px] space-y-0.5 text-black print-footer-note">
                    <p className="text-black">Lbr 1 (putih): pengiriman | Lbr 2 (merah): penerima</p>
                    <p className="text-black">Lbr 3 (kuning): keuangan | Lbr 4 (biru): satpam</p>
                    <p className="text-black">Lbr 5 (hijau): arsip | Lbr 6 (merah): arsip</p>
                    <p className="italic font-medium text-black">Note: claim maksimal 7 hari setelah barang diterima</p>
                </div>
                <div className="w-[55%] flex justify-between text-center text-black signature-section">
                    <div className="flex flex-col text-black px-1">
                        <p className="text-black mb-10">Pemohon,</p>
                        <p className="text-black">( Admin Gudang )</p>
                    </div>
                    <div className="flex flex-col text-black px-1">
                        <p className="text-black mb-10">Menyetujui,</p>
                        <p className="text-black">( _________ )</p>
                    </div>
                    <div className="flex flex-col text-black px-1">
                        <p className="text-black mb-10">Pembawa,</p>
                        <p className="text-black">( {deliveryOrder.driver_name || '________'} )</p>
                    </div>
                    <div className="flex flex-col text-black px-1">
                        <p className="text-black mb-10">Tanda Terima,</p>
                        <p className="text-black">( _________ )</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function SuratJalanDocument({ deliveryOrder, buyer }) {
    // Extract unique PO numbers from items
    const poNumbers = Array.from(new Set(deliveryOrder.items?.map(item => item.purchase_order_item?.purchase_order?.po_number).filter(Boolean)));

    // Pre-calculate rowSpan for PO column
    let currentPO = null;
    const itemsWithSpan = deliveryOrder.items.map((item, index, arr) => {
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

    const contentRef = useRef(null);
    const handlePrint = useReactToPrint({
        contentRef: contentRef,
        documentTitle: sanitizeFilename(`Surat_Jalan_${deliveryOrder.do_number}`),
    });



    return (
        <div className="w-full">
            <div className="mb-4 flex justify-end gap-2">
                <button
                    onClick={handlePrint}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                >
                    <IconPrinter className="h-4 w-4" />
                    Cetak / Simpan PDF
                </button>
            </div>

            {/* Screen view showing exactly 1 copy */}
            <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 shadow-lg bg-white p-8">
                <SuratJalanContent deliveryOrder={deliveryOrder} buyer={buyer} itemsWithSpan={itemsWithSpan} />
            </div>

            {/* Print View: Fits exactly one copy on the top half of a single A4 Portrait page */}
            <div className="absolute top-0 left-[-9999px] overflow-visible print-container-wrapper">
                <div ref={contentRef} className="w-[210mm] h-[295mm] bg-white print-sj-portrait" style={{ padding: '10mm 15mm 0 15mm', boxSizing: 'border-box' }}>
                    {/* Top half: Sized exactly to half of A4 (148.5mm total including 10mm top padding) */}
                    <div className="print-top-half" style={{ minHeight: '138.5mm', height: 'auto' }}>
                        <div className="print-copy-wrapper">
                            <SuratJalanContent deliveryOrder={deliveryOrder} buyer={buyer} itemsWithSpan={itemsWithSpan} isPrint={true} />
                        </div>
                    </div>

                    {/* Bottom half is left empty */}
                    <div className="invisible print:hidden" style={{ height: '138.5mm' }}></div>
                </div>
            </div>

            {/* Print Styles */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { margin: 0; size: portrait; }
                    body { background-color: white; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    .pdf-hide { display: none !important; }
                    #nav-menu { display: none !important; }
                    
                    .print-sj-portrait {
                        width: 210mm !important;
                        min-height: auto !important;
                        height: auto !important;
                        padding: 10mm 15mm 0 15mm !important;
                        box-sizing: border-box !important;
                        background-color: white !important;
                    }
                    .print-top-half {
                        min-height: auto !important;
                        height: auto !important;
                    }
                    .print-copy-wrapper {
                        height: auto !important;
                    }
                    /* Headers (Enlarged) */
                    .print-copy-wrapper h1 { font-size: 15px !important; margin: 0 !important; font-weight: bold !important; }
                    .print-copy-wrapper h2 { font-size: 13px !important; margin-top: 1px !important; font-weight: bold !important; }
                    .print-copy-wrapper p.subtitle-do { font-size: 10px !important; margin: 0 !important; }
                    .print-copy-wrapper .date-block p { font-size: 11px !important; margin: 0 !important; }

                    /* Info Tables (Enlarged) */
                    .print-copy-wrapper table.info-table { font-size: 11px !important; }
                    .print-copy-wrapper table.info-table td { padding: 2px 4px !important; font-size: 11px !important; }
                    .print-copy-wrapper table.info-table td.font-bold { font-size: 12px !important; }

                    /* Items Table (Kept Compact) */
                    .print-copy-wrapper table.items-table { font-size: 8.5px !important; }
                    .print-copy-wrapper table.items-table th, 
                    .print-copy-wrapper table.items-table td { 
                        padding: 4px 3px !important; 
                        vertical-align: middle !important; 
                    }
                    .print-copy-wrapper table.items-table th.text-center,
                    .print-copy-wrapper table.items-table td.text-center {
                        text-align: center !important;
                    }
                    
                    /* Keterangan Table (Slightly larger) */
                    .print-copy-wrapper table.keterangan-table { font-size: 10px !important; }
                    .print-copy-wrapper table.keterangan-table td { font-size: 10px !important; }

                    /* Footer note from the image (Kept Small) */
                    .print-copy-wrapper .print-footer-note p { font-size: 8px !important; margin: 0 !important; line-height: 1.25 !important; }
                    
                    /* Signatures Section (Enlarged text and larger signature spacing) */
                    .print-copy-wrapper .signature-section > div {
                        height: auto !important;
                        display: flex !important;
                        flex-direction: column !important;
                    }
                    .print-copy-wrapper .signature-section p {
                        font-size: 10px !important;
                        margin: 0 !important;
                    }
                    .print-copy-wrapper .signature-section p.mb-10 {
                        margin-bottom: 12mm !important;
                    }
                }
            `}} />
        </div>
    );
}
