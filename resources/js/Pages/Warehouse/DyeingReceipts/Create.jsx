import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

/* ─── Icons ─── */
function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconCheck({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>);
}
function IconArrowRight({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>);
}

export default function Create({ order }) {
    const [isFinalReceipt, setIsFinalReceipt] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        received_date: new Date().toISOString().slice(0, 10),
        note: '',
        items: (order.items || []).map(item => ({
            dyeing_order_item_id: item.id,
            qty_received: '',
            qty_loss: '',
        })),
    });

    const handleFinalReceiptChange = (checked) => {
        setIsFinalReceipt(checked);
        const updated = data.items.map((item, idx) => {
            if (!checked) {
                return { ...item, qty_loss: '' };
            } else {
                const orderItem = order.items[idx];
                const prevReceived = (orderItem.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_received || 0), 0);
                const prevLoss = (orderItem.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_loss || 0), 0);
                const prevRejected = (orderItem.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_rejected || 0), 0);
                const qtySent = parseFloat(orderItem.qty_sent) || 0;
                const remaining = Math.max(0, parseFloat((qtySent - (prevReceived - prevRejected) - prevLoss).toFixed(2)));
                
                const normalizedQtyReceived = item.qty_received ? item.qty_received.toString().replace(/,/g, '.') : '0';
                const rQty = parseFloat(normalizedQtyReceived || 0);
                const calculatedLoss = Math.max(0, remaining - rQty);
                const roundedLoss = parseFloat(calculatedLoss.toFixed(2));
                return { ...item, qty_loss: roundedLoss.toString() };
            }
        });
        setData('items', updated);
    };

    const updateItemValue = (index, field, value) => {
        const updated = [...data.items];
        // Normalize comma to dot
        const normalizedValue = value !== null && value !== undefined ? value.toString().replace(/,/g, '.') : '';
        
        if (field === 'qty_received') {
            updated[index] = { ...updated[index], qty_received: normalizedValue };
            
            if (isFinalReceipt) {
                const item = order.items[index];
                const prevReceived = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_received || 0), 0);
                const prevLoss = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_loss || 0), 0);
                const prevRejected = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_rejected || 0), 0);
                const qtySent = parseFloat(item.qty_sent) || 0;
                const remaining = Math.max(0, parseFloat((qtySent - (prevReceived - prevRejected) - prevLoss).toFixed(2)));
                
                const rQty = Math.min(remaining, parseFloat(normalizedValue || 0));
                const calculatedLoss = Math.max(0, remaining - rQty);
                const roundedLoss = parseFloat(calculatedLoss.toFixed(2));
                updated[index].qty_loss = roundedLoss.toString();
            }
        } else {
            updated[index] = { ...updated[index], [field]: normalizedValue };
        }
        setData('items', updated);
    };

    const submit = (e) => {
        e.preventDefault();

        // Validate that at least one item has a positive qty_received or qty_loss
        const hasInput = data.items.some(item => {
            const rQty = parseFloat(item.qty_received || 0);
            const lQty = parseFloat(item.qty_loss || 0);
            return rQty > 0 || lQty > 0;
        });

        if (!hasInput) {
            alert('Harap masukkan setidaknya satu Qty Terima atau Qty Susut untuk memproses penerimaan.');
            return;
        }

        if (isFinalReceipt) {
            // Validate that for all active items, qty_received + qty_loss equals remaining
            for (let idx = 0; idx < order.items.length; idx++) {
                const item = order.items[idx];
                const prevReceived = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_received || 0), 0);
                const prevLoss = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_loss || 0), 0);
                const prevRejected = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_rejected || 0), 0);
                const qtySent = parseFloat(item.qty_sent) || 0;
                const remaining = Math.max(0, parseFloat((qtySent - (prevReceived - prevRejected) - prevLoss).toFixed(2)));

                if (remaining > 0) {
                    const rQty = parseFloat(data.items[idx]?.qty_received || 0);
                    const lQty = parseFloat(data.items[idx]?.qty_loss || 0);
                    if (Math.abs((rQty + lQty) - remaining) > 0.01) {
                        alert(`Untuk menyelesaikan PO, total Qty Terima (${rQty}) + Qty Susut (${lQty}) harus sama dengan Sisa (${remaining}) untuk item #${idx + 1} (${item.material.name}).`);
                        return;
                    }
                }
            }
        }
        post(route('warehouse.dyeing-orders.receive.store', order.id));
    };

    const sentDateFormatted = order.sent_date ? new Date(order.sent_date).toLocaleDateString('id-ID') : '-';

    return (
        <AuthenticatedLayout>
            <Head title={`Terima Celup — ${order.dyeing_number}`} />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 py-6 lg:py-8">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

                    <Link
                        href={route('po.dyeing-orders.index')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Daftar PO
                    </Link>

                    {/* Header */}
                    <div className="mb-6 flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200">
                            <IconCheck className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Terima Hasil Celup</h1>
                            <p className="mt-0.5 text-sm text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span>Order: <span className="font-mono font-bold text-slate-700">{order.dyeing_number}</span></span>
                                {order.purchase_order && (
                                    <>
                                        <span className="text-slate-300">|</span>
                                        <span>Ref. PO: <span className="font-bold text-indigo-600">{order.purchase_order.po_number}</span></span>
                                    </>
                                )}
                                {order.supplier && (
                                    <>
                                        <span className="text-slate-300">|</span>
                                        <span className="font-semibold text-indigo-600">{order.supplier.name}</span>
                                    </>
                                )}
                                <span className="text-slate-300">|</span>
                                <span className="text-slate-400">Tanggal kirim: {sentDateFormatted}</span>
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submit} className="space-y-6">
                        {/* ── Date & Note ── */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                            <div className="h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />
                            <div className="p-6 space-y-5">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">
                                            Tanggal Diterima <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            value={data.received_date}
                                            min={order.sent_date ? order.sent_date.slice(0, 10) : undefined}
                                            max={new Date().toISOString().slice(0, 10)}
                                            onChange={e => setData('received_date', e.target.value)}
                                            className="mt-1 w-full rounded-xl border-slate-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                                            required
                                        />
                                        {errors.received_date && <p className="mt-1 text-xs text-rose-600">{errors.received_date}</p>}
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">Catatan (Opsional)</label>
                                        <textarea
                                            value={data.note || ''}
                                            onChange={e => setData('note', e.target.value)}
                                            rows="2"
                                            className="mt-1 w-full rounded-xl border-slate-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm"
                                            placeholder="Keterangan tambahan..."
                                        />
                                        {errors.note && <p className="mt-1 text-xs text-rose-600">{errors.note}</p>}
                                    </div>
                                </div>
                                <div className="border-t border-slate-100 pt-5 mt-4">
                                    <label className="block text-sm font-semibold text-slate-700 mb-3">Tipe Penerimaan</label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Option Parsial */}
                                        <button
                                            type="button"
                                            onClick={() => handleFinalReceiptChange(false)}
                                            className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-all ${
                                                !isFinalReceipt
                                                    ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-500/30 shadow-sm'
                                                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 bg-white'
                                            }`}
                                        >
                                            <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                                                !isFinalReceipt
                                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                                            }`}>
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <span className="block text-sm font-black text-slate-800">Penerimaan Parsial</span>
                                                <span className="block text-[11px] font-medium text-slate-500 mt-1 leading-relaxed">
                                                    Barang dikirim bertahap oleh vendor. PO tetap terbuka untuk penerimaan berikutnya.
                                                </span>
                                            </div>
                                        </button>

                                        {/* Option Final */}
                                        <button
                                            type="button"
                                            onClick={() => handleFinalReceiptChange(true)}
                                            className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-all ${
                                                isFinalReceipt
                                                    ? 'border-amber-600 bg-amber-50/40 ring-1 ring-amber-500/30 shadow-sm'
                                                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 bg-white'
                                            }`}
                                        >
                                            <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                                                isFinalReceipt
                                                    ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                                            }`}>
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <span className="block text-sm font-black text-slate-800">Penerimaan Terakhir</span>
                                                <span className="block text-[11px] font-medium text-slate-500 mt-1 leading-relaxed">
                                                    Pengiriman terakhir vendor. PO celup akan ditutup & sisa bahan otomatis dihitung sebagai susut.
                                                </span>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── Items Table ── */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                            <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
                            <div className="p-6 space-y-4">
                                <h3 className="text-lg font-bold text-slate-900">Konfirmasi Qty Diterima per Item</h3>
                                {errors.items && <p className="text-sm text-rose-600 font-semibold">{errors.items}</p>}

                                <div className="space-y-4">
                                    {(order.items || []).map((item, idx) => {
                                        const prevReceived = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_received || 0), 0);
                                        const prevLoss = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_loss || 0), 0);
                                        const prevRejected = (item.receipt_items || []).reduce((acc, r) => acc + parseFloat(r.qty_rejected || 0), 0);
                                        const qtySent = parseFloat(item.qty_sent) || 0;
                                        const remaining = Math.max(0, parseFloat((qtySent - (prevReceived - prevRejected) - prevLoss).toFixed(2)));
                                        const isDone = remaining <= 0;

                                        return (
                                            <div 
                                                key={item.id} 
                                                className={`rounded-2xl border p-5 transition-all ${
                                                    isDone 
                                                        ? 'bg-slate-50 border-slate-200/60 opacity-60' 
                                                        : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                                                }`}
                                            >
                                                {/* Header Item */}
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                                                            {idx + 1}
                                                        </span>
                                                        <div>
                                                            <h4 className="text-sm font-extrabold text-slate-800">{item.material?.name}</h4>
                                                            {item.material?.specification && (
                                                                <p className="text-[11px] text-slate-400 mt-0.5">{item.material.specification}</p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-1.5 text-xs self-start sm:self-center">
                                                        <span className="text-slate-500 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded font-medium">{item.original_color}</span>
                                                        <span className="text-slate-300 font-bold">→</span>
                                                        <span className="font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded border border-violet-100">{item.target_color}</span>
                                                        {item.target_style && item.target_style !== '-' && (
                                                            <span className="bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                                                Style: {item.target_style}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Card Content Grid */}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                                                    {/* Left Side: Information Metrics */}
                                                    <div className="grid grid-cols-3 gap-3 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                                                        <div>
                                                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Qty Dikirim</span>
                                                            <span className="block text-sm font-extrabold text-slate-700 mt-1 tabular-nums">
                                                                {Number(item.qty_sent).toLocaleString('id-ID')} <span className="text-[10px] font-semibold text-slate-400">{item.unit}</span>
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Sudah Diterima</span>
                                                            <span className="block text-sm font-extrabold text-emerald-600 mt-1 tabular-nums">
                                                                {(prevReceived - prevRejected).toLocaleString('id-ID')} <span className="text-[10px] font-semibold text-emerald-400">{item.unit}</span>
                                                            </span>
                                                            {prevLoss > 0 && (
                                                                <p className="text-[9px] font-bold text-rose-500 mt-0.5">+{prevLoss.toLocaleString('id-ID')} susut</p>
                                                            )}
                                                            {prevRejected > 0 && (
                                                                <p className="text-[9px] font-bold text-orange-500 mt-0.5">+{prevRejected.toLocaleString('id-ID')} retur</p>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Sisa Belum Diterima</span>
                                                            <span className="block text-sm font-extrabold text-amber-600 mt-1 tabular-nums">
                                                                {remaining.toLocaleString('id-ID')} <span className="text-[10px] font-semibold text-amber-400">{item.unit}</span>
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Right Side: Inputs */}
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                                                                Qty Diterima
                                                            </label>
                                                            <div className="relative rounded-xl shadow-sm">
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    max={remaining}
                                                                    value={data.items[idx]?.qty_received || ''}
                                                                    onChange={e => updateItemValue(idx, 'qty_received', e.target.value)}
                                                                    className="w-full rounded-xl border-slate-300 pr-10 text-sm font-bold shadow-sm focus:border-emerald-500 focus:ring-emerald-500 disabled:opacity-50 disabled:bg-slate-50"
                                                                    placeholder="0"
                                                                    disabled={isDone}
                                                                />
                                                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                                                    <span className="text-xs font-bold text-slate-400 uppercase">{item.unit}</span>
                                                                </div>
                                                            </div>
                                                            {errors[`items.${idx}.qty_received`] && (
                                                                <p className="mt-1 text-xs text-rose-600">{errors[`items.${idx}.qty_received`]}</p>
                                                            )}
                                                        </div>

                                                        <div>
                                                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                                                                Penyusutan (Susut)
                                                            </label>
                                                            <div className="relative rounded-xl shadow-sm">
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    value={data.items[idx]?.qty_loss || ''}
                                                                    onChange={e => updateItemValue(idx, 'qty_loss', e.target.value)}
                                                                    className="w-full rounded-xl border-slate-300 pr-10 text-sm font-bold shadow-sm focus:border-emerald-500 focus:ring-emerald-500 disabled:opacity-50 disabled:bg-slate-50 read-only:bg-slate-50 read-only:text-slate-500 read-only:cursor-not-allowed"
                                                                    placeholder={isFinalReceipt ? "0" : "N/A"}
                                                                    disabled={isDone || !isFinalReceipt}
                                                                    readOnly={isFinalReceipt}
                                                                />
                                                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                                                    <span className="text-xs font-bold text-slate-400 uppercase">{item.unit}</span>
                                                                </div>
                                                            </div>
                                                            {isFinalReceipt && !isDone && (
                                                                <p className="mt-1 text-[10px] font-semibold text-amber-600">Otomatis (Sisa - Terima)</p>
                                                            )}
                                                            {errors[`items.${idx}.qty_loss`] && (
                                                                <p className="mt-1 text-xs text-rose-600">{errors[`items.${idx}.qty_loss`]}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                            <Link href={route('po.dyeing-orders.index')} className="w-full sm:w-auto text-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5 disabled:opacity-50 transition-all ${
                                    isFinalReceipt 
                                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-100' 
                                        : 'bg-gradient-to-r from-indigo-500 to-violet-600 shadow-indigo-100'
                                }`}
                            >
                                {processing 
                                    ? 'Menyimpan...' 
                                    : isFinalReceipt 
                                        ? 'Selesaikan & Tutup PO Celup' 
                                        : 'Simpan Penerimaan Parsial'
                                }
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
