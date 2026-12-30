import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import FormField, { inputClass } from '@/Components/UI/FormField';
import AddSupplierModal from '@/Components/Warehouse/Modals/AddSupplierModal';
import AddMaterialModal from '@/Components/Warehouse/Modals/AddMaterialModal';
import Autocomplete from '@/Components/UI/Autocomplete';
import ObjectAutocomplete from '@/Components/UI/ObjectAutocomplete';

/* ─── Icons ─── */
function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}
function IconPlus({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>);
}
function IconTrash({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>);
}

const UNIT_OPTIONS = ['kg', 'pcs', 'roll', 'box', 'pasang', 'meter', 'lusin', 'set'];
const SIZE_UNIT_OPTIONS = ['mm', 'cm', 'inch'];

export default function Edit({ order, suppliers, materials = [] }) {
    const { props } = usePage();
    const canAdd = ['super_admin', 'admin_po', 'admin_gudang'].includes(props.auth.user.role);

    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showMaterialModal, setShowMaterialModal] = useState(false);
    const [localErrors, setLocalErrors] = useState({});

    // Grouping logic to restore flat items into nested UI
    const buildInitialItems = () => {
        if (!order.items || order.items.length === 0) {
            return [{ input_type: 'bahan_baku', material_name: '', unit: 'kg', bahan_baku_variants: [{ color_variant: 'RAW WHITE', qty: '', price_per_unit: '' }], type_variant: '', color_groups: [{ color_variant: '', type_variant: '', sizes: [{ size: '', size_unit: 'cm', qty: '', price_per_unit: '' }] }] }];
        }

        const grouped = [];
        order.items.forEach(item => {
            // Determine category from material
            const materialObj = materials.find(m => m.name === item.material_name);
            const isBahanBaku = materialObj ? (materialObj.category === 'benang' || materialObj.name.toLowerCase().includes('benang') || materialObj.name.toLowerCase().includes('spandex') || materialObj.name.toLowerCase().includes('latex')) : (item.color_variant === 'RAW WHITE' || item.color_variant === 'RAW BLACK');
            
            if (isBahanBaku) {
                let existingBahan = grouped.find(g => g.input_type === 'bahan_baku' && g.material_name === (item.material_name || ''));
                if (!existingBahan) {
                    existingBahan = {
                        input_type: 'bahan_baku',
                        material_name: item.material_name || '',
                        unit: item.unit || 'kg',
                        bahan_baku_variants: [],
                        type_variant: '',
                        color_groups: []
                    };
                    grouped.push(existingBahan);
                }
                existingBahan.bahan_baku_variants.push({
                    color_variant: item.color_variant || 'RAW WHITE',
                    qty: item.qty,
                    price_per_unit: item.price_per_unit
                });
            } else {
                // Logistik
                let existingGroup = grouped.find(g => g.input_type === 'logistik' && g.material_name === item.material_name);
                if (!existingGroup) {
                    existingGroup = {
                        input_type: 'logistik',
                        material_name: item.material_name || '',
                        type_variant: '',
                        unit: item.unit || 'pcs',
                        color_groups: []
                    };
                    grouped.push(existingGroup);
                }

                let colorGroup = existingGroup.color_groups.find(cg => (cg.color_variant || '') === (item.color_variant || '') && (cg.type_variant || '') === (item.type_variant || ''));
                if (!colorGroup) {
                    colorGroup = {
                        color_variant: item.color_variant || '',
                        type_variant: item.type_variant || '',
                        sizes: []
                    };
                    existingGroup.color_groups.push(colorGroup);
                }

                colorGroup.sizes.push({
                    size: item.size || '',
                    size_unit: item.size_unit || 'cm',
                    qty: item.qty,
                    price_per_unit: item.price_per_unit
                });
            }
        });
        return grouped;
    };

    const { data, setData, put, processing, errors, transform } = useForm({
        supplier_id: order.supplier_id || '',
        order_date: order.order_date ? new Date(order.order_date).toISOString().slice(0, 10) : '',
        term_of_payment: order.term_of_payment || '',
        currency: order.currency || 'IDR',
        has_ppn: !!order.has_ppn,
        note: order.note || '',
        items: buildInitialItems(),
    });

    const getError = (path) => localErrors[path] || props.errors[path];
    const clearLocalError = (path) => {
        if (localErrors[path]) {
            const newErrors = { ...localErrors };
            delete newErrors[path];
            setLocalErrors(newErrors);
        }
    };

    const bahanBakuOptions = useMemo(() => {
        return materials.filter(m => m.category === 'benang' || m.name.toLowerCase().includes('benang') || m.name.toLowerCase().includes('spandex') || m.name.toLowerCase().includes('latex')).map(m => m.name);
    }, [materials]);

    const logistikOptions = useMemo(() => {
        return materials.filter(m => m.category === 'alat_kirim' || (!m.name.toLowerCase().includes('benang') && !m.name.toLowerCase().includes('spandex') && !m.name.toLowerCase().includes('latex'))).map(m => m.name);
    }, [materials]);

    const addItem = () => {
        setData('items', [...data.items, {
            input_type: 'bahan_baku',
            material_name: '',
            unit: 'kg',
            bahan_baku_variants: [{ color_variant: 'RAW WHITE', qty: '', price_per_unit: '' }],
            type_variant: '',
            color_groups: [{ color_variant: '', type_variant: '', sizes: [{ size: '', size_unit: 'cm', qty: '', price_per_unit: '' }] }]
        }]);
    };

    const removeItem = (index) => {
        if (data.items.length > 1) {
            const newItems = [...data.items];
            newItems.splice(index, 1);
            setData('items', newItems);
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;

        if (field === 'input_type') {
            const previousType = value === 'bahan_baku' ? 'logistik' : 'bahan_baku';
            // Cache current values
            newItems[index][`_${previousType}_cache`] = {
                material_name: newItems[index].material_name,
                unit: newItems[index].unit,
            };

            // Restore if cache exists
            if (newItems[index][`_${value}_cache`]) {
                newItems[index].material_name = newItems[index][`_${value}_cache`].material_name;
                newItems[index].unit = newItems[index][`_${value}_cache`].unit;
            } else {
                if (value === 'bahan_baku') {
                    newItems[index].unit = 'kg';
                    if (!newItems[index].bahan_baku_variants || newItems[index].bahan_baku_variants.length === 0) {
                        newItems[index].bahan_baku_variants = [{ color_variant: 'RAW WHITE', qty: '', price_per_unit: '' }];
                    }
                } else {
                    newItems[index].unit = 'pcs';
                }
                newItems[index].material_name = ''; 
            }
        }

        setData('items', newItems);
        clearLocalError(`items.${index}.${field}`);
    };

    const addColorGroup = (itemIndex) => {
        const newItems = [...data.items];
        const lastGroup = newItems[itemIndex].color_groups[newItems[itemIndex].color_groups.length - 1];
        const defaultTypeVariant = lastGroup ? lastGroup.type_variant : '';

        newItems[itemIndex].color_groups.push({
            color_variant: '',
            type_variant: defaultTypeVariant,
            sizes: [{ size: '', size_unit: 'cm', qty: '', price_per_unit: '' }]
        });
        setData('items', newItems);
    };

    const removeColorGroup = (itemIndex, gIdx) => {
        const newItems = [...data.items];
        newItems[itemIndex].color_groups.splice(gIdx, 1);
        setData('items', newItems);
    };

    const updateColorGroup = (itemIndex, gIdx, field, value) => {
        const newItems = [...data.items];
        newItems[itemIndex].color_groups[gIdx][field] = value;
        setData('items', newItems);
        clearLocalError(`items.${itemIndex}.color_groups.${gIdx}.${field}`);
    };

    const addSizeNested = (itemIndex, gIdx) => {
        const newItems = [...data.items];
        newItems[itemIndex].color_groups[gIdx].sizes.push({ size: '', size_unit: 'cm', qty: '', price_per_unit: '' });
        setData('items', newItems);
    };

    const removeSizeNested = (itemIndex, gIdx, szIdx) => {
        const newItems = [...data.items];
        newItems[itemIndex].color_groups[gIdx].sizes.splice(szIdx, 1);
        setData('items', newItems);
    };

    const updateSizeNested = (itemIndex, gIdx, szIdx, field, value) => {
        const newItems = [...data.items];
        const targetSizeObj = newItems[itemIndex].color_groups[gIdx].sizes[szIdx];

        if (field === 'p' || field === 'l' || field === 't') {
            const cleanedValue = value.replace(/,/g, '.');
            targetSizeObj[field] = cleanedValue;

            const pVal = (targetSizeObj.p !== undefined ? targetSizeObj.p : (targetSizeObj.size ? targetSizeObj.size.split(/\s*x\s*/i)[0] || '' : '')).trim();
            const lVal = (targetSizeObj.l !== undefined ? targetSizeObj.l : (targetSizeObj.size ? targetSizeObj.size.split(/\s*x\s*/i)[1] || '' : '')).trim();
            const tVal = (targetSizeObj.t !== undefined ? targetSizeObj.t : (targetSizeObj.size ? targetSizeObj.size.split(/\s*x\s*/i)[2] || '' : '')).trim();

            const parts = [pVal, lVal, tVal].filter(Boolean);
            targetSizeObj.size = parts.length > 0 ? parts.join(' x ') : '';
        } else {
            targetSizeObj[field] = value;
        }

        setData('items', newItems);
        clearLocalError(`items.${itemIndex}.color_groups.${gIdx}.sizes.${szIdx}.${field}`);
    };

    const calculateTotals = () => {
        let subtotal = 0;
        data.items.forEach(item => {
            if (item.input_type === 'bahan_baku') {
                (item.bahan_baku_variants || []).forEach(v => {
                    const q = parseFloat(v.qty) || 0;
                    const p = parseFloat(v.price_per_unit) || 0;
                    subtotal += (q * p);
                });
            } else {
                (item.color_groups || []).forEach(g => {
                    (g.sizes || []).forEach(sz => {
                        const q = parseFloat(sz.qty) || 0;
                        const p = parseFloat(sz.price_per_unit) || 0;
                        subtotal += (q * p);
                    });
                });
            }
        });

        const tax = data.has_ppn ? subtotal * 0.11 : 0;
        const grandTotal = subtotal + tax;
        return { subtotal, tax, grandTotal };
    };

    const { subtotal, tax, grandTotal } = calculateTotals();

    const formatCurrency = (amount) => {
        if (data.currency === 'USD') {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(amount);
        }
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
    };

    const validateForm = () => {
        const newErrors = {};

        if (!data.supplier_id) newErrors.supplier_id = 'Supplier wajib dipilih.';
        if (!data.order_date) newErrors.order_date = 'Tanggal PO wajib diisi.';

        data.items.forEach((item, idx) => {
            if (!item.material_name?.trim()) newErrors[`items.${idx}.material_name`] = 'Nama Material wajib diisi.';
            
            if (item.input_type === 'bahan_baku') {
                if (!item.unit) newErrors[`items.${idx}.unit`] = 'Satuan wajib dipilih.';
                (item.bahan_baku_variants || []).forEach((v, vIdx) => {
                    if (!v.color_variant) newErrors[`items.${idx}.bahan_baku_variants.${vIdx}.color_variant`] = 'Warna wajib dipilih.';
                    if (!v.qty || parseFloat(v.qty) <= 0) newErrors[`items.${idx}.bahan_baku_variants.${vIdx}.qty`] = 'Qty tidak valid.';
                    if (v.price_per_unit === '' || parseFloat(v.price_per_unit) < 0) newErrors[`items.${idx}.bahan_baku_variants.${vIdx}.price_per_unit`] = 'Harga tidak valid.';
                });
            } else {
                if (!item.unit) newErrors[`items.${idx}.unit`] = 'Satuan wajib dipilih.';
                const isTipEnd = (item.material_name || '').toLowerCase().includes('tip end');
                
                (item.color_groups || []).forEach((g, gIdx) => {
                    if (isTipEnd && !g.type_variant) {
                        newErrors[`items.${idx}.color_groups.${gIdx}.type_variant`] = 'Varian Besi/Plastik wajib dipilih untuk Tip End.';
                    }
                    if (isTipEnd && !g.color_variant?.trim()) {
                        newErrors[`items.${idx}.color_groups.${gIdx}.color_variant`] = 'Warna Tip End wajib diisi.';
                    }
                    
                    (g.sizes || []).forEach((sz, szIdx) => {
                        if (!sz.qty || parseFloat(sz.qty) <= 0) newErrors[`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.qty`] = 'Qty tidak valid.';
                        if (sz.price_per_unit === '' || parseFloat(sz.price_per_unit) < 0) newErrors[`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.price_per_unit`] = 'Harga tidak valid.';
                    });
                });
            }
        });

        setLocalErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getSplitItemsForPayload = () => {
        const flatItems = [];
        data.items.forEach((item) => {
            if (item.input_type === 'bahan_baku') {
                (item.bahan_baku_variants || []).forEach(v => {
                    flatItems.push({
                        material_name: item.material_name,
                        color_variant: v.color_variant,
                        qty: v.qty,
                        price_per_unit: v.price_per_unit,
                        unit: item.unit,
                    });
                });
            } else {
                (item.color_groups || []).forEach(g => {
                    (g.sizes || []).forEach(sz => {
                        flatItems.push({
                            material_name: item.material_name,
                            type_variant: g.type_variant,
                            color_variant: g.color_variant,
                            size: sz.size,
                            size_unit: sz.size ? sz.size_unit : null,
                            qty: sz.qty,
                            price_per_unit: sz.price_per_unit,
                            unit: item.unit,
                        });
                    });
                });
            }
        });
        return flatItems;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        transform((data) => ({
            ...data,
            items: getSplitItemsForPayload()
        }));

        put(route('po.outgoing-orders.update', order.id), {
            onError: (errs) => {
                setLocalErrors(errs);
            }
        });
    };

    return (
        <>
            <AuthenticatedLayout>
                <Head title={`Edit PO Supplier - ${order.order_number}`} />

                <PageContainer>
                    <Link
                        href={route('po.outgoing-orders.index')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Daftar PO Supplier
                    </Link>

                    <PageHeader
                        title={`Edit PO Supplier: ${order.order_number}`}
                        description="Perbarui dokumen PO Supplier."
                    />

                    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-md">
                            <div className="h-1 rounded-t-2xl bg-gradient-to-r from-blue-400 to-indigo-500" />
                            <div className="p-6 space-y-5">
                                <h3 className="text-lg font-bold text-slate-900 font-sans tracking-tight">Detail PO Supplier</h3>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <FormField label="No. PO Supplier" required>
                                        <input type="text" value={order.order_number} className={inputClass} readOnly disabled />
                                    </FormField>

                                    <FormField label="Supplier" required error={getError('supplier_id') || (data.supplier_id && !suppliers.find(s => s.id == data.supplier_id) ? 'Supplier tidak ditemukan atau tidak aktif' : null)}>
                                        <div className="flex gap-2">
                                            <div className="flex-1">
                                                <ObjectAutocomplete
                                                    value={data.supplier_id}
                                                    onChange={val => setData('supplier_id', val)}
                                                    options={suppliers}
                                                    displayKey="name"
                                                    valueKey="id"
                                                    placeholder="Pilih atau ketik Supplier..."
                                                    className="w-full rounded-xl border-slate-200 shadow-sm focus:border-pga-blue focus:ring-pga-blue"
                                                />
                                            </div>
                                            {canAdd && (
                                                <button type="button" onClick={() => setShowSupplierModal(true)} className="mt-1 flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 shadow-sm">
                                                    <IconPlus className="h-5 w-5" />
                                                </button>
                                            )}
                                        </div>
                                    </FormField>

                                    <FormField label="Tanggal PO" required error={getError('order_date')}>
                                        <input type="date" value={data.order_date} onChange={e => setData('order_date', e.target.value)} className={inputClass} />
                                    </FormField>

                                    <FormField label="Mata Uang" required error={getError('currency')}>
                                        <select value={data.currency} onChange={e => setData('currency', e.target.value)} className={inputClass}>
                                            <option value="IDR">IDR (Rupiah)</option>
                                            <option value="USD">USD (Dolar AS)</option>
                                        </select>
                                    </FormField>

                                    <FormField label="Term of Payment" error={getError('term_of_payment')}>
                                        <input type="text" placeholder="Contoh: COD, Net 30" value={data.term_of_payment} onChange={e => setData('term_of_payment', e.target.value)} className={inputClass} />
                                    </FormField>
                                </div>

                                <div className="flex items-center pt-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={data.has_ppn} onChange={e => setData('has_ppn', e.target.checked)} className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                        <span className="text-sm font-semibold text-slate-700">Gunakan PPN 11% untuk PO ini</span>
                                    </label>
                                </div>

                                <div className="mt-4">
                                    <FormField label="Catatan" error={getError('note')}>
                                        <textarea placeholder="Keterangan tambahan..." value={data.note} onChange={e => setData('note', e.target.value)} className={`${inputClass} min-h-[80px]`} />
                                    </FormField>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                                <div className="flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 font-extrabold text-sm">+</span>
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">Daftar Item / Material PO Supplier</h3>
                                    </div>
                                </div>
                            </div>

                            {getError('items') && typeof getError('items') === 'string' && (
                                <div className="mb-4 rounded-xl bg-rose-50 p-4 text-xs font-semibold text-rose-700 border border-rose-100">{getError('items')}</div>
                            )}

                            <div className="space-y-5">
                                {data.items.map((item, index) => {
                                    const isTipEnd = (item.material_name || '').toLowerCase().includes('tip end');
                                    const options = item.input_type === 'bahan_baku' ? bahanBakuOptions : logistikOptions;

                                    return (
                                    <div key={index} className="relative rounded-xl border border-slate-200 bg-slate-50/50 p-5 space-y-4 shadow-sm">
                                        <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                                            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">ITEM #{index + 1}</span>
                                            {data.items.length > 1 && (
                                                <button type="button" onClick={() => removeItem(index)} className="text-rose-500 hover:text-rose-750 transition-colors">
                                                    <IconTrash className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-start">
                                            <div className="lg:col-span-12 mb-2">
                                                <div className="flex flex-col sm:flex-row gap-4">
                                                    <label className={`flex items-center gap-3 cursor-pointer p-4 rounded-xl border transition-all flex-1 ${
                                                        item.input_type === 'bahan_baku'
                                                            ? 'border-indigo-500 bg-indigo-50/40 text-indigo-900 ring-2 ring-indigo-100'
                                                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                                                    }`}>
                                                        <input 
                                                            type="radio" 
                                                            checked={item.input_type === 'bahan_baku'} 
                                                            onChange={() => handleItemChange(index, 'input_type', 'bahan_baku')} 
                                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300" 
                                                        />
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-semibold">Input Bahan Baku (Raw Mat)</span>
                                                            <span className="text-xs text-slate-400 mt-0.5">Bahan baku mentah langsung dari Supplier</span>
                                                        </div>
                                                    </label>

                                                    <label className={`flex items-center gap-3 cursor-pointer p-4 rounded-xl border transition-all flex-1 ${
                                                        item.input_type === 'logistik'
                                                            ? 'border-indigo-500 bg-indigo-50/40 text-indigo-900 ring-2 ring-indigo-100'
                                                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                                                    }`}>
                                                        <input 
                                                            type="radio" 
                                                            checked={item.input_type === 'logistik'} 
                                                            onChange={() => handleItemChange(index, 'input_type', 'logistik')} 
                                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300" 
                                                        />
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-semibold">Input Logistik</span>
                                                            <span className="text-xs text-slate-400 mt-0.5">Karton, Tip End, Plastik, Lakban, dll</span>
                                                        </div>
                                                    </label>
                                                </div>
                                            </div>

                                            <div className="lg:col-span-8">
                                                <FormField label="Nama Material / Alat" required error={getError(`items.${index}.material_name`)}>
                                                    <div className="flex gap-2">
                                                        <div className="flex-1">
                                                            <Autocomplete value={item.material_name} onChange={val => handleItemChange(index, 'material_name', val)} suggestions={options} placeholder="Ketik nama material..." />
                                                        </div>
                                                        {canAdd && (
                                                            <button type="button" onClick={() => setShowMaterialModal(true)} className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 shadow-sm">
                                                                <IconPlus className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </FormField>
                                            </div>

                                            <div className="lg:col-span-4">
                                                <FormField label="Satuan" required error={getError(`items.${index}.unit`)}>
                                                    <select value={item.unit} onChange={e => handleItemChange(index, 'unit', e.target.value)} className={inputClass} disabled={item.input_type === 'bahan_baku'}>
                                                        {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
                                                    </select>
                                                </FormField>
                                            </div>

                                            {item.input_type === 'bahan_baku' ? (
                                                <div className="lg:col-span-12 mt-2 space-y-4 border-t border-slate-100 pt-4">
                                                    <div className="flex items-center justify-between">
                                                        <h4 className="text-sm font-bold text-slate-800">Variasi Benang (Bahan Baku)</h4>
                                                    </div>

                                                    <div className="hidden lg:grid grid-cols-12 gap-4 text-xs font-bold text-slate-400 uppercase px-1 mt-4 mb-2">
                                                        <div className="col-span-4">Warna Bahan *</div>
                                                        <div className="col-span-3">QTY *</div>
                                                        <div className="col-span-4">Harga Satuan *</div>
                                                    </div>

                                                    <div className="space-y-3">
                                                        {(item.bahan_baku_variants || []).map((v, vIdx) => (
                                                            <div key={vIdx} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                                                                <div className="lg:col-span-4 flex flex-col">
                                                                    <label className="lg:hidden text-xs font-bold text-slate-700 mb-1">Warna Bahan <span className="text-rose-500">*</span></label>
                                                                    <select value={v.color_variant} onChange={e => {
                                                                        const newItems = [...data.items];
                                                                        newItems[index].bahan_baku_variants[vIdx].color_variant = e.target.value;
                                                                        setData('items', newItems);
                                                                        clearLocalError(`items.${index}.bahan_baku_variants.${vIdx}.color_variant`);
                                                                    }} className={inputClass}>
                                                                        <option value="RAW WHITE">RAW WHITE</option>
                                                                        <option value="RAW BLACK">RAW BLACK</option>
                                                                    </select>
                                                                    {getError(`items.${index}.bahan_baku_variants.${vIdx}.color_variant`) && <span className="text-rose-500 text-xs mt-1">{getError(`items.${index}.bahan_baku_variants.${vIdx}.color_variant`)}</span>}
                                                                </div>
                                                                <div className="lg:col-span-3 flex flex-col">
                                                                    <label className="lg:hidden text-xs font-bold text-slate-700 mb-1">QTY <span className="text-rose-500">*</span></label>
                                                                    <input type="text" inputMode="decimal" placeholder="0" value={v.qty} onChange={e => {
                                                                        const newItems = [...data.items];
                                                                        newItems[index].bahan_baku_variants[vIdx].qty = e.target.value.replace(/,/g, '.');
                                                                        setData('items', newItems);
                                                                        clearLocalError(`items.${index}.bahan_baku_variants.${vIdx}.qty`);
                                                                    }} className={inputClass} />
                                                                    {getError(`items.${index}.bahan_baku_variants.${vIdx}.qty`) && <span className="text-rose-500 text-xs mt-1">{getError(`items.${index}.bahan_baku_variants.${vIdx}.qty`)}</span>}
                                                                </div>
                                                                <div className="lg:col-span-4 flex flex-col">
                                                                    <label className="lg:hidden text-xs font-bold text-slate-700 mb-1">Harga Satuan <span className="text-rose-500">*</span></label>
                                                                    <input type="text" inputMode="decimal" placeholder="0" value={v.price_per_unit} onChange={e => {
                                                                        const newItems = [...data.items];
                                                                        newItems[index].bahan_baku_variants[vIdx].price_per_unit = e.target.value.replace(/,/g, '.');
                                                                        setData('items', newItems);
                                                                        clearLocalError(`items.${index}.bahan_baku_variants.${vIdx}.price_per_unit`);
                                                                    }} className={inputClass} />
                                                                    {getError(`items.${index}.bahan_baku_variants.${vIdx}.price_per_unit`) && <span className="text-rose-500 text-xs mt-1">{getError(`items.${index}.bahan_baku_variants.${vIdx}.price_per_unit`)}</span>}
                                                                </div>
                                                                <div className="lg:col-span-1 flex items-center justify-start lg:justify-center pt-0 lg:pt-2">
                                                                    {item.bahan_baku_variants.length > 1 && (
                                                                        <button type="button" onClick={() => {
                                                                            const newItems = [...data.items];
                                                                            newItems[index].bahan_baku_variants.splice(vIdx, 1);
                                                                            setData('items', newItems);
                                                                        }} className="text-rose-400 hover:text-rose-600 transition-colors">
                                                                            <IconTrash className="h-4 w-4" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    
                                                    <div className="flex justify-start mt-3 px-1">
                                                        <button type="button" onClick={() => {
                                                            const newItems = [...data.items];
                                                            newItems[index].bahan_baku_variants = newItems[index].bahan_baku_variants || [];
                                                            newItems[index].bahan_baku_variants.push({ color_variant: 'RAW WHITE', qty: '', price_per_unit: '' });
                                                            setData('items', newItems);
                                                        }} className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
                                                            <IconPlus className="w-3.5 h-3.5" /> Tambah Variasi Warna
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>

                                                    
                                                    {/* Nested Variasi Warna & Ukuran */}
                                                    <div className="lg:col-span-12 mt-4 bg-white border border-slate-200 rounded-xl p-4">
                                                        <div className="flex items-center justify-between mb-4">
                                                            <label className="block text-sm font-bold text-slate-700">Variasi Warna & Ukuran</label>
                                                        </div>

                                                        {(item.color_groups || []).map((g, gIdx) => (
                                                            <div key={gIdx} className="p-4 mb-3 rounded-xl border border-slate-200 bg-slate-50 relative space-y-3 shadow-sm">
                                                                {item.color_groups.length > 1 && (
                                                                    <button type="button" onClick={() => removeColorGroup(index, gIdx)} className="absolute top-4 right-4 text-rose-400 hover:text-rose-600 transition-colors">
                                                                        <IconTrash className="h-4 w-4" />
                                                                    </button>
                                                                )}

                                                                {isTipEnd && (
                                                                    <div className="flex flex-col sm:flex-row gap-4 w-full">
                                                                        <div className="w-full sm:w-1/2">
                                                                            <FormField label={`Varian Besi/Plastik #${gIdx + 1}`} error={getError(`items.${index}.color_groups.${gIdx}.type_variant`)} required>
                                                                                <select value={g.type_variant || ''} onChange={e => updateColorGroup(index, gIdx, 'type_variant', e.target.value)} className={inputClass}>
                                                                                    <option value="">Pilih Varian...</option>
                                                                                    <option value="Besi">Besi</option>
                                                                                    <option value="Plastik">Plastik</option>
                                                                                </select>
                                                                            </FormField>
                                                                        </div>
                                                                        <div className="w-full sm:w-1/2">
                                                                            <FormField label={`Warna Tip End #${gIdx + 1}`} error={getError(`items.${index}.color_groups.${gIdx}.color_variant`)} required>
                                                                                <input type="text" value={g.color_variant} onChange={e => updateColorGroup(index, gIdx, 'color_variant', e.target.value)} className={inputClass} placeholder="Ketik warna..." />
                                                                            </FormField>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {(() => {
                                                                     const isKardus = (item.material_name || '').toLowerCase().includes('kardus') ||
                                                                                      (item.material_name || '').toLowerCase().includes('karton') ||
                                                                                      (item.material_name || '').toLowerCase().includes('box');
                                                                     return (
                                                                         <>
                                                                             <div className="grid grid-cols-12 gap-2 text-xs font-bold text-slate-400 uppercase px-1 mb-2">
                                                                                 <div className="col-span-5">
                                                                                     {isKardus ? 'Ukuran Kardus (P x L x T) - Opsional' : 'Ukuran (Size) - Opsional'}
                                                                                 </div>
                                                                                 <div className="col-span-3">Qty</div>
                                                                                 <div className="col-span-3">Harga Satuan</div>
                                                                                 <div className="col-span-1"></div>
                                                                             </div>

                                                                             {(g.sizes || []).map((sz, szIdx) => (
                                                                                 <div key={szIdx} className="grid grid-cols-12 gap-2 items-start mb-2">
                                                                                     <div className="col-span-5">
                                                                                         {isKardus ? (
                                                                                             <div className="flex w-full gap-1 items-center">
                                                                                                 <input
                                                                                                     type="text"
                                                                                                     inputMode="decimal"
                                                                                                     value={sz.p !== undefined ? sz.p : (sz.size ? sz.size.split(/\s*x\s*/i)[0] || '' : '')}
                                                                                                     onChange={e => updateSizeNested(index, gIdx, szIdx, 'p', e.target.value)}
                                                                                                     className={`${inputClass} flex-1 min-w-0 px-2 text-center`}
                                                                                                     placeholder="P"
                                                                                                     title="Panjang"
                                                                                                 />
                                                                                                 <span className="text-xs font-bold text-slate-400">x</span>
                                                                                                 <input
                                                                                                     type="text"
                                                                                                     inputMode="decimal"
                                                                                                     value={sz.l !== undefined ? sz.l : (sz.size ? sz.size.split(/\s*x\s*/i)[1] || '' : '')}
                                                                                                     onChange={e => updateSizeNested(index, gIdx, szIdx, 'l', e.target.value)}
                                                                                                     className={`${inputClass} flex-1 min-w-0 px-2 text-center`}
                                                                                                     placeholder="L"
                                                                                                     title="Lebar"
                                                                                                 />
                                                                                                 <span className="text-xs font-bold text-slate-400">x</span>
                                                                                                 <input
                                                                                                     type="text"
                                                                                                     inputMode="decimal"
                                                                                                     value={sz.t !== undefined ? sz.t : (sz.size ? sz.size.split(/\s*x\s*/i)[2] || '' : '')}
                                                                                                     onChange={e => updateSizeNested(index, gIdx, szIdx, 't', e.target.value)}
                                                                                                     className={`${inputClass} flex-1 min-w-0 px-2 text-center`}
                                                                                                     placeholder="T"
                                                                                                     title="Tinggi"
                                                                                                 />
                                                                                                 <select
                                                                                                     value={sz.size_unit}
                                                                                                     onChange={e => updateSizeNested(index, gIdx, szIdx, 'size_unit', e.target.value)}
                                                                                                     className={`${inputClass.replace('w-full', '')} w-20 shrink-0`}
                                                                                                 >
                                                                                                     {SIZE_UNIT_OPTIONS.map(su => <option key={su} value={su}>{su}</option>)}
                                                                                                 </select>
                                                                                             </div>
                                                                                         ) : (
                                                                                             <div className="flex w-full gap-1 items-start">
                                                                                                 <input type="text" inputMode="decimal" value={sz.size} onChange={e => updateSizeNested(index, gIdx, szIdx, 'size', e.target.value.replace(/,/g, '.'))} className={`${inputClass} flex-1 min-w-0`} placeholder="Angka Size" />
                                                                                                 <select value={sz.size_unit} onChange={e => updateSizeNested(index, gIdx, szIdx, 'size_unit', e.target.value)} className={`${inputClass.replace('w-full', '')} w-24 shrink-0`}>
                                                                                                     {SIZE_UNIT_OPTIONS.map(su => <option key={su} value={su}>{su}</option>)}
                                                                                                 </select>
                                                                                             </div>
                                                                                         )}
                                                                                     </div>
                                                                                     <div className="col-span-3">
                                                                                         <input type="text" inputMode="decimal" value={sz.qty} onChange={e => updateSizeNested(index, gIdx, szIdx, 'qty', e.target.value.replace(/,/g, '.'))} className={`${inputClass} w-full`} placeholder="0" />
                                                                                         {getError(`items.${index}.color_groups.${gIdx}.sizes.${szIdx}.qty`) && <div className="text-xs text-rose-500 mt-1">{getError(`items.${index}.color_groups.${gIdx}.sizes.${szIdx}.qty`)}</div>}
                                                                                     </div>
                                                                                     <div className="col-span-3">
                                                                                         <input type="text" inputMode="decimal" value={sz.price_per_unit} onChange={e => updateSizeNested(index, gIdx, szIdx, 'price_per_unit', e.target.value.replace(/,/g, '.'))} className={`${inputClass} w-full`} placeholder="0" />
                                                                                         {getError(`items.${index}.color_groups.${gIdx}.sizes.${szIdx}.price_per_unit`) && <div className="text-xs text-rose-500 mt-1">{getError(`items.${index}.color_groups.${gIdx}.sizes.${szIdx}.price_per_unit`)}</div>}
                                                                                     </div>
                                                                                     <div className="col-span-1 flex justify-center pt-2">
                                                                                         {g.sizes.length > 1 && (
                                                                                             <button type="button" onClick={() => removeSizeNested(index, gIdx, szIdx)} className="text-rose-400 hover:text-rose-600"><IconTrash className="h-4 w-4" /></button>
                                                                                         )}
                                                                                     </div>
                                                                                 </div>
                                                                             ))}

                                                                             <div className="flex justify-start mt-3">
                                                                                 <button type="button" onClick={() => addSizeNested(index, gIdx)} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
                                                                                     <IconPlus className="w-3.5 h-3.5" /> Tambah Size
                                                                                 </button>
                                                                             </div>
                                                                         </>
                                                                     );
                                                                 })()}
                                                             </div>
                                                         ))}
                                                        
                                                        {isTipEnd && (
                                                            <div className="flex justify-start mt-4 border-t border-slate-100 pt-4">
                                                                <button type="button" onClick={() => addColorGroup(index)} className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 px-3 py-2 rounded-lg shadow-sm transition-all hover:bg-indigo-50">
                                                                    <IconPlus className="w-4 h-4" /> Tambah Variasi (Besi/Plastik & Warna)
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )})}
                            </div>

                            <div className="mt-5">
                                <button type="button" onClick={addItem} className="inline-flex items-center gap-2 rounded-xl bg-white border-2 border-dashed border-slate-300 px-6 py-4 text-sm font-bold text-slate-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all w-full justify-center">
                                    <IconPlus className="h-5 w-5" />
                                    Tambah Item PO Supplier
                                </button>
                            </div>
                        </div>

                        {/* Summary & Submit */}
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-md overflow-hidden mt-8">
                            <div className="h-1 bg-emerald-500" />
                            <div className="p-6">
                                <div className="flex items-center gap-2 mb-6">
                                    <div className="bg-emerald-50 p-1.5 rounded-md">
                                        <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2-3 2z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6M9 11h6M13 15h2" /></svg>
                                    </div>
                                    <h3 className="text-base font-bold text-slate-900">Ringkasan Total</h3>
                                </div>
                                
                                <div className="space-y-4 text-sm">
                                    {(() => {
                                        const summaryItems = getSplitItemsForPayload().filter(item => item.material_name && parseFloat(item.qty) > 0 && parseFloat(item.price_per_unit) >= 0);
                                        if (summaryItems.length > 0) {
                                            return (
                                                <div className="mb-4 space-y-2 border-b border-slate-100 pb-5">
                                                    {summaryItems.map((sItem, sIdx) => {
                                                        const itemTotal = parseFloat(sItem.qty) * parseFloat(sItem.price_per_unit);
                                                        const itemName = [sItem.material_name, sItem.type_variant, sItem.color_variant, sItem.size ? `${sItem.size}${sItem.size_unit}` : ''].filter(Boolean).join(' - ');
                                                        return (
                                                            <div key={sIdx} className="flex flex-col sm:flex-row sm:justify-between sm:items-center text-xs bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 gap-2">
                                                                <div className="flex flex-col text-slate-600">
                                                                    <span className="font-bold text-slate-700 uppercase tracking-wide">{itemName}</span>
                                                                    <span className="text-[10px] text-slate-400 mt-0.5">{sItem.qty} {sItem.unit} &times; {formatCurrency(sItem.price_per_unit)}</span>
                                                                </div>
                                                                <span className="font-extrabold text-slate-800">{formatCurrency(itemTotal)}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        }
                                        return null;
                                    })()}

                                    <div className="px-1 space-y-3 pb-2">
                                        <div className="flex justify-between text-slate-600 font-medium"><span className="text-slate-500">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                                        <div className="flex justify-between text-slate-600 font-medium"><span className="text-slate-500">PPN (11%)</span><span className="text-amber-500">{formatCurrency(tax)}</span></div>
                                    </div>
                                    
                                    <div className="flex justify-between items-center text-lg font-bold text-white bg-indigo-500 p-5 rounded-xl shadow-md mt-4">
                                        <span>Grand Total</span><span>{formatCurrency(grandTotal)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6 mb-10">
                            <Link href={route('po.outgoing-orders.index')} className="w-full sm:w-auto rounded-xl px-6 py-3 text-center text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm">
                                Batal
                            </Link>
                            <button type="submit" disabled={processing} className="w-full sm:w-auto inline-flex justify-center items-center gap-2 rounded-xl bg-indigo-600 px-8 py-3 text-sm font-bold text-white shadow-md hover:bg-indigo-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all disabled:opacity-70">
                                {processing ? (
                                    <>
                                        <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Menyimpan...
                                    </>
                                ) : (
                                    'Simpan Perubahan'
                                )}
                            </button>
                        </div>
                    </form>
                </PageContainer>

                <AddSupplierModal isOpen={showSupplierModal} onClose={() => setShowSupplierModal(false)} />
                <AddMaterialModal isOpen={showMaterialModal} onClose={() => setShowMaterialModal(false)} />
            </AuthenticatedLayout>
        </>
    );
}
