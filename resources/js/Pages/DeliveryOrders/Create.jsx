import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import FormField, { inputClass } from '@/Components/UI/FormField';
import { IconAlertTriangle, IconTruck, IconBox } from '@/Components/Icons';

function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}

function IconClipboard({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
        </svg>
    );
}

export default function Create({ order, items, previousDeliveries }) {
    console.log("Create items:", items);
    const { data, setData, post, processing, errors } = useForm({
        delivery_date: new Date().toISOString().slice(0, 10),
        driver_name: '',
        license_plate: '',
        note: '',
        items: items.map(item => ({
            id: item.id,
            purchase_order_id: item.purchase_order_id,
            po_number: item.po_number,
            product_name: item.product_name,
            description: item.description,
            color: item.color,
            style: item.style,
            qty: item.qty,
            qty_kg: item.qty_kg,
            packed_qty: item.packed_qty,
            is_packing_completed: item.is_packing_completed,
            unit: item.unit,
            delivered_qty: item.delivered_qty,
            remaining_qty: item.remaining_qty,
            remaining_qty_buyer: item.remaining_qty_buyer,
            to_deliver: '', // kosong di awal
            to_deliver_buyer: '', // kosong di awal
            is_final: false,
            package_qty: '', // input per item
        })),
    });

    const handleFormKeyDown = (e) => {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
            e.preventDefault();
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...data.items];
        
        if (field === 'to_deliver' || field === 'to_deliver_buyer') {
            // Allow empty string to clear the field, and convert comma to dot for Indonesian decimal inputs
            const cleanVal = typeof value === 'string' ? value.replace(',', '.') : value;
            
            if (cleanVal === '') {
                newItems[index][field] = '';
            } else {
                let numericVal = Number(cleanVal);
                if (isNaN(numericVal)) numericVal = 0;
                
                const maxVal = Number(field === 'to_deliver' ? newItems[index].remaining_qty : newItems[index].remaining_qty_buyer) || 0;
                if (numericVal > maxVal) {
                    newItems[index][field] = String(maxVal);
                } else if (numericVal < 0) {
                    newItems[index][field] = '0';
                } else {
                    newItems[index][field] = value; // Keep string to allow typing decimals smoothly
                }
            }
        } else {
            newItems[index][field] = value;
        }

        setData('items', newItems);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('po.delivery-orders.store', order.id));
    };

    const totalToDeliver = data.items.reduce((acc, curr) => acc + (Number(curr.to_deliver) || 0) + (Number(curr.to_deliver_buyer) || 0), 0);
    const isAllDelivered = data.items.every(item => 
        (Number(item.remaining_qty) || 0) <= 0 && 
        (Number(item.remaining_qty_buyer) || 0) <= 0 && 
        (Number(item.to_deliver) || 0) <= 0 && 
        (Number(item.to_deliver_buyer) || 0) <= 0
    );

    // Check if we are in consolidation mode from the URL query parameters
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isConsolidation = params ? params.get('consolidation') === 'true' : false;

    // Get list of all unique PO numbers, sorted alphabetically (from smallest to largest)
    const allPos = Array.from(new Set(items.map(item => item.po_number))).sort((a, b) => a.localeCompare(b));

    // Get list of other available PO numbers (excluding main PO), sorted alphabetically
    const availablePos = allPos.filter(poNum => poNum !== order.po_number);

    // Initialize selectedPos: if consolidation, select all POs; otherwise, select only the primary PO
    const [selectedPos, setSelectedPos] = useState(() => {
        if (isConsolidation) {
            return allPos;
        } else {
            return [order.po_number];
        }
    });

    // Group items by po_number for display
    const groupedItems = data.items.reduce((groups, item, index) => {
        const poNum = item.po_number || 'Lainnya';
        if (!groups[poNum]) {
            groups[poNum] = [];
        }
        groups[poNum].push({ ...item, originalIndex: index });
        return groups;
    }, {});

    // Filter grouped items to only include selected POs and sort by PO number alphabetically
    const filteredGroupedItems = Object.entries(groupedItems)
        .filter(([poNumber]) => selectedPos.includes(poNumber))
        .sort((a, b) => a[0].localeCompare(b[0]));

    return (
        <AuthenticatedLayout>
            <Head title={isConsolidation ? `Buat SJ Konsolidasi - ${order.buyer?.name || order.po_number}` : `Buat SJ - ${order.po_number}`} />

            <div className="py-6 lg:py-8">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

                    <Link
                        href={route('po.delivery-orders.index')}
                        className="group inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Antrean
                    </Link>

                    {/* Header */}
                    <div className="flex items-center gap-4 mb-8">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200">
                            <IconTruck className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                                Buat Surat Jalan
                                <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                                    Konsolidasi Buyer
                                </span>
                            </h1>
                            <p className="mt-0.5 text-sm font-medium text-slate-500 flex items-center gap-1">
                                Buyer: <span className="font-bold text-slate-700">{order.buyer?.name}</span>
                                {!isConsolidation && (
                                    <>
                                        <span className="mx-1">•</span>
                                        PO Utama: <span className="font-bold text-slate-700">{order.po_number}</span>
                                    </>
                                )}
                            </p>
                        </div>
                    </div>

                    {isAllDelivered ? (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-12 text-center shadow-sm">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 mb-4">
                                <IconBox className="h-8 w-8 text-emerald-600" />
                            </div>
                            <h3 className="text-lg font-bold text-emerald-800 mb-2">Semua Barang Sudah Dikirim!</h3>
                            <p className="text-sm text-emerald-600 mb-6">
                                Tidak ada sisa stok packing yang belum dibuatkan Surat Jalan untuk PO ini.
                            </p>
                            <Link href={route('po.delivery-orders.index')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors">
                                <IconArrowLeft className="h-4 w-4" />
                                Kembali ke Antrean SJ
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                            <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
                            <div className="p-6 sm:p-8">
                                <form onSubmit={submit} onKeyDown={handleFormKeyDown} className="space-y-8">
                                    
                                    <div>
                                        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-500">1</div>
                                            Informasi Pengiriman
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-100">
                                            <FormField label="Tanggal Pengiriman" error={errors.delivery_date}>
                                                <input
                                                    type="date"
                                                    className={inputClass}
                                                    value={data.delivery_date}
                                                    onChange={e => setData('delivery_date', e.target.value)}
                                                    required
                                                />
                                            </FormField>

                                            <FormField label="Nama Pengemudi (opsional)" error={errors.driver_name}>
                                                <input
                                                    type="text"
                                                    className={inputClass}
                                                    value={data.driver_name}
                                                    onChange={e => setData('driver_name', e.target.value)}
                                                    placeholder="Nama Supir"
                                                />
                                            </FormField>

                                            <FormField label="Nomor Kendaraan (opsional)" error={errors.license_plate}>
                                                <input
                                                    type="text"
                                                    className={inputClass}
                                                    value={data.license_plate}
                                                    onChange={e => setData('license_plate', e.target.value)}
                                                    placeholder="Plat Nomor Mobil"
                                                />
                                            </FormField>

                                            <div className="md:col-span-2">
                                                <FormField label="Keterangan (opsional)" error={errors.note}>
                                                    <input
                                                        type="text"
                                                        className={inputClass}
                                                        value={data.note}
                                                        onChange={e => setData('note', e.target.value)}
                                                        placeholder="Catatan jalan..."
                                                    />
                                                </FormField>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-500">2</div>
                                            Barang yang Akan Dikirim
                                        </h3>


                                         {/* PO Selector for Consolidation */}
                                         <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-5">
                                             <div className="flex items-center justify-between mb-3">
                                                 <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                                     <IconClipboard className="h-3.5 w-3.5 text-slate-400" />
                                                     Pilih PO untuk Dikirim (Konsolidasi):
                                                 </h4>
                                                 {(() => {
                                                     const toggleablePos = isConsolidation ? allPos : availablePos;
                                                     const allSelected = toggleablePos.length > 0 && toggleablePos.every(po => selectedPos.includes(po));
                                                     return toggleablePos.length > 1 && (
                                                         <button
                                                             type="button"
                                                             onClick={() => {
                                                                 if (allSelected) {
                                                                     // Uncheck all toggleable POs
                                                                     const remaining = selectedPos.filter(po => !toggleablePos.includes(po));
                                                                     // In non-consolidation mode, keep the primary PO
                                                                     setSelectedPos(!isConsolidation ? [order.po_number] : remaining);
                                                                     // Reset inputs for unchecked items
                                                                     const newItems = [...data.items];
                                                                     newItems.forEach(item => {
                                                                         if (toggleablePos.includes(item.po_number)) {
                                                                             item.to_deliver = '';
                                                                             item.to_deliver_buyer = '';
                                                                             item.package_qty = '';
                                                                         }
                                                                     });
                                                                     setData('items', newItems);
                                                                 } else {
                                                                     // Check all POs
                                                                     setSelectedPos(allPos);
                                                                 }
                                                             }}
                                                             className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                                                                 allSelected
                                                                     ? 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
                                                                     : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
                                                             }`}
                                                         >
                                                             {allSelected ? 'Batal Semua' : 'Centang Semua'}
                                                         </button>
                                                     );
                                                 })()}
                                             </div>
                                             <div className="flex flex-wrap gap-2.5">
                                                 {isConsolidation ? (
                                                     allPos.map(poNum => (
                                                         <label key={poNum} className={`inline-flex items-center gap-2 border px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                                                             selectedPos.includes(poNum) 
                                                                 ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-sm' 
                                                                 : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                         }`}>
                                                             <input 
                                                                 type="checkbox" 
                                                                 checked={selectedPos.includes(poNum)} 
                                                                 onChange={(e) => {
                                                                     if (e.target.checked) {
                                                                         setSelectedPos([...selectedPos, poNum]);
                                                                     } else {
                                                                         setSelectedPos(selectedPos.filter(x => x !== poNum));
                                                                         // Reset to_deliver and package_qty for items of unchecked PO
                                                                         const newItems = [...data.items];
                                                                         newItems.forEach(item => {
                                                                             if (item.po_number === poNum) {
                                                                                 item.to_deliver = '';
                                                                                 item.to_deliver_buyer = '';
                                                                                 item.package_qty = '';
                                                                             }
                                                                         });
                                                                         setData('items', newItems);
                                                                     }
                                                                 }}
                                                                 className="rounded text-blue-600 focus:ring-blue-500" 
                                                             />
                                                             {poNum}
                                                         </label>
                                                     ))
                                                 ) : (
                                                     <>
                                                         <label className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg text-xs font-bold text-indigo-700 cursor-not-allowed">
                                                             <input type="checkbox" checked disabled className="rounded text-indigo-600 focus:ring-indigo-500" />
                                                             {order.po_number} (PO Utama)
                                                         </label>
                                                         {availablePos.map(poNum => (
                                                             <label key={poNum} className={`inline-flex items-center gap-2 border px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                                                                 selectedPos.includes(poNum) 
                                                                     ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-sm' 
                                                                     : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                             }`}>
                                                                 <input 
                                                                     type="checkbox" 
                                                                     checked={selectedPos.includes(poNum)} 
                                                                     onChange={(e) => {
                                                                         if (e.target.checked) {
                                                                             setSelectedPos([...selectedPos, poNum]);
                                                                         } else {
                                                                             setSelectedPos(selectedPos.filter(x => x !== poNum));
                                                                             // Reset to_deliver and package_qty for items of unchecked PO
                                                                             const newItems = [...data.items];
                                                                             newItems.forEach(item => {
                                                                                 if (item.po_number === poNum) {
                                                                                     item.to_deliver = '';
                                                                                     item.to_deliver_buyer = '';
                                                                                     item.package_qty = '';
                                                                                 }
                                                                             });
                                                                             setData('items', newItems);
                                                                         }
                                                                     }}
                                                                     className="rounded text-blue-600 focus:ring-blue-500" 
                                                                 />
                                                                 {poNum}
                                                             </label>
                                                         ))}
                                                     </>
                                                 )}
                                             </div>
                                         </div>

                                        <div className="overflow-hidden rounded-xl border border-slate-200">
                                            <div className="overflow-x-auto">
                                                <table className="min-w-full text-sm text-left">
                                                    <thead className="bg-slate-50 text-xs uppercase text-slate-700 border-b border-slate-200">
                                                        <tr>
                                                            <th className="px-5 py-4 font-bold text-center">Deskripsi Barang</th>
                                                            <th className="px-5 py-4 font-bold text-center">Style</th>
                                                            <th className="px-5 py-4 font-bold text-center">Target PO<br/><span className="text-[10px] text-slate-400 normal-case">(Buyer)</span></th>
                                                            <th className="px-5 py-4 font-bold text-center">Target PO<br/><span className="text-[10px] text-slate-400 normal-case">(Konversi Kg)</span></th>
                                                            <th className="px-5 py-4 font-bold text-center">Stok Gudang<br/><span className="text-[10px] text-slate-400 normal-case">(Sisa siap dikirim)</span></th>
                                                            <th className="px-5 py-4 font-bold text-center w-48">Qty Kirim</th>
                                                            <th className="px-5 py-4 font-bold text-center w-28">Selesai Kirim</th>
                                                            <th className="px-5 py-4 font-bold text-center w-48">Jml Box/Krg</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {filteredGroupedItems.map(([poNumber, poGroupItems]) => (
                                                            <React.Fragment key={poNumber}>
                                                                {/* PO Header row */}
                                                                <tr className="bg-slate-100/80 font-bold border-y border-slate-200">
                                                                    <td colSpan="8" className="px-5 py-2 text-xs uppercase tracking-wider text-slate-700 font-extrabold">
                                                                        PO: <span className="text-indigo-700 font-black">{poNumber}</span>
                                                                    </td>
                                                                </tr>
                                                                {poGroupItems.map((item) => (
                                                                    <tr key={item.id} className={`transition-colors ${!item.is_packing_completed ? 'bg-slate-50/50' : 'hover:bg-slate-50'}`}>
                                                                        <td className="px-5 py-4">
                                                                            <div className="font-bold text-slate-900">
                                                                                {item.product_name}
                                                                                {item.color && <span className="text-xs font-normal text-slate-500 block mt-0.5">Warna: {item.color}</span>}
                                                                            </div>
                                                                            {!item.is_packing_completed && (
                                                                                <span className="inline-flex mt-1 items-center rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                                                                    Produksi Belum Selesai
                                                                                </span>
                                                                            )}
                                                                        </td>
                                                                        <td className="px-5 py-4 font-medium text-slate-600">
                                                                            {item.style || '-'}
                                                                        </td>
                                                                        <td className="px-5 py-4 text-right">
                                                                            <span className="font-medium text-slate-700">{Number(item.qty || 0).toLocaleString('id-ID')}</span> <span className="text-xs text-slate-500">{item.unit}</span>
                                                                        </td>
                                                                        <td className="px-5 py-4 text-right">
                                                                            <span className="font-medium text-slate-700">{Number(item.qty_kg || 0).toLocaleString('id-ID')}</span> <span className="text-xs text-slate-500">Kg</span>
                                                                        </td>
                                                                        <td className="px-5 py-4 text-right">
                                                                            <div className="font-bold text-emerald-600">
                                                                                {Number(item.remaining_qty || 0).toLocaleString('id-ID')} <span className="text-xs text-slate-500 font-normal">Kg</span>
                                                                            </div>
                                                                            <div className="text-xs text-slate-500 font-semibold mt-0.5">
                                                                                {Number(item.remaining_qty_buyer || 0).toLocaleString('id-ID')} <span className="font-normal">{item.unit}</span>
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-5 py-4">
                                                                            <div className="space-y-2">
                                                                                {/* Input Kg */}
                                                                                <div className="flex items-center gap-2 justify-end">
                                                                                    <input
                                                                                        type="number"
                                                                                        step="0.01"
                                                                                        min="0"
                                                                                        max={item.remaining_qty || 0}
                                                                                        className={`${inputClass} no-spinners text-right !py-1.5 !text-sm font-bold text-indigo-700 focus:ring-indigo-500 focus:border-indigo-500 bg-blue-50 disabled:bg-slate-100 disabled:opacity-60 disabled:text-slate-400 disabled:cursor-not-allowed w-32`}
                                                                                        value={item.to_deliver}
                                                                                        onChange={e => handleItemChange(item.originalIndex, 'to_deliver', e.target.value)}
                                                                                        placeholder="0"
                                                                                        autoComplete="off"
                                                                                        disabled={!item.is_packing_completed || (item.remaining_qty || 0) <= 0}
                                                                                    />
                                                                                    <span className="text-xs font-semibold text-slate-500 w-8 text-left">Kg</span>
                                                                                </div>
                                                                                {errors[`items.${item.originalIndex}.to_deliver`] && (
                                                                                    <p className="text-red-500 text-[10px] mt-0.5 text-right font-bold">{errors[`items.${item.originalIndex}.to_deliver`]}</p>
                                                                                )}

                                                                                {/* Input Buyer Unit */}
                                                                                <div className="flex items-center gap-2 justify-end">
                                                                                    <input
                                                                                        type="number"
                                                                                        step="0.01"
                                                                                        min="0"
                                                                                        max={item.remaining_qty_buyer || 0}
                                                                                        className={`${inputClass} no-spinners text-right !py-1.5 !text-sm font-bold text-indigo-700 focus:ring-indigo-500 focus:border-indigo-500 bg-blue-50 disabled:bg-slate-100 disabled:opacity-60 disabled:text-slate-400 disabled:cursor-not-allowed w-32`}
                                                                                        value={item.to_deliver_buyer}
                                                                                        onChange={e => handleItemChange(item.originalIndex, 'to_deliver_buyer', e.target.value)}
                                                                                        placeholder="0"
                                                                                        autoComplete="off"
                                                                                        disabled={!item.is_packing_completed || (item.remaining_qty || 0) <= 0 || (item.remaining_qty_buyer || 0) <= 0}
                                                                                    />
                                                                                    <span className="text-xs font-semibold text-slate-500 w-8 text-left">{item.unit}</span>
                                                                                </div>
                                                                                {errors[`items.${item.originalIndex}.to_deliver_buyer`] && (
                                                                                    <p className="text-red-500 text-[10px] mt-0.5 text-right font-bold">{errors[`items.${item.originalIndex}.to_deliver_buyer`]}</p>
                                                                                )}
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-5 py-4">
                                                                            <div className="flex justify-center items-center">
                                                                                <input
                                                                                    type="checkbox"
                                                                                    checked={item.is_final}
                                                                                    onChange={e => handleItemChange(item.originalIndex, 'is_final', e.target.checked)}
                                                                                    className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4 border-slate-300 shadow-sm"
                                                                                    disabled={!item.is_packing_completed || (item.remaining_qty || 0) <= 0}
                                                                                    title="Selesai Kirim"
                                                                                />
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-5 py-4">
                                                                            <div className="flex items-center gap-2 justify-end">
                                                                                <input
                                                                                    type="number"
                                                                                    min="0"
                                                                                    step="1"
                                                                                    className={`${inputClass} no-spinners text-right !py-1.5 !text-sm font-bold text-indigo-700 focus:ring-indigo-500 focus:border-indigo-500 bg-blue-50 disabled:bg-slate-100 disabled:opacity-60 disabled:text-slate-400 disabled:cursor-not-allowed w-32`}
                                                                                    value={item.package_qty}
                                                                                    onChange={e => handleItemChange(item.originalIndex, 'package_qty', e.target.value)}
                                                                                    placeholder="0"
                                                                                    autoComplete="off"
                                                                                    disabled={!item.is_packing_completed || (item.remaining_qty || 0) <= 0 || ((Number(item.to_deliver) || 0) <= 0 && (Number(item.to_deliver_buyer) || 0) <= 0)}
                                                                                />
                                                                                <span className="text-xs font-semibold text-slate-500 w-12 text-left">
                                                                                     {((item.purchase_order_item?.product?.name || '').toLowerCase().includes('elastic') || (item.purchase_order_item?.style || '').toLowerCase().includes('elastic')) ? 'Box' : 'Karung'}
                                                                                </span>
                                                                            </div>
                                                                            {errors[`items.${item.originalIndex}.package_qty`] && (
                                                                                <p className="text-red-500 text-[10px] mt-0.5 text-right font-bold">{errors[`items.${item.originalIndex}.package_qty`]}</p>
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </React.Fragment>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-6 mt-8">
                                        <Link
                                            href={route('po.delivery-orders.index')}
                                            className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors text-center rounded-xl hover:bg-slate-100"
                                        >
                                            Batal
                                        </Link>
                                        <button
                                            type="submit"
                                            disabled={processing || totalToDeliver <= 0}
                                            className="w-full sm:w-auto inline-flex justify-center items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-8 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-200 transition-all hover:shadow-lg hover:shadow-blue-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none"
                                        >
                                            <IconTruck className="h-4 w-4" />
                                            {processing ? 'Menyimpan...' : 'Buat Surat Jalan'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
