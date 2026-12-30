import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

function IconPrinter({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0v-2.94a2.25 2.25 0 0 1 2.25-2.25h6a2.25 2.25 0 0 1 2.25 2.25v2.94ZM15 12h-.008v.008H15V12Zm-3 0h-.008v.008H12V12Zm-3 0h-.008v.008H9V12Z" /></svg>);
}

export default function SuratPerintahKerja({ document: doc, order }) {
    const content = doc.content || {};

    const contentRef = useRef(null);
    const handlePrint = useReactToPrint({
        contentRef: contentRef,
        documentTitle: `SPK_${doc.document_number}`,
    });



    return (
        <div>
            <div className="mb-4 flex justify-end gap-2">
                <button
                    onClick={handlePrint}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                >
                    <IconPrinter className="h-4 w-4" />
                    Cetak / Simpan PDF
                </button>
            </div>
            <div className="mx-auto max-w-3xl overflow-x-auto rounded-2xl border border-slate-200 shadow-lg print:overflow-visible print:border-0 print:shadow-none print:p-8">
                <div ref={contentRef} className="bg-white w-full min-w-max sm:min-w-[600px] md:min-w-full print-document-container">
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
                        {doc.status === 'locked' && (
                            <div className="pdf-hide print:hidden absolute right-0 bottom-4">
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 whitespace-nowrap">✓ DISETUJUI</span>
                            </div>
                        )}
                    </div>

                    {/* Title */}
                    <div className="bg-white px-8 py-3">
                        <h1 className="text-center text-xl font-extrabold tracking-widest text-black">SURAT PERINTAH KERJA</h1>
                    </div>

                    {/* Doc Info */}
                    <div className="border-b border-black px-8 py-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-black font-medium text-xs">Work Order No.</p>
                                <p className="font-bold text-black">{doc.document_number}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Ref. PO</p>
                                <p className="font-bold text-black">{content.po_number}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Order Date</p>
                                <p className="font-bold text-black">{content.order_date}</p>
                            </div>
                            <div>
                                <p className="text-black font-medium text-xs">Delivery Deadline</p>
                                <p className="font-bold text-black">{content.delivery_date}</p>
                            </div>
                        </div>
                    </div>

                    {/* Production Instructions & Material List */}
                    <div className="border-b border-black px-8 py-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-black mb-3">Production Instructions & Material Requirements</p>
                        <table className="w-full text-sm border-collapse border border-black">
                            <thead>
                                <tr className="bg-white">
                                    <th className="py-3 px-3 text-center font-bold text-black border border-black w-[5%]">No</th>
                                    <th className="py-3 px-3 text-center font-bold text-black border border-black w-[20%]">Product</th>
                                    <th className="py-3 px-3 text-center font-bold text-black border border-black w-[15%]">Style / Size / Color</th>
                                    <th className="py-3 px-3 text-center font-bold text-black border border-black w-[15%]">Target Qty</th>
                                    <th className="py-3 px-3 text-center font-bold text-black border border-black bg-white w-[10%]">Conversion (Kg)</th>
                                    <th className="py-3 px-4 text-center font-bold text-black border border-black w-[35%]">Material Requirements</th>
                                </tr>
                            </thead>
                            <tbody>
                                {content.items?.map((item, i) => {
                                    const hasColors = item.color_entries && item.color_entries.length > 0;
                                    const rowCount = hasColors ? item.color_entries.length : 1;

                                    return (
                                        <React.Fragment key={i}>
                                            {hasColors ? (
                                                item.color_entries.map((entry, eIdx) => (
                                                    <tr key={eIdx} className="align-middle bg-white">
                                                        {eIdx === 0 && (
                                                            <>
                                                                <td rowSpan={rowCount} className="py-2 px-3 text-center text-black border border-black">{i + 1}</td>
                                                                <td rowSpan={rowCount} className="py-2 px-3 text-center border border-black">
                                                                    <p className="font-bold text-black">{item.product}{item.size ? ` ${item.size}` : ''}</p>
                                                                    {item.tip_end && item.tip_end !== 'Tanpa Tip End' && item.tip_end !== 'Tanpa Tipend' && (
                                                                        <p className="mt-1 text-[11px] font-bold text-black">
                                                                            (Tip End: {item.tip_end})
                                                                        </p>
                                                                    )}
                                                                    {item.description && <p className="text-xs text-black mt-0.5">{item.description}</p>}
                                                                </td>
                                                            </>
                                                        )}
                                                        <td className="py-2 px-3 text-center border border-black">
                                                            {item.style && eIdx === 0 && <p className="font-medium text-black mb-1">{item.style}</p>}
                                                            {entry.sizes && entry.sizes.length > 0 && (
                                                                <div className="text-xs text-black space-y-0.5 inline-block text-left">
                                                                    {entry.sizes.map((sz, idx) => (
                                                                        <p key={idx} className="whitespace-nowrap"><span className="font-medium">{sz.size}</span> : {Number(sz.qty).toLocaleString('id-ID')} pcs</p>
                                                                    ))}
                                                                </div>
                                                            )}
                                                            <p className="text-xs text-black mt-0.5 font-semibold">{entry.color || '-'}</p>
                                                        </td>
                                                        <td className="py-2 px-3 text-center border border-black">
                                                            <span className="font-extrabold text-black text-sm">{Number(entry.qty).toLocaleString('id-ID')}</span>
                                                            <span className="text-[10px] font-bold text-black ml-1 uppercase">{item.unit}</span>
                                                        </td>
                                                        <td className="py-2 px-3 text-center border border-black bg-white">
                                                            {entry.qty_kg ? (
                                                                <>
                                                                    <span className="font-extrabold text-black text-sm">{Number(entry.qty_kg).toLocaleString('id-ID')}</span>
                                                                    <span className="text-[10px] font-semibold text-black uppercase ml-1">kg</span>
                                                                </>
                                                            ) : (
                                                                <span className="text-[10px] text-black italic">-</span>
                                                            )}
                                                        </td>
                                                        <td className="py-2 px-4 bg-white border border-black">
                                                            {entry.materials && entry.materials.length > 0 ? (
                                                                <ul className="space-y-1">
                                                                    {entry.materials.map((mat, idx) => (
                                                                        <li key={idx} className="flex justify-between items-center text-[11px] pb-1 border-b border-black/30 last:border-0 last:pb-0">
                                                                            <span className="text-black font-medium">
                                                                                {mat.material} {mat.color !== '-' ? <span className="text-black">({mat.color})</span> : ''}
                                                                            </span>
                                                                            <span className="font-bold text-black tabular-nums ml-3">
                                                                                {Number(mat.qty).toLocaleString('id-ID')} <span className="font-normal text-black">{mat.unit}</span>
                                                                            </span>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            ) : (
                                                                <span className="text-[10px] text-black italic w-full">No material details</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr className="align-middle bg-white">
                                                    <td className="py-2 px-3 text-center text-black border border-black">{i + 1}</td>
                                                    <td className="py-2 px-3 text-center border border-black">
                                                        <p className="font-bold text-black">{item.product}{item.size ? ` ${item.size}` : ''}</p>
                                                        {item.tip_end && item.tip_end !== 'Tanpa Tip End' && item.tip_end !== 'Tanpa Tipend' && (
                                                            <p className="mt-1 text-[11px] font-bold text-black">
                                                                (Tip End: {item.tip_end})
                                                            </p>
                                                        )}
                                                        {item.description && <p className="text-xs text-black mt-0.5">{item.description}</p>}
                                                    </td>
                                                    <td className="py-2 px-3 text-center border border-black">
                                                        {item.style && <p className="font-medium text-black mb-1">{item.style}</p>}
                                                        {item.sizes && item.sizes.length > 0 ? (
                                                            <div className="my-1.5 text-xs text-black space-y-0.5 inline-block text-left">
                                                                {item.sizes.map((sz, idx) => (
                                                                    <p key={idx} className="whitespace-nowrap"><span className="font-medium">{sz.size}</span> : {Number(sz.qty).toLocaleString('id-ID')} pcs</p>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-black text-xs">{item.size || '-'}</p>
                                                        )}
                                                        <p className="text-xs text-black mt-0.5">{item.color || '-'}</p>
                                                    </td>
                                                    <td className="py-2 px-3 text-center border border-black">
                                                        <span className="font-extrabold text-black text-sm">{Number(item.qty).toLocaleString('id-ID')}</span>
                                                        <span className="text-[10px] font-bold text-black ml-1 uppercase">{item.unit}</span>
                                                    </td>
                                                    <td className="py-2 px-3 text-center border border-black bg-white">
                                                        {item.qty_kg ? (
                                                            <>
                                                                <span className="font-extrabold text-black text-sm">{Number(item.qty_kg).toLocaleString('id-ID')}</span>
                                                                <span className="text-[10px] font-semibold text-black uppercase ml-1">kg</span>
                                                            </>
                                                        ) : (
                                                            <span className="text-[10px] text-black italic">-</span>
                                                        )}
                                                    </td>
                                                    <td className="py-2 px-4 bg-white border border-black">
                                                        {item.materials && item.materials.length > 0 ? (
                                                            <ul className="space-y-1">
                                                                {item.materials.map((mat, idx) => (
                                                                    <li key={idx} className="flex justify-between items-center text-[11px] pb-1 border-b border-black/30 last:border-0 last:pb-0">
                                                                        <span className="text-black font-medium">
                                                                            {mat.material} {mat.color !== '-' ? <span className="text-black">({mat.color})</span> : ''}
                                                                        </span>
                                                                        <span className="font-bold text-black tabular-nums ml-3">
                                                                            {Number(mat.qty).toLocaleString('id-ID')} <span className="font-normal text-black">{mat.unit}</span>
                                                                        </span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        ) : (
                                                            <span className="text-[10px] text-black italic">No material details</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Note */}
                    {content.note && (
                        <div className="border-b border-black px-8 py-4">
                            <p className="text-xs font-bold text-black mb-1">Note:</p>
                            <p className="text-sm text-black">{content.note}</p>
                        </div>
                    )}

                    {/* Signatures */}
                    <div className="px-8 py-4 print:break-inside-avoid">
                        <div className="grid grid-cols-2 gap-8 text-center text-sm text-black">
                            <div>
                                <p className="font-semibold text-black">Issued by,</p>
                                <div className="mt-10 border-t border-black pt-2">
                                    <p className="font-bold text-black">{content.created_by}</p>
                                    <p className="text-xs text-black">PO Admin</p>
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
