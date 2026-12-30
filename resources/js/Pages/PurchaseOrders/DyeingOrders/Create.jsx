import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import FormField, { inputClass } from '@/Components/UI/FormField';
import AddSupplierModal from '@/Components/Warehouse/Modals/AddSupplierModal';
import AddMaterialModal from '@/Components/Warehouse/Modals/AddMaterialModal';
import Autocomplete from '@/Components/UI/Autocomplete';
import POAutocomplete from '@/Components/UI/POAutocomplete';
import Modal from '@/Components/Modal';
import SuratPerintahKerja from '@/Components/Documents/SuratPerintahKerja';

/* ─── Icons ─── */
function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconBeaker({ className = 'h-5 w-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714a2.25 2.25 0 0 0 .659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-1.394 4.182a2.25 2.25 0 0 1-2.132 1.568H8.526a2.25 2.25 0 0 1-2.132-1.568L5 14.5m14 0H5" /></svg>);
}
function IconPlus({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>);
}
function IconTrash({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>);
}
function IconArrowRight({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>);
}

export default function Create({ materials, uniqueColors = [], uniqueStyles = [], suppliers, stocks, activePos = [], defaultDyeingNumber, reprocessOrder, reject_receipt_item_id }) {
    const { props } = usePage();
    const canAdd = ['super_admin', 'admin_gudang'].includes(props.auth.user.role);

    const { data, setData, post, put, processing, errors, transform } = useForm({
        purchase_order_id: reprocessOrder?.purchase_order_id || '',
        supplier_id: reprocessOrder?.supplier_id || '',
        reject_receipt_item_id: reject_receipt_item_id || '',
        sent_date: new Date().toISOString().slice(0, 10),
        term_of_payment: '',
        has_ppn: false,
        note: reprocessOrder ? (reject_receipt_item_id ? `Proses ulang reject dari ${reprocessOrder.dyeing_number}` : `Proses ulang dari ${reprocessOrder.dyeing_number}`) : '',
        items: reprocessOrder?.items ? reprocessOrder.items.map(item => ({
            material_id: item.material_id,
            original_color: item.original_color,
            target_color: item.target_color,
            target_color_code: item.target_color_code || '',
            target_style: item.target_style,
            qty_sent: item.qty_sent || '',
            price_per_kg: item.price_per_kg || '',
            unit: item.unit
        })) : [{ material_id: '', original_color: 'RAW WHITE', target_color: '', target_color_code: '', target_style: '', qty_sent: '', price_per_kg: '', unit: 'kg' }],
    });

    // Filter suggestions based on selected purchase order (if any)
    const selectedPo = activePos.find(po => po.id == data.purchase_order_id);

    const getTargetColorSuggestions = () => {
        const excludeColors = ['RAW WHITE', 'RAW BLACK', 'RAWWHITE', 'RAWBLACK'];
        let colors = [];
        if (selectedPo && selectedPo.items) {
            colors = selectedPo.items
                .map(item => item.color)
                .filter(Boolean);
        } else {
            colors = uniqueColors;
        }
        
        // Filter unique and exclude raw white & raw black (case insensitive)
        return Array.from(new Set(colors.map(c => c.trim())))
            .filter(c => !excludeColors.includes(c.toUpperCase().replace(/\s+/g, '')));
    };

    const getTargetStyleSuggestions = () => {
        let styles = [];
        if (selectedPo && selectedPo.items) {
            styles = selectedPo.items
                .map(item => item.style)
                .filter(Boolean);
        } else {
            styles = uniqueStyles;
        }
        return Array.from(new Set(styles.map(s => s.trim())));
    };

    const targetColorSuggestions = getTargetColorSuggestions();
    const targetStyleSuggestions = getTargetStyleSuggestions();

    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showMaterialModal, setShowMaterialModal] = useState(false);
    const [warehouseAlerts, setWarehouseAlerts] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedSpkDoc, setSelectedSpkDoc] = useState(null);
    const [showSpkModal, setShowSpkModal] = useState(false);

    const addItem = () => {
        setData('items', [...data.items, { material_id: '', original_color: 'RAW WHITE', target_color: '', target_color_code: '', target_style: '', qty_sent: '', price_per_kg: '', unit: 'kg' }]);
    };

    const removeItem = (index) => {
        if (data.items.length > 1) {
            setData('items', data.items.filter((_, i) => i !== index));
        }
    };

    const updateItem = (index, field, value) => {
        const updated = [...data.items];
        updated[index] = { ...updated[index], [field]: value };
        setData('items', updated);
    };

    // Auto save
    useEffect(() => {
        if (processing) return;
        if (!data.supplier_id && data.items.every(i => !i.material_id)) return;

        const timeoutId = setTimeout(() => {
            const payload = { ...data };
            axios.post(route('po.dyeing-orders.autosave'), payload)
                .then(response => {
                    if (response.data.success && response.data.id && !data.id) {
                        setData('id', response.data.id);
                    }
                })
                .catch(err => console.error("Auto-save failed", err));
        }, 2000);

        return () => clearTimeout(timeoutId);
    }, [data]);

    useEffect(() => {
        if (data.purchase_order_id && !reprocessOrder && !reject_receipt_item_id) {
            axios.get(route('po.orders.material-shortages', data.purchase_order_id))
                .then(res => {
                    // Update warehouse stock alerts
                    if (res.data.available_stocks) {
                        setWarehouseAlerts(res.data.available_stocks);
                    } else {
                        setWarehouseAlerts([]);
                    }

                    if (res.data.order) {
                        setSelectedOrder(res.data.order);
                    } else {
                        setSelectedOrder(null);
                    }
                    if (res.data.spkDoc) {
                        setSelectedSpkDoc(res.data.spkDoc);
                    } else {
                        setSelectedSpkDoc(null);
                    }

                    // Auto-populate form items if there are shortages that need dyeing
                    if (res.data.items && res.data.items.length > 0) {
                        setData('items', res.data.items.map(i => ({ ...i, price_per_kg: '', target_color_code: '', is_from_po: true })));
                    } else {
                        // Clear items to default blank row if no shortages
                        setData('items', [{ material_id: '', original_color: 'RAW WHITE', target_color: '', target_color_code: '', target_style: '', qty_sent: '', price_per_kg: '', unit: 'kg' }]);
                    }
                })
                .catch(err => {
                    console.error("Gagal menarik data kekurangan bahan", err);
                    setWarehouseAlerts([]);
                    setSelectedOrder(null);
                    setSelectedSpkDoc(null);
                });
        } else {
            // Clear alerts and restore default blank row if PO is deselected
            setWarehouseAlerts([]);
            setSelectedOrder(null);
            setSelectedSpkDoc(null);
            setShowSpkModal(false);
            if (!reprocessOrder && !reject_receipt_item_id && data.purchase_order_id === '') {
                setData('items', [{ material_id: '', original_color: 'RAW WHITE', target_color: '', target_color_code: '', target_style: '', qty_sent: '', price_per_kg: '', unit: 'kg' }]);
            }
        }
    }, [data.purchase_order_id]);

    const getAvailableStock = (materialId, color, currentIndex) => {
        if (!materialId || !color || !stocks) return null;
        const stockInfo = stocks[materialId]?.[color];
        if (!stockInfo) return null;

        const usedQty = data.items.reduce((total, item, idx) => {
            if (idx !== currentIndex && item.material_id == materialId && item.original_color === color) {
                return total + (parseFloat(item.qty_sent) || 0);
            }
            return total;
        }, 0);

        return {
            ...stockInfo,
            qty: Math.max(0, stockInfo.qty - usedQty)
        };
    };

    const getProductIdentity = (materialId, targetColor, targetStyle) => {
        if (!selectedOrder || !selectedOrder.items) return null;
        for (const item of selectedOrder.items) {
            const itemStyle = item.style || '-';
            const checkStyle = (targetStyle === '-' || !targetStyle) ? '-' : targetStyle;
            if (itemStyle !== checkStyle) continue;

            const hasColor = (item.color || '').trim().toUpperCase() === (targetColor || '').trim().toUpperCase() ||
                             (item.materials || []).some(m => (m.color || '').trim().toUpperCase() === (targetColor || '').trim().toUpperCase());

            if (hasColor) {
                const hasMaterial = (item.materials || []).some(m => m.material_id == materialId);
                if (hasMaterial) {
                    return item.product_name || item.product?.name;
                }
            }
        }
        return null;
    };

    const getSpkQtyNeeded = (materialId, targetColor, targetStyle) => {
        if (!selectedOrder || !selectedOrder.items) return null;
        let total = 0;
        let found = false;
        for (const item of selectedOrder.items) {
            const itemStyle = item.style || '-';
            const checkStyle = (targetStyle === '-' || !targetStyle) ? '-' : targetStyle;
            if (itemStyle !== checkStyle) continue;

            const materialsList = item.materials || [];
            for (const m of materialsList) {
                if (m.material_id == materialId && (m.color || '').trim().toUpperCase() === (targetColor || '').trim().toUpperCase()) {
                    total += (parseFloat(m.qty_needed) || 0);
                    found = true;
                }
            }
        }
        return found ? total : null;
    };

    const getGroupedItems = () => {
        const groups = [];
        data.items.forEach((item, idx) => {
            const resolvedProductName = item.product_name || getProductIdentity(item.material_id, item.target_color, item.target_style);
            const groupKey = resolvedProductName 
                ? `${resolvedProductName}_${item.target_color}_${item.target_style}`
                : `manual_group`;

            let grp = groups.find(g => g.key === groupKey);
            if (!grp) {
                grp = {
                    key: groupKey,
                    product_name: resolvedProductName || null,
                    target_color: item.target_color || null,
                    target_style: item.target_style || null,
                    materials: []
                };
                groups.push(grp);
            }
            grp.materials.push({
                ...item,
                originalIdx: idx
            });
        });
        return groups;
    };

    const [isSubmitting, setIsSubmitting] = useState(false);

    const submitWithDraft = (isDraft) => {
        if (isSubmitting || processing) return;
        setIsSubmitting(true);

        transform((data) => ({
            ...data,
            is_draft: isDraft,
        }));
        
        const options = {
            onFinish: () => setIsSubmitting(false),
        };

        if (data.id) {
            put(route('po.dyeing-orders.update', data.id), options);
        } else {
            post(route('po.dyeing-orders.store'), options);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        submitWithDraft(false);
    };

    const cancelRoute = reprocessOrder ? route('po.dyeing-orders.show', reprocessOrder.id) : route('po.dyeing-orders.index');

    return (
        <>
            <AuthenticatedLayout>
            <Head title="Buat Proses Celup" />

            <div className="min-h-screen bg-white py-6 lg:py-8">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

                    <Link
                        href={cancelRoute}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali
                    </Link>

                    {/* Header */}
                    <div className="mb-6 flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-200">
                            <IconBeaker className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                {reprocessOrder ? 'Retur Bahan Cacat ke PT Celup' : 'Kirim Bahan ke PT Celup'}
                            </h1>
                            <p className="mt-0.5 text-sm text-slate-500">
                                {reprocessOrder ? 'Buat PO baru untuk proses ulang (reprocess) bahan yang di-reject.' : 'Satu order bisa mengirim banyak bahan & warna sekaligus.'}
                            </p>
                        </div>
                    </div>

                    {reject_receipt_item_id && (
                        <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4">
                            <div className="flex">
                                <div className="shrink-0 text-amber-500">
                                    <IconBeaker className="h-5 w-5" />
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-sm font-bold text-amber-800">Proses Ulang / Retur Hasil Celup Cacat</h3>
                                    <div className="mt-1 text-xs text-amber-700">
                                        <p>
                                            Order celup ini dibuat untuk mengirim kembali bahan yang cacat/ditolak dari penerimaan sebelumnya. 
                                            Stok warna asal (warna target sebelumnya) akan otomatis berkurang sebagai barang retur saat disimpan.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-6">
                        {/* ── Global Error Banner ── */}
                        {(errors.error || errors.items) && typeof errors.items === 'string' && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 shadow-sm mb-6">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500 text-white shadow">
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-rose-800">Gagal Menyimpan Data</h3>
                                        <p className="mt-1 text-sm text-rose-600">{errors.error || errors.items}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── Header Card ── */}
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-md">
                            <div className="h-1 rounded-t-2xl bg-gradient-to-r from-violet-400 to-purple-500" />
                            <div className="p-6 space-y-5">
                                <h3 className="text-lg font-bold text-slate-900">Detail Order Celup</h3>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <FormField label="No. PO Celup" error={errors.dyeing_number} required>
                                        <input
                                            type="text"
                                            value={defaultDyeingNumber || ''}
                                            className={inputClass}
                                            readOnly
                                            disabled
                                        />
                                    </FormField>

                                    <FormField label="Referensi PO Customer (Opsional)" error={errors.purchase_order_id}>
                                        <POAutocomplete
                                            activePos={activePos}
                                            value={data.purchase_order_id}
                                            onChange={(val) => setData('purchase_order_id', val)}
                                            placeholder="Cari nomor PO customer..."
                                        />
                                        {selectedOrder && (
                                            <div className="mt-2 flex items-center justify-between bg-violet-50/50 px-3 py-2 rounded-xl border border-violet-100/50">
                                                <span className="text-xs text-slate-500">
                                                    PO Buyer: <strong className="text-slate-700">{selectedOrder.po_number}</strong>
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowSpkModal(true)}
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 hover:text-violet-700 hover:underline transition-colors"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    Lihat SPK PO Buyer
                                                </button>
                                            </div>
                                        )}
                                    </FormField>

                                    <FormField label="Supplier" error={errors.supplier_id}>
                                        <div className="flex gap-2">
                                            <select value={data.supplier_id} onChange={e => setData('supplier_id', e.target.value)} className={`${inputClass} flex-1`}>
                                                <option value="">Pilih Supplier</option>
                                                {suppliers.map(s => (
                                                    <option key={s.id} value={s.id}>{s.name}</option>
                                                ))}
                                            </select>
                                            {canAdd && (
                                                <button type="button" onClick={() => setShowSupplierModal(true)} className="mt-1 flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-violet-600 transition-colors shadow-sm" title="Tambah Supplier">
                                                    <IconPlus className="h-5 w-5" />
                                                </button>
                                            )}
                                        </div>
                                    </FormField>

                                    <FormField label="Tanggal Kirim ke Celupan" error={errors.sent_date} required>
                                        <input type="date" value={data.sent_date} max={new Date().toISOString().slice(0, 10)} onChange={e => setData('sent_date', e.target.value)} className={inputClass} />
                                    </FormField>
                                </div>

                                <div className="flex items-center gap-2 mt-2 mb-4">
                                    <input 
                                        type="checkbox" 
                                        id="has_ppn"
                                        checked={data.has_ppn} 
                                        onChange={e => setData('has_ppn', e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                                    />
                                    <label htmlFor="has_ppn" className="text-sm font-semibold text-slate-700 cursor-pointer">
                                        Gunakan PPN 11% untuk PO ini
                                    </label>
                                </div>

                                <FormField label="Catatan" error={errors.note}>
                                    <textarea value={data.note || ''} onChange={e => setData('note', e.target.value)} rows="2" className={inputClass} placeholder="Keterangan tambahan..." />
                                </FormField>
                            </div>
                        </div>

                        {/* ── Warehouse Stock Alert Banner ── */}
                        {warehouseAlerts.length > 0 && (
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm backdrop-blur-sm">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md">
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                                        </svg>
                                    </div>
                                    <div className="space-y-1 flex-1">
                                        <h4 className="text-sm font-bold text-emerald-800">
                                            📦 Stok Bahan Jadi yang Tersedia di Gudang
                                        </h4>
                                        <p className="text-xs text-emerald-700">
                                            Ditemukan beberapa bahan jadi yang dibutuhkan untuk PO ini sudah tersedia di gudang. Anda mungkin tidak perlu melakukan pencelupan untuk bahan-bahan berikut:
                                        </p>
                                        <div className="mt-3 overflow-hidden rounded-xl border border-emerald-100 bg-white/80 shadow-inner">
                                            <table className="min-w-full divide-y divide-emerald-100">
                                                <thead className="bg-emerald-50/50 text-left text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                                                    <tr>
                                                        <th className="px-4 py-2">Nama Bahan</th>
                                                        <th className="px-4 py-2">Warna Jadi</th>
                                                        <th className="px-4 py-2">Style</th>
                                                        <th className="px-4 py-2 text-right">Stok Gudang</th>
                                                        <th className="px-4 py-2 text-right">Kebutuhan PO</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-emerald-50 text-xs text-emerald-950">
                                                    {warehouseAlerts.map((alert, idx) => (
                                                        <tr key={idx} className="hover:bg-emerald-50/30">
                                                            <td className="px-4 py-2.5 font-semibold">{alert.material_name}</td>
                                                            <td className="px-4 py-2.5"><span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">{alert.target_color}</span></td>
                                                            <td className="px-4 py-2.5 font-medium">{alert.target_style || '-'}</td>
                                                            <td className="px-4 py-2.5 text-right font-extrabold text-emerald-700">{Number(alert.qty_available).toLocaleString('id-ID')} {alert.unit}</td>
                                                            <td className="px-4 py-2.5 text-right font-medium text-slate-500">{Number(alert.qty_needed).toLocaleString('id-ID')} {alert.unit}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── Items List Grouped by Buyer PO Item/Product ── */}
                        <div className="space-y-6">
                            {errors.items && <p className="text-sm text-rose-600 font-semibold">{errors.items}</p>}

                            {getGroupedItems().map((group, grpIdx) => (
                                <div key={group.key} className="rounded-2xl border border-slate-200 bg-white shadow-md">
                                    <div className="h-1 rounded-t-2xl bg-gradient-to-r from-amber-400 to-orange-500" />
                                    <div className="p-6 space-y-5">
                                        {/* Group Header */}
                                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                            {group.product_name ? (
                                                <div>
                                                    <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                                                        <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 font-extrabold text-sm">
                                                            {grpIdx + 1}
                                                        </span>
                                                        {group.product_name}
                                                    </h3>
                                                    <div className="mt-1 flex flex-wrap gap-2">
                                                        <span className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-700">
                                                            Warna Tujuan: {group.target_color || 'RAW WHITE'}
                                                        </span>
                                                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                                                            Style: {group.target_style || '-'}
                                                        </span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div>
                                                    <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                                                        <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 font-extrabold text-sm">
                                                            +
                                                        </span>
                                                        Bahan Tambahan / Input Manual
                                                    </h3>
                                                    <p className="text-xs text-slate-400 mt-0.5">Bahan di luar kebutuhan SPK/PO buyer utama</p>
                                                </div>
                                            )}
                                            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg whitespace-nowrap">
                                                {group.materials.length} Bahan
                                            </span>
                                        </div>

                                        {/* Group Materials */}
                                        <div className="space-y-4">
                                            {group.materials.map((item, matIdx) => {
                                                const idx = item.originalIdx;
                                                const stockInfo = getAvailableStock(item.material_id, item.original_color, idx);
                                                return (
                                                    <div key={idx} className="relative rounded-xl border border-slate-200 bg-slate-50/50 p-5 space-y-4">
                                                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                                            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Bahan #{matIdx + 1}</span>
                                                            {data.items.length > 1 && (
                                                                <button type="button" onClick={() => removeItem(idx)} className="text-rose-500 hover:text-rose-700 transition-colors">
                                                                    <IconTrash className="h-4 w-4" />
                                                                </button>
                                                            )}
                                                        </div>

                                                        <div className="grid gap-4 sm:grid-cols-2">
                                                            <FormField label="Material" error={errors[`items.${idx}.material_id`]} required>
                                                                <div className="flex gap-2">
                                                                    <select value={item.material_id} disabled={item.is_from_po} onChange={e => updateItem(idx, 'material_id', e.target.value)} className={`${inputClass} flex-1`}>
                                                                        <option value="">Pilih Material</option>
                                                                        {materials.map(m => (
                                                                            <option key={m.id} value={m.id}>{m.name} {m.specification ? `(${m.specification})` : ''}</option>
                                                                        ))}
                                                                    </select>
                                                                    {!item.is_from_po && canAdd && (
                                                                        <button type="button" onClick={() => setShowMaterialModal(true)} className="mt-1 flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-violet-600 transition-colors shadow-sm">
                                                                            <IconPlus className="h-5 w-5" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </FormField>

                                                            <FormField label="Warna Asal (dari stok)" error={errors[`items.${idx}.original_color`]} required>
                                                                <input
                                                                    type="text"
                                                                    value={item.original_color}
                                                                    className={inputClass}
                                                                    disabled
                                                                    readOnly
                                                                />
                                                                {stockInfo && (
                                                                    <p className="mt-1 text-xs text-emerald-600 font-semibold">Stok: {Number(stockInfo.qty).toLocaleString('id-ID')} {stockInfo.unit}</p>
                                                                )}
                                                            </FormField>

                                                            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-12 gap-3">
                                                                <div className="sm:col-span-4">
                                                                    <FormField label="Warna Tujuan" error={errors[`items.${idx}.target_color`]} required>
                                                                        <Autocomplete
                                                                            suggestions={targetColorSuggestions}
                                                                            value={item.target_color}
                                                                            onChange={(val) => updateItem(idx, 'target_color', val)}
                                                                            placeholder="Misal: CHARCOAL BLACK"
                                                                            disabled={item.is_from_po}
                                                                        />
                                                                    </FormField>
                                                                </div>

                                                                <div className="sm:col-span-4">
                                                                    <FormField label="Kode Warna" error={errors[`items.${idx}.target_color_code`]}>
                                                                        <input
                                                                            type="text"
                                                                            value={item.target_color_code || ''}
                                                                            onChange={(e) => updateItem(idx, 'target_color_code', e.target.value)}
                                                                            placeholder="Misal: B20841"
                                                                            className={inputClass}
                                                                        />
                                                                    </FormField>
                                                                </div>

                                                                <div className="sm:col-span-4">
                                                                    <FormField label="Style Tujuan" error={errors[`items.${idx}.target_style`]}>
                                                                        <Autocomplete
                                                                            suggestions={targetStyleSuggestions}
                                                                            value={item.target_style || ''}
                                                                            onChange={(val) => updateItem(idx, 'target_style', val)}
                                                                            placeholder="Misal: Jog Kingsley 53"
                                                                            disabled={item.is_from_po}
                                                                        />
                                                                    </FormField>
                                                                </div>

                                                                <div className="sm:col-span-4">
                                                                    <FormField label="Qty Kirim" error={errors[`items.${idx}.qty_sent`]} required>
                                                                        <input type="number" step="0.01" min="0.01" value={item.qty_sent} onChange={e => updateItem(idx, 'qty_sent', e.target.value)} className={inputClass} placeholder="50" />
                                                                        {(() => {
                                                                            const spkQty = getSpkQtyNeeded(item.material_id, item.target_color, item.target_style);
                                                                            return spkQty !== null && (
                                                                                <div className="mt-1.5">
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => updateItem(idx, 'qty_sent', spkQty)}
                                                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 text-[10px] font-bold shadow-sm transition-all hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                                                                                        title="Klik untuk mengisi otomatis Qty Kirim"
                                                                                    >
                                                                                        ⚡ Gunakan Kebutuhan SPK ({Number(spkQty).toLocaleString('id-ID')} {item.unit})
                                                                                    </button>
                                                                                </div>
                                                                            );
                                                                        })()}
                                                                    </FormField>
                                                                </div>

                                                                <div className="sm:col-span-3">
                                                                    <FormField label="Satuan" error={errors[`items.${idx}.unit`]} required>
                                                                        <input type="text" value={item.unit} disabled className={`${inputClass} bg-slate-100 cursor-not-allowed`} />
                                                                    </FormField>
                                                                </div>

                                                                <div className="sm:col-span-5">
                                                                    <FormField label="Harga Celup / kg" error={errors[`items.${idx}.price_per_kg`]}>
                                                                        <div className="relative">
                                                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">Rp</span>
                                                                            <input
                                                                                type="number"
                                                                                min="0"
                                                                                value={item.price_per_kg || ''}
                                                                                onChange={e => updateItem(idx, 'price_per_kg', e.target.value)}
                                                                                className={`${inputClass} pl-8`}
                                                                                placeholder="0"
                                                                            />
                                                                        </div>
                                                                    </FormField>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Preview & Subtotal */}
                                                        <div className="flex flex-col gap-2">
                                                            {item.original_color && item.target_color && (
                                                                <div className="flex items-center gap-2 rounded-lg bg-violet-50 px-4 py-2 text-xs">
                                                                    <span className="font-semibold text-violet-700">{materials.find(m => m.id == item.material_id)?.name || '?'}</span>
                                                                    <span className="text-violet-400">·</span>
                                                                    <span className="text-slate-600">{item.original_color}</span>
                                                                    <IconArrowRight className="h-3 w-3 text-violet-400" />
                                                                    <span className="font-bold text-violet-700">
                                                                        {item.target_color} {item.target_style && item.target_style !== '-' ? `| ${item.target_style}` : ''}
                                                                    </span>
                                                                    {item.qty_sent && <><span className="text-violet-400">·</span><span className="font-extrabold text-violet-800">{Number(item.qty_sent).toLocaleString('id-ID')} {item.unit}</span></>}
                                                                </div>
                                                            )}
                                                            {item.price_per_kg && item.qty_sent && (
                                                                <div className="rounded-xl bg-indigo-50 px-4 py-3 w-full">
                                                                    <p className="text-[11px] font-semibold text-indigo-500 uppercase">Subtotal</p>
                                                                    <p className="text-lg font-extrabold text-indigo-700 tabular-nums">
                                                                        Rp {Number(item.price_per_kg * item.qty_sent).toLocaleString('id-ID')}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="flex justify-center">
                                <button type="button" onClick={addItem} className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 px-6 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 hover:border-indigo-400 transition-all">
                                    <IconPlus className="h-4 w-4" /> Tambah Bahan Lainnya
                                </button>
                            </div>
                        </div>

                        {/* Grand Total Summary */}
                        {(() => {
                            const grandTotal = data.items.reduce((sum, item) => {
                                const qty = parseFloat(item.qty_sent) || 0;
                                const price = parseFloat(item.price_per_kg) || 0;
                                return sum + (qty * price);
                            }, 0);

                            return grandTotal > 0 && (
                                <div className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 p-5 text-white mt-6 space-y-2">
                                    {data.has_ppn ? (
                                        <>
                                            <div className="flex justify-between items-center text-sm font-semibold text-white/80">
                                                <span>Subtotal</span>
                                                <span className="tabular-nums">Rp {grandTotal.toLocaleString('id-ID')}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm font-semibold text-white/80">
                                                <span>PPN (11%)</span>
                                                <span className="tabular-nums">Rp {Math.round(grandTotal * 0.11).toLocaleString('id-ID')}</span>
                                            </div>
                                            <div className="h-px bg-white/20 my-2" />
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm font-bold">Total Setelah PPN</span>
                                                <span className="text-3xl font-extrabold tabular-nums">
                                                    Rp {Math.round(grandTotal * 1.11).toLocaleString('id-ID')}
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <p className="text-sm font-semibold text-white/80">Total Keseluruhan</p>
                                            <p className="text-3xl font-extrabold tabular-nums">
                                                Rp {grandTotal.toLocaleString('id-ID')}
                                            </p>
                                        </>
                                    )}
                                </div>
                            );
                        })()}

                        {/* Submit */}
                        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-6">
                            <Link href={cancelRoute} className="w-full sm:w-auto text-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                                Batal
                            </Link>
                            <button type="button" onClick={() => submitWithDraft(true)} disabled={processing} className="w-full sm:w-auto rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 transition-colors disabled:opacity-50">
                                Simpan Draf
                            </button>
                            <button type="submit" disabled={processing} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5 disabled:opacity-50 transition-all">
                                {processing ? 'Menyimpan...' : (reprocessOrder ? 'Kirim Retur Celup' : 'Kirim PO Celup')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
        <AddSupplierModal show={showSupplierModal} onClose={() => setShowSupplierModal(false)} type="dyeing_partner" />
        <AddMaterialModal show={showMaterialModal} onClose={() => setShowMaterialModal(false)} />

        {/* SPK Viewer Modal */}
        <Modal show={showSpkModal} onClose={() => setShowSpkModal(false)} maxWidth="5xl">
            <div className="p-6 relative bg-slate-50 min-h-[500px]">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
                    <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                        📄 Surat Perintah Kerja (SPK) - {selectedOrder?.po_number}
                    </h2>
                    <button onClick={() => setShowSpkModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div className="max-h-[70vh] overflow-y-auto p-2 bg-white rounded-2xl border border-slate-200 shadow-inner">
                    {selectedSpkDoc ? (
                        <SuratPerintahKerja document={selectedSpkDoc} order={selectedOrder} />
                    ) : (
                        <div className="py-20 text-center text-slate-500">
                            Dokumen SPK tidak ditemukan untuk PO ini.
                        </div>
                    )}
                </div>
            </div>
        </Modal>
        </>
    );
}
