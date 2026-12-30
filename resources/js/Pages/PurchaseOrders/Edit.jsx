import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import FormField, { inputClass } from '@/Components/UI/FormField';
import Autocomplete from '@/Components/UI/Autocomplete';
import ObjectAutocomplete from '@/Components/UI/ObjectAutocomplete';
import BuyerAutocomplete from '@/Components/UI/BuyerAutocomplete';
import AddBuyerModal from '@/Components/PO/Modals/AddBuyerModal';
import AddProductModal from '@/Components/PO/Modals/AddProductModal';
import AddMaterialModal from '@/Components/Warehouse/Modals/AddMaterialModal';
import Modal from '@/Components/Modal';
import axios from 'axios';

/* ─── Icons ─── */
function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
    );
}

function IconPlus({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    );
}

function IconTrash({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
        </svg>
    );
}

function IconPencil({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
        </svg>
    );
}

export default function Edit({ order, buyers, products, materials, colors, styles, stocks }) {
    const formatDate = (dateString) => {
        if (!dateString) return '';
        return dateString.split('T')[0];
    };

    const initialItems = (() => {
        if (!order.items?.length) {
            return [{ product_name: '', description: '', style: '', tip_end: '', qty: '', unit: 'yds', price_per_unit: '', color_groups: [{ color: '', qty_kg: '', sizes: [{ size_value: '', size_unit: 'cm', qty: '' }], material_groups: [{ material_id: '', details: [{ color: '', qty_needed: '', unit: 'kg' }] }] }] }];
        }

        // Group flat DB records by product attributes into a single item with multiple color_groups
        const grouped = [];
        order.items.forEach(i => {
            const productKey = [
                (i.product?.name || ''),
                (i.description || ''),
                (i.style || ''),
                (i.tip_end || ''),
                (i.unit || 'yds'),
                (i.price_per_unit || '')
            ].join('|||');

            // Build color_group from this DB record
            const colorGroup = {
                color: i.color || '',
                qty_kg: i.qty_kg || '',
                sizes: i.sizes?.length > 0 ? i.sizes.map(sz => {
                    let s_val = sz.size || '';
                    let s_unit = 'cm';
                    if (sz.size) {
                        const parts = sz.size.split(' ');
                        if (parts.length > 1 && ['cm', 'inch', 'mm'].includes(parts[parts.length - 1])) {
                            s_unit = parts.pop();
                            s_val = parts.join(' ');
                        }
                    }
                    return { size_value: s_val, size_unit: s_unit, qty: sz.qty, price_per_unit: sz.price_per_unit || '' };
                }) : [{ size_value: '', size_unit: 'cm', qty: i.qty }],
                material_groups: i.materials?.length > 0 ? i.materials.map(m => ({
                    material_id: m.material_id || '',
                    details: [{
                        color: m.color || '',
                        qty_needed: m.qty_needed || '',
                        unit: m.unit || 'kg'
                    }]
                })) : [{ material_id: '', details: [{ color: i.color || '', qty_needed: '', unit: 'kg' }] }]
            };

            // Find existing group with same product attributes
            const existing = grouped.find(g => g._key === productKey);
            if (existing) {
                existing.color_groups.push(colorGroup);
                // Recalculate total qty
                existing.qty = existing.color_groups.reduce((sum, cg) => {
                    return sum + (cg.sizes || []).reduce((s, sz) => s + (parseFloat(sz.qty) || 0), 0);
                }, 0) || '';
            } else {
                const totalQty = (colorGroup.sizes || []).reduce((s, sz) => s + (parseFloat(sz.qty) || 0), 0);
                let s_lebar_val = '';
                let s_lebar_unit = 'mm';
                if (i.size) {
                    const parts = i.size.split(' ');
                    if (parts.length > 1 && ['mm', 'cm', 'inch'].includes(parts[parts.length - 1])) {
                        s_lebar_unit = parts.pop();
                        s_lebar_val = parts.join(' ');
                    } else {
                        s_lebar_val = i.size;
                    }
                }

                grouped.push({
                    _key: productKey,
                    product_name: i.product?.name || '',
                    description: i.description || '',
                    style: i.style || '',
                    size_lebar_value: s_lebar_val,
                    size_lebar_unit: s_lebar_unit,
                    tip_end: i.tip_end || '',
                    qty: totalQty || i.qty || '',
                    unit: i.unit || 'yds',
                    price_per_unit: i.price_per_unit || '',
                    color_groups: [colorGroup]
                });
            }
        });

        // Remove the internal _key before returning
        return grouped.map(({ _key, ...rest }) => rest);
    })();

    const { data, setData, put, transform, processing, errors } = useForm({
        id: order.id,
        po_number: order.po_number,
        buyer_id: order.buyer_id || '',
        order_date: formatDate(order.order_date),
        delivery_date: formatDate(order.delivery_date),
        currency: order.currency || 'IDR',
        is_ppn: order.is_ppn ? true : false,
        is_draft: order.status === 'draft',
        note: order.note || '',
        delivery_to: order.delivery_to || '',
        items: initialItems,
    });

    const uniquePOColors = Array.from(new Set(
        data.items.flatMap(it => {
            if (it.color_groups?.length > 0) {
                return it.color_groups.map(g => (g.color || '').trim());
            }
            return [(it.color || '').trim()];
        }).filter(Boolean)
    ));

    const [showBuyerModal, setShowBuyerModal] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [showMaterialModal, setShowMaterialModal] = useState(false);
    const [showDiscrepancyModal, setShowDiscrepancyModal] = useState(false);
    const [discrepancies, setDiscrepancies] = useState([]);
    const [submitCallback, setSubmitCallback] = useState(null);

    const [step, setStep] = useState(1);

    const [localErrors, setLocalErrors] = useState({});

    const isInitialMount = useRef(true);

    useEffect(() => {
        if (errors && Object.keys(errors).length > 0) {
            const errorKeys = Object.keys(errors);

            // Check if any error is for step 1
            const hasStep1Error = errorKeys.some(key =>
                ['po_number', 'buyer_id', 'order_date', 'delivery_date', 'currency', 'note'].includes(key)
            );
            if (hasStep1Error) {
                setStep(1);
                return;
            }

            // Check if any error is for step 2 (starts with items.X.product_name, items.X.qty, items.X.unit, items.X.price_per_unit, items.X.sizes)
            const hasStep2Error = errorKeys.some(key => {
                if (!key.startsWith('items.')) return false;
                const parts = key.split('.');
                if (parts.includes('materials')) return false;
                return true;
            });
            if (hasStep2Error) {
                setStep(2);
                return;
            }

            // Check if any error is for step 3 (has 'materials' in it)
            const hasStep3Error = errorKeys.some(key => key.includes('.materials.'));
            if (hasStep3Error) {
                setStep(3);
                return;
            }
        }
    }, [errors]);

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        if (order.status !== 'draft' || processing) return;

        if (!data.po_number) return;

        const timeoutId = setTimeout(() => {
            const payload = {
                ...data,
                items: getSplitItemsForPayload(data.items)
            };

            axios.post(route('po.orders.autosave'), payload)
                .catch(err => {
                    console.error("Auto-save failed", err);
                });

        }, 2000);

        return () => clearTimeout(timeoutId);
    }, [data, order.status, processing]);

    const getError = (field) => {
        return localErrors[field] || errors[field];
    };

    const clearLocalError = (field) => {
        if (localErrors[field]) {
            setLocalErrors(prev => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    const [prevBuyersLength, setPrevBuyersLength] = useState(buyers.length);
    const selectedBuyer = buyers.find(b => b.id == data.buyer_id);

    const getBuyerAddressString = (buyer) => {
        if (!buyer) return '';
        return [
            buyer.company || buyer.name,
            buyer.address,
            buyer.phone ? `Telp: ${buyer.phone}` : ''
        ].filter(Boolean).join('\n');
    };

    const [isSameAddress, setIsSameAddress] = useState(
        !data.delivery_to || (selectedBuyer && data.delivery_to === getBuyerAddressString(selectedBuyer))
    );

    useEffect(() => {
        if (isSameAddress && selectedBuyer) {
            setData('delivery_to', getBuyerAddressString(selectedBuyer));
        }
    }, [selectedBuyer, isSameAddress]);

    useEffect(() => {
        if (buyers.length > prevBuyersLength) {
            const newBuyer = buyers.reduce((max, b) => b.id > max.id ? b : max, buyers[0]);
            if (newBuyer) {
                setData('buyer_id', newBuyer.id);
            }
        }
        setPrevBuyersLength(buyers.length);
    }, [buyers]);

    const addItem = () => {
        setData('items', [...data.items, {
            product_name: '',
            description: '',
            style: data.items[0]?.style || '',
            size_lebar_value: '',
            size_lebar_unit: 'mm',
            tip_end: '',
            unit: 'yds',
            price_per_unit: '',
            qty: '',
            color_groups: [{ color: '', qty_kg: '', sizes: [{ size_value: '', size_unit: 'cm', qty: '', price_per_unit: '' }], material_groups: [{ material_id: '', details: [{ color: '', qty_needed: '', unit: 'kg' }] }] }]
        }]);
    };

    const removeItem = (index) => {
        if (data.items.length <= 1) return;
        setData('items', data.items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const updated = [...data.items];
        updated[index] = { ...updated[index], [field]: value };
        if (field === 'style' && index === 0) {
            for (let i = 1; i < updated.length; i++) {
                updated[i].style = value;
            }
        }
        setData('items', updated);
        clearLocalError(`items.${index}.${field}`);
    };

    const addColorGroup = (itemIndex) => {
        const updated = [...data.items];
        const newGroups = [...(updated[itemIndex].color_groups || [])];
        newGroups.push({ color: '', qty_kg: '', sizes: [{ size_value: '', size_unit: 'cm', qty: '', price_per_unit: '' }], material_groups: [{ material_id: '', details: [{ color: '', qty_needed: '', unit: 'kg' }] }] });
        updated[itemIndex] = { ...updated[itemIndex], color_groups: newGroups };
        setData('items', updated);
    };

    const removeColorGroup = (itemIndex, groupIndex) => {
        const updated = [...data.items];
        if (!updated[itemIndex].color_groups || updated[itemIndex].color_groups.length <= 1) return;
        const newGroups = updated[itemIndex].color_groups.filter((_, i) => i !== groupIndex);

        let totalQty = 0;
        newGroups.forEach(g => {
            g.sizes.forEach(s => {
                totalQty += parseFloat(s.qty) || 0;
            });
        });
        updated[itemIndex] = { ...updated[itemIndex], color_groups: newGroups, qty: totalQty || '' };
        setData('items', updated);
    };

    const updateColorGroup = (itemIndex, groupIndex, field, value) => {
        const updated = [...data.items];
        const newGroups = [...updated[itemIndex].color_groups];
        newGroups[groupIndex] = { ...newGroups[groupIndex], [field]: value };

        // Also update color inside material groups
        if (field === 'color' && newGroups[groupIndex].material_groups) {
            newGroups[groupIndex].material_groups = newGroups[groupIndex].material_groups.map(mg => {
                const details = (mg.details || []).map(d => ({ ...d, color: (value || '').trim() }));
                return { ...mg, details };
            });
        }

        updated[itemIndex] = { ...updated[itemIndex], color_groups: newGroups };
        setData('items', updated);
        clearLocalError(`items.${itemIndex}.color_groups.${groupIndex}.${field}`);
    };

    const addSizeNested = (itemIndex, groupIndex) => {
        const updated = [...data.items];
        const newGroups = [...updated[itemIndex].color_groups];
        const newSizes = [...newGroups[groupIndex].sizes];
        newSizes.push({ size_value: '', size_unit: 'cm', qty: '', price_per_unit: '' });
        newGroups[groupIndex] = { ...newGroups[groupIndex], sizes: newSizes };
        updated[itemIndex] = { ...updated[itemIndex], color_groups: newGroups };
        setData('items', updated);
    };

    const removeSizeNested = (itemIndex, groupIndex, sizeIndex) => {
        const updated = [...data.items];
        const newGroups = [...updated[itemIndex].color_groups];
        if (!newGroups[groupIndex].sizes || newGroups[groupIndex].sizes.length <= 1) return;
        const newSizes = newGroups[groupIndex].sizes.filter((_, i) => i !== sizeIndex);
        newGroups[groupIndex] = { ...newGroups[groupIndex], sizes: newSizes };

        let totalQty = 0;
        newGroups.forEach(g => {
            g.sizes.forEach(s => {
                totalQty += parseFloat(s.qty) || 0;
            });
        });
        updated[itemIndex] = { ...updated[itemIndex], color_groups: newGroups, qty: totalQty || '' };
        setData('items', updated);
    };

    const updateSizeNested = (itemIndex, groupIndex, sizeIndex, field, value) => {
        const updated = [...data.items];
        const newGroups = [...updated[itemIndex].color_groups];
        const newSizes = [...newGroups[groupIndex].sizes];
        newSizes[sizeIndex] = { ...newSizes[sizeIndex], [field]: value };
        newGroups[groupIndex] = { ...newGroups[groupIndex], sizes: newSizes };

        let totalQty = 0;
        newGroups.forEach(g => {
            g.sizes.forEach(s => {
                totalQty += parseFloat(s.qty) || 0;
            });
        });
        updated[itemIndex] = { ...updated[itemIndex], color_groups: newGroups, qty: totalQty || '' };
        setData('items', updated);
        clearLocalError(`items.${itemIndex}.color_groups.${groupIndex}.sizes.${sizeIndex}.${field}`);
    };

    const addMaterialGroup = (itemIndex, gIdx) => {
        const updated = [...data.items];
        const newGroups = [...(updated[itemIndex].color_groups[gIdx].material_groups || [])];
        const defaultColor = updated[itemIndex].color_groups[gIdx].color || '';
        newGroups.push({ material_id: '', details: [{ color: defaultColor, qty_needed: '', unit: 'kg' }] });
        updated[itemIndex].color_groups[gIdx].material_groups = newGroups;
        setData('items', updated);
    };

    const removeMaterialGroup = (itemIndex, gIdx, groupIndex) => {
        const updated = [...data.items];
        const newGroups = updated[itemIndex].color_groups[gIdx].material_groups.filter((_, i) => i !== groupIndex);
        updated[itemIndex].color_groups[gIdx].material_groups = newGroups;
        setData('items', updated);
    };

    const updateMaterialGroup = (itemIndex, gIdx, groupIndex, field, value) => {
        const updated = [...data.items];
        const newGroups = [...updated[itemIndex].color_groups[gIdx].material_groups];
        newGroups[groupIndex] = { ...newGroups[groupIndex], [field]: value };
        updated[itemIndex].color_groups[gIdx].material_groups = newGroups;
        setData('items', updated);
        clearLocalError(`items.${itemIndex}.materials.${getFlatItemIndex(itemIndex, gIdx)}.materials.${groupIndex}.${field}`);
    };

    const updateMaterialDetail = (itemIndex, gIdx, groupIndex, field, value) => {
        const updated = [...data.items];
        const newGroups = [...updated[itemIndex].color_groups[gIdx].material_groups];
        const newDetails = [...newGroups[groupIndex].details];
        newDetails[0] = { ...newDetails[0], [field]: value };
        newGroups[groupIndex] = { ...newGroups[groupIndex], details: newDetails };
        updated[itemIndex].color_groups[gIdx].material_groups = newGroups;
        setData('items', updated);
        clearLocalError(`items.${itemIndex}.materials.${getFlatItemIndex(itemIndex, gIdx)}.materials.${groupIndex}.${field}`);
    };

    const getFlatItemIndex = (itemIdx, gIdx) => {
        let flatIdx = 0;
        for (let i = 0; i < itemIdx; i++) {
            flatIdx += data.items[i].color_groups?.length || 0;
        }
        return flatIdx + gIdx;
    };

    const totalAmount = data.items.reduce((sum, item) => {
        const isElasticPcs = (item.product_name || '').toLowerCase().includes('elastic') && item.unit === 'pcs';
        if (isElasticPcs) {
            let itemTotal = 0;
            (item.color_groups || []).forEach(g => {
                (g.sizes || []).forEach(sz => {
                    itemTotal += (parseFloat(sz.qty) || 0) * (parseFloat(sz.price_per_unit) || 0);
                });
            });
            return sum + itemTotal;
        }
        return sum + ((parseFloat(item.qty) || 0) * (parseFloat(item.price_per_unit) || 0));
    }, 0);
    const formatCurrency = (amount) => {
        if (data.currency === 'USD') {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount);
        }
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 4 }).format(amount);
    };

    const validateStep1 = () => {
        const newErrors = {};

        // Sanitization
        const poNumberSanitized = (data.po_number || '').trim();
        const noteSanitized = (data.note || '').trim();

        // Update data with sanitized values
        setData(prev => ({
            ...prev,
            po_number: poNumberSanitized,
            note: noteSanitized
        }));

        // Validation
        if (!poNumberSanitized) {
            newErrors.po_number = 'Nomor PO wajib diisi.';
        }
        if (!data.buyer_id) {
            newErrors.buyer_id = 'Buyer wajib dipilih.';
        }
        if (!data.order_date) {
            newErrors.order_date = 'Tanggal order wajib diisi.';
        }
        if (data.delivery_date && data.order_date) {
            if (new Date(data.delivery_date) < new Date(data.order_date)) {
                newErrors.delivery_date = 'Tanggal pengiriman tidak boleh lebih awal dari tanggal order.';
            }
        }

        setLocalErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = () => {
        const newErrors = {};

        // Sanitize and validate items
        const sanitizedItems = data.items.map((item, idx) => {
            const productNameSanitized = (item.product_name || '').trim();
            const descriptionSanitized = (item.description || '').trim();
            const styleSanitized = (item.style || '').trim();
            const tipEndSanitized = (item.tip_end || '').trim();
            const unitSanitized = (item.unit || '').trim();

            if (!productNameSanitized) {
                newErrors[`items.${idx}.product_name`] = 'Nama produk wajib diisi.';
            }
            if (item.qty === '' || item.qty === null || item.qty === undefined) {
                newErrors[`items.${idx}.qty`] = 'Quantity wajib diisi.';
            } else {
                const qtyNum = parseFloat(item.qty);
                if (isNaN(qtyNum) || qtyNum <= 0) {
                    newErrors[`items.${idx}.qty`] = 'Quantity harus berupa angka lebih dari 0.';
                }
            }
            if (!unitSanitized) {
                newErrors[`items.${idx}.unit`] = 'Satuan wajib dipilih.';
            }
            const isElasticPcs = (item.product_name || '').toLowerCase().includes('elastic') && item.unit === 'pcs';

            if (!isElasticPcs) {
                if (item.price_per_unit === '' || item.price_per_unit === null || item.price_per_unit === undefined) {
                    newErrors[`items.${idx}.price_per_unit`] = 'Harga unit wajib diisi.';
                } else {
                    const priceNum = parseFloat(item.price_per_unit);
                    if (isNaN(priceNum) || priceNum < 0) {
                        newErrors[`items.${idx}.price_per_unit`] = 'Harga unit tidak boleh negatif.';
                    }
                }
            }

            // Clean and validate color_groups
            let sanitizedGroups = item.color_groups || [];
            sanitizedGroups = sanitizedGroups.map((g, gIdx) => {
                const colorSanitized = (g.color || '').trim();
                if (!colorSanitized) {
                    newErrors[`items.${idx}.color_groups.${gIdx}.color`] = 'Warna wajib diisi.';
                }

                let sanitizedSizes = g.sizes || [];
                sanitizedSizes = sanitizedSizes.map((sz, szIdx) => {
                    const szVal = (sz.size_value || '').trim();
                    const szUnit = (sz.size_unit || 'cm').trim();

                    if (unitSanitized === 'pcs' && !szVal) {
                        newErrors[`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.size_value`] = 'Ukuran wajib diisi.';
                    }
                    if (sz.qty === '' || sz.qty === null || sz.qty === undefined) {
                        newErrors[`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.qty`] = 'Quantity wajib diisi.';
                    } else {
                        const szQtyNum = parseFloat(sz.qty);
                        if (isNaN(szQtyNum) || szQtyNum <= 0) {
                            newErrors[`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.qty`] = 'Quantity harus > 0.';
                        }
                    }
                    return { ...sz, size_value: szVal, size_unit: szUnit };
                });

                return { ...g, color: colorSanitized, sizes: sanitizedSizes };
            });

            return {
                ...item,
                product_name: productNameSanitized,
                description: descriptionSanitized,
                style: styleSanitized,
                tip_end: tipEndSanitized,
                unit: unitSanitized,
                color_groups: sanitizedGroups,
            };
        });

        // Update data with sanitized items
        setData(prev => ({
            ...prev,
            items: sanitizedItems
        }));

        setLocalErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getSplitItemsForPayload = (items) => {
        const flatItems = [];
        items.forEach((item) => {
            (item.color_groups || []).forEach((g, gIdx) => {
                const col = (g.color || '').trim();
                const groupSizes = g.sizes || [];
                const totalQty = groupSizes.reduce((sum, sz) => sum + (parseFloat(sz.qty) || 0), 0);

                const materialsFlat = (g.material_groups || []).map(mg => {
                    const detail = mg.details?.[0] || {};
                    return {
                        material_id: mg.material_id,
                        color: col, // sync material color with color group
                        qty_needed: detail.qty_needed,
                        unit: 'kg' // force unit to kg
                    };
                }).filter(m => m.material_id);

                flatItems.push({
                    product_name: item.product_name,
                    description: item.description,
                    style: item.style,
                    size: item.size_lebar_value ? `${item.size_lebar_value} ${item.size_lebar_unit}` : '',
                    tip_end: item.tip_end,
                    unit: item.unit,
                    price_per_unit: item.price_per_unit,
                    qty: totalQty,
                    // Target Konversi Kg per color group
                    qty_kg: g.qty_kg && g.qty_kg !== '' ? g.qty_kg : null,
                    color: col,
                    sizes: item.unit === 'pcs' ? groupSizes.map(sz => ({
                        size: `${sz.size_value} ${sz.size_unit}`.trim(),
                        qty: sz.qty,
                        price_per_unit: sz.price_per_unit
                    })) : [],
                    materials: materialsFlat
                });
            });
        });
        return flatItems;
    };

    const validateStep3 = () => {
        const newErrors = {};
        data.items.forEach((item, itemIdx) => {
            (item.color_groups || []).forEach((g, gIdx) => {
                const flatItemIdx = getFlatItemIndex(itemIdx, gIdx);
                const colorVal = (g.color || '').trim();
                if (!colorVal) {
                    newErrors[`items.${flatItemIdx}.color`] = 'Warna produksi wajib diisi.';
                }

                (g.material_groups || []).forEach((group, groupIdx) => {
                    const hasMaterial = !!group.material_id;
                    const detail = group.details?.[0] || {};
                    const hasQty = detail.qty_needed !== '' && detail.qty_needed !== null && detail.qty_needed !== undefined;

                    if (hasMaterial || hasQty) {
                        if (!hasMaterial) {
                            newErrors[`items.${itemIdx}.materials.${flatItemIdx}.materials.${groupIdx}.material_id`] = 'Material harus dipilih.';
                        }
                        if (!hasQty) {
                            newErrors[`items.${itemIdx}.materials.${flatItemIdx}.materials.${groupIdx}.qty_needed`] = 'Quantity harus diisi.';
                        } else {
                            const qtyNum = parseFloat(detail.qty_needed);
                            if (isNaN(qtyNum) || qtyNum <= 0) {
                                newErrors[`items.${itemIdx}.materials.${flatItemIdx}.materials.${groupIdx}.qty_needed`] = 'Quantity harus lebih dari 0.';
                            }
                        }
                    }
                });
            });
        });
        setLocalErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleStepNavigation = (targetStep) => {
        if (targetStep === step) return;

        // If going backward, always allow it
        if (targetStep < step) {
            setStep(targetStep);
            return;
        }

        // If going forward, validate sequentially
        if (step === 1) {
            if (validateStep1()) {
                setStep(2);
            }
        } else if (step === 2) {
            if (validateStep2()) {
                setStep(3);
            }
        }
    };

    const submitWithDraft = (isDraft) => {
        // Validate all steps before submitting
        if (!validateStep1()) {
            setStep(1);
            return;
        }
        if (!validateStep2()) {
            setStep(2);
            return;
        }
        if (!validateStep3()) {
            setStep(3);
            return;
        }

        // Check if there are discrepancies between sum of qty_needed and qty_kg (conversion)
        const foundDiscrepancies = [];
        data.items.forEach((item, itemIdx) => {
            (item.color_groups || []).forEach((g, gIdx) => {
                const targetConversion = parseFloat(g.qty_kg) || 0;
                if (targetConversion > 0) {
                    let sumQtyNeeded = 0;
                    (g.material_groups || []).forEach((group) => {
                        const detail = group.details?.[0] || {};
                        sumQtyNeeded += parseFloat(detail.qty_needed) || 0;
                    });

                    if (sumQtyNeeded > 0 && Math.abs(sumQtyNeeded - targetConversion) > 0.001) {
                        const matNames = (g.material_groups || []).map((group, groupIdx) => {
                            const mat = materials.find(m => m.id == group.material_id);
                            return mat ? `${mat.name} (${mat.specification || ''})` : `Material #${groupIdx + 1}`;
                        }).filter(Boolean).join(', ');

                        foundDiscrepancies.push({
                            product_name: item.product_name,
                            color: g.color || 'Tanpa Warna',
                            material_names: matNames,
                            total_qty_needed: sumQtyNeeded,
                            target_conversion: targetConversion,
                            diff_type: sumQtyNeeded < targetConversion ? 'less' : 'more'
                        });
                    }
                }
            });
        });

        const executeSubmit = () => {
            transform((data) => ({
                ...data,
                is_draft: isDraft,
                items: getSplitItemsForPayload(data.items)
            }));

            put(route('po.orders.update', order.id), { preserveScroll: true });
        };

        if (foundDiscrepancies.length > 0) {
            setDiscrepancies(foundDiscrepancies);
            setSubmitCallback(() => executeSubmit);
            setShowDiscrepancyModal(true);
        } else {
            executeSubmit();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        submitWithDraft(order.status === 'draft');
    };

    const stepLabels = [{ num: 1, label: 'Detail PO' }, { num: 2, label: 'Item Pesanan' }, { num: 3, label: 'Kebutuhan Produksi' }];

    return (
        <>
            <AuthenticatedLayout>
                <Head title={`Edit PO ${order.po_number}`} />

                <div className="py-6 lg:py-8">
                    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

                        <Link href={route('po.orders.show', order.id)} className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300">
                            <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Batal & Kembali
                        </Link>

                        <div className="mb-6 flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200">
                                <IconPencil className="h-6 w-6" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Edit PO: {order.po_number}</h1>
                                {order.status === 'revision' && (
                                    <p className="mt-1 text-sm font-bold text-rose-600">Perbaiki PO berdasarkan catatan atasan.</p>
                                )}
                            </div>
                        </div>

                        <div className="mb-8 flex items-center justify-center gap-2">
                            {stepLabels.map((s) => (
                                <button key={s.num} type="button" onClick={() => handleStepNavigation(s.num)} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${step === s.num ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:text-indigo-600'}`}>
                                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${step === s.num ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{s.num}</span>
                                    <span className="hidden sm:inline">{s.label}</span>
                                </button>
                            ))}
                        </div>

                        {errors.error && (
                            <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-600 shadow-sm">
                                ⚠️ {errors.error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            {step === 1 && (
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                                    <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
                                    <div className="p-6 space-y-5">
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <FormField label="No. PO" error={getError('po_number')} required>
                                                {['draft', 'revision'].includes(order.status) ? (
                                                    <input
                                                        type="text"
                                                        value={data.po_number}
                                                        onChange={e => { setData('po_number', e.target.value); clearLocalError('po_number'); }}
                                                        className={inputClass}
                                                        placeholder="Masukkan nomor PO customer..."
                                                    />
                                                ) : (
                                                    <input
                                                        type="text"
                                                        value={data.po_number}
                                                        className={inputClass}
                                                        readOnly
                                                        disabled
                                                    />
                                                )}
                                            </FormField>
                                            <FormField label="Buyer" error={getError('buyer_id')} required>
                                                <div className="flex items-start gap-2 mt-1">
                                                    <div className="flex-1">
                                                        <BuyerAutocomplete
                                                            buyers={buyers}
                                                            value={data.buyer_id}
                                                            onChange={(val) => { setData('buyer_id', val); clearLocalError('buyer_id'); }}
                                                            placeholder="Cari atau pilih buyer..."
                                                            className="!mt-0"
                                                        />
                                                    </div>
                                                    <button type="button" onClick={() => setShowBuyerModal(true)} className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm !mt-0" title="Tambah Buyer">
                                                        <IconPlus className="h-5 w-5" />
                                                    </button>
                                                </div>
                                            </FormField>

                                            {selectedBuyer && (
                                                <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/50 p-5 shadow-sm text-sm transition-all hover:bg-slate-50 hover:shadow">
                                                    <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Detail Informasi Klien</span>
                                                        </div>
                                                        {selectedBuyer.npwp && (
                                                            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">NPWP Tercatat</span>
                                                        )}
                                                    </div>
                                                    <div className="grid gap-4 sm:grid-cols-2">
                                                        <div>
                                                            <p className="text-xs text-slate-400 font-medium">Nama Perusahaan (PT)</p>
                                                            <p className="text-sm font-bold text-slate-800 mt-0.5">{selectedBuyer.company || '-'}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-slate-400 font-medium">Nama Kontak (CP)</p>
                                                            <p className="text-sm font-semibold text-slate-700 mt-0.5">{selectedBuyer.name}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-slate-400 font-medium">No. Telepon / HP</p>
                                                            <p className="text-sm font-semibold text-slate-700 mt-0.5">{selectedBuyer.phone || '-'}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-slate-400 font-medium">NPWP</p>
                                                            <p className="text-sm font-semibold font-mono text-slate-700 mt-0.5">{selectedBuyer.npwp || '-'}</p>
                                                        </div>
                                                        <div className="sm:col-span-2">
                                                            <p className="text-xs text-slate-400 font-medium">Alamat Lengkap</p>
                                                            <p className="text-sm font-medium text-slate-600 mt-0.5">{selectedBuyer.address || '-'}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            <FormField label="Tanggal Order" error={getError('order_date')} required><input type="date" value={data.order_date} onChange={e => { setData('order_date', e.target.value); clearLocalError('order_date'); }} className={inputClass} /></FormField>
                                            <FormField label="Tanggal Pengiriman" error={getError('delivery_date')}><input type="date" value={data.delivery_date} onChange={e => { setData('delivery_date', e.target.value); clearLocalError('delivery_date'); }} className={inputClass} min={data.order_date} /></FormField>

                                            <FormField label="Mata Uang" error={getError('currency')} required>
                                                <select value={data.currency} onChange={e => { setData('currency', e.target.value); clearLocalError('currency'); }} className={inputClass}>
                                                    <option value="IDR">IDR (Rupiah)</option>
                                                    <option value="USD">USD (Dolar AS)</option>
                                                </select>
                                            </FormField>

                                            <div className="flex items-center sm:mt-6">
                                                <label className="flex items-center gap-3 cursor-pointer select-none">
                                                    <input
                                                        type="checkbox"
                                                        checked={data.is_ppn}
                                                        onChange={e => setData('is_ppn', e.target.checked)}
                                                        className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 transition-all"
                                                    />
                                                    <span className="text-sm font-semibold text-slate-700">Hitung PPN 11% (Ditampilkan di Invoice)</span>
                                                </label>
                                            </div>
                                        </div>
                                        <div className="mb-4">
                                            <label className="flex items-center gap-3 cursor-pointer select-none">
                                                <input
                                                    type="checkbox"
                                                    checked={isSameAddress}
                                                    onChange={e => {
                                                        const checked = e.target.checked;
                                                        setIsSameAddress(checked);
                                                        if (checked) {
                                                            setData('delivery_to', getBuyerAddressString(selectedBuyer));
                                                        }
                                                    }}
                                                    className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 transition-all"
                                                />
                                                <span className="text-sm font-semibold text-slate-700">Alamat pengiriman sama dengan alamat Buyer</span>
                                            </label>
                                        </div>

                                        <FormField label="Delivery To" error={getError('delivery_to')}>
                                            <textarea 
                                                value={data.delivery_to} 
                                                onChange={e => { setData('delivery_to', e.target.value); clearLocalError('delivery_to'); }} 
                                                rows="3" 
                                                className={`${inputClass} ${isSameAddress ? 'bg-slate-100 cursor-not-allowed text-slate-500' : ''}`} 
                                                placeholder="Alamat pengiriman / Delivery To..." 
                                                disabled={isSameAddress}
                                            />
                                        </FormField>
                                        <FormField label="Catatan" error={getError('note')}><textarea value={data.note} onChange={e => { setData('note', e.target.value); clearLocalError('note'); }} rows="3" className={inputClass} placeholder="Catatan tambahan (opsional)..." /></FormField>
                                        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                                            <button type="button" onClick={() => handleStepNavigation(2)} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5">Lanjut ke Item Pesanan →</button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                                    <div className="h-1 bg-gradient-to-r from-indigo-400 to-violet-500" />
                                    <div className="p-6 space-y-5">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-lg font-bold text-slate-900">Item Pesanan</h3>
                                        </div>
                                        {data.items.map((item, idx) => {
                                            const isElasticPcs = (item.product_name || '').toLowerCase().includes('elastic') && item.unit === 'pcs';
                                            return (
                                                <div key={idx} className="relative rounded-xl border border-slate-200 bg-slate-50/50 p-5 space-y-4">
                                                    <div className="flex justify-between items-center"><span className="text-sm font-bold text-slate-700">Item #{idx + 1}</span>{data.items.length > 1 && <button type="button" onClick={() => removeItem(idx)} className="text-rose-500"><IconTrash className="h-4 w-4" /></button>}</div>
                                                    <div className="grid gap-4 sm:grid-cols-2">
                                                        <FormField label="Produk" error={getError(`items.${idx}.product_name`)} required>
                                                            <Autocomplete
                                                                value={item.product_name || ''}
                                                                onChange={val => updateItem(idx, 'product_name', val)}
                                                                suggestions={products.map(p => p.name)}
                                                                placeholder="Pilih atau ketik nama produk..."
                                                                className={inputClass}
                                                            />
                                                        </FormField>
                                                        <FormField label="Size Lebar" error={getError(`items.${idx}.size_lebar_value`)}>
                                                            <div className="flex w-full gap-2 items-start">
                                                                <input
                                                                    type={item.size_lebar_unit === 'inch' ? 'text' : 'number'}
                                                                    step={item.size_lebar_unit === 'inch' ? undefined : '0.01'}
                                                                    value={item.size_lebar_value || ''}
                                                                    onChange={e => updateItem(idx, 'size_lebar_value', e.target.value)}
                                                                    className={`${inputClass} flex-1 min-w-0`}
                                                                    placeholder="Lebar"
                                                                />
                                                                <select
                                                                    value={item.size_lebar_unit || 'mm'}
                                                                    onChange={e => updateItem(idx, 'size_lebar_unit', e.target.value)}
                                                                    className={`${inputClass} !w-20 shrink-0 flex-none`}
                                                                >
                                                                    <option value="mm">mm</option>
                                                                    <option value="cm">cm</option>
                                                                    <option value="inch">inch</option>
                                                                </select>
                                                            </div>
                                                        </FormField>
                                                        <FormField label="Style" error={getError(`items.${idx}.style`)}>
                                                            <Autocomplete
                                                                value={item.style || ''}
                                                                onChange={val => updateItem(idx, 'style', val)}
                                                                suggestions={styles || []}
                                                                placeholder={idx > 0 ? "Mengikuti style item pertama" : "Pilih / ketik style"}
                                                                className={`${inputClass} ${idx > 0 ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' : ''}`}
                                                                disabled={idx > 0}
                                                            />
                                                        </FormField>
                                                        <FormField label="Satuan" error={getError(`items.${idx}.unit`)} required>
                                                            <select value={item.unit} onChange={e => updateItem(idx, 'unit', e.target.value)} className={inputClass}>
                                                                <option value="yds">yds</option><option value="m">m</option><option value="pcs">pcs</option><option value="kg">kg</option>
                                                            </select>
                                                        </FormField>
                                                        <div className="sm:col-span-2">
                                                            <FormField label="Deskripsi" error={getError(`items.${idx}.description`)}>
                                                                <input type="text" value={item.description} onChange={e => updateItem(idx, 'description', e.target.value)} className={inputClass} placeholder="" />
                                                            </FormField>
                                                        </div>

                                                        <div className="sm:col-span-2 space-y-4 mt-2 mb-2 p-4 rounded-xl border border-indigo-100 bg-indigo-50/20">
                                                            <div className="flex items-center justify-between">
                                                                <label className="block text-sm font-bold text-slate-700">Variasi Warna & Ukuran</label>
                                                                <button type="button" onClick={() => addColorGroup(idx)} className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 px-2.5 py-1.5 rounded-lg shadow-sm transition-colors">
                                                                    <IconPlus className="w-3.5 h-3.5" /> Tambah Warna
                                                                </button>
                                                            </div>

                                                            {(item.color_groups || []).map((g, gIdx) => (
                                                                <div key={gIdx} className="p-4 rounded-xl border border-slate-200 bg-white relative space-y-3 shadow-sm">
                                                                    {item.color_groups.length > 1 && (
                                                                        <button type="button" onClick={() => removeColorGroup(idx, gIdx)} className="absolute top-4 right-4 text-rose-400 hover:text-rose-600 transition-colors">
                                                                            <IconTrash className="h-4 w-4" />
                                                                        </button>
                                                                    )}

                                                                    <div className="grid gap-3 sm:grid-cols-2">
                                                                        <FormField label={`Warna #${gIdx + 1}`} error={getError(`items.${idx}.color_groups.${gIdx}.color`)} required>
                                                                            <Autocomplete
                                                                                value={g.color || ''}
                                                                                onChange={val => updateColorGroup(idx, gIdx, 'color', val)}
                                                                                suggestions={colors}
                                                                                placeholder="Pilih / ketik warna"
                                                                                className={inputClass}
                                                                            />
                                                                        </FormField>

                                                                        {item.unit === 'pcs' && (
                                                                            <div className="flex items-end justify-end">
                                                                                <button type="button" onClick={() => addSizeNested(idx, gIdx)} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
                                                                                    <IconPlus className="w-3.5 h-3.5" /> Tambah Size
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    <div className="space-y-2.5 border-t border-slate-100 pt-3">
                                                                        <div className="grid grid-cols-12 gap-2 text-xs font-bold text-slate-400 uppercase px-1">
                                                                            {item.unit === 'pcs' && <div className={isElasticPcs ? 'col-span-4' : 'col-span-6'}>Ukuran (Size)</div>}
                                                                            <div className={item.unit === 'pcs' ? (isElasticPcs ? 'col-span-4' : 'col-span-5') : 'col-span-11'}>Qty ({item.unit})</div>
                                                                            {item.unit === 'pcs' && isElasticPcs && (
                                                                                <div className="col-span-3">Harga ({data.currency === 'IDR' ? 'Rp' : '$'})</div>
                                                                            )}
                                                                            <div className="col-span-1"></div>
                                                                        </div>

                                                                        {(g.sizes || []).map((sz, szIdx) => (
                                                                            <div key={szIdx} className="grid grid-cols-12 gap-2 items-start">
                                                                                {item.unit === 'pcs' && (
                                                                                    <div className={isElasticPcs ? 'col-span-4' : 'col-span-6'}>
                                                                                        <div className="flex w-full gap-1 items-start">
                                                                                            <input
                                                                                                type="number"
                                                                                                step="0.01"
                                                                                                value={sz.size_value}
                                                                                                onChange={e => updateSizeNested(idx, gIdx, szIdx, 'size_value', e.target.value)}
                                                                                                className={`${inputClass} flex-1 min-w-0 !py-1.5`}
                                                                                                placeholder="Size"
                                                                                            />
                                                                                            <select
                                                                                                value={sz.size_unit}
                                                                                                onChange={e => updateSizeNested(idx, gIdx, szIdx, 'size_unit', e.target.value)}
                                                                                                className={`${inputClass} !w-16 shrink-0 flex-none !py-1.5 !px-1`}
                                                                                            >
                                                                                                <option value="cm">cm</option>
                                                                                                <option value="inch">inch</option>
                                                                                                <option value="mm">mm</option>
                                                                                            </select>
                                                                                        </div>
                                                                                        {getError(`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.size_value`) && (
                                                                                            <p className="mt-1 text-[11px] text-rose-500">{getError(`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.size_value`)}</p>
                                                                                        )}
                                                                                    </div>
                                                                                )}
                                                                                <div className={item.unit === 'pcs' ? (isElasticPcs ? 'col-span-4' : 'col-span-5') : 'col-span-11'}>
                                                                                    <input
                                                                                        type="number"
                                                                                        step="0.01"
                                                                                        value={sz.qty}
                                                                                        onChange={e => updateSizeNested(idx, gIdx, szIdx, 'qty', e.target.value)}
                                                                                        className={`${inputClass} !py-1.5`}
                                                                                        placeholder="Qty"
                                                                                    />
                                                                                    {getError(`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.qty`) && (
                                                                                        <p className="mt-1 text-[11px] text-rose-500">{getError(`items.${idx}.color_groups.${gIdx}.sizes.${szIdx}.qty`)}</p>
                                                                                    )}
                                                                                </div>
                                                                                {item.unit === 'pcs' && isElasticPcs && (
                                                                                    <div className="col-span-3">
                                                                                        <input
                                                                                            type="number"
                                                                                            step={data.currency === 'IDR' ? "1" : "0.0001"}
                                                                                            value={sz.price_per_unit || ''}
                                                                                            onChange={e => updateSizeNested(idx, gIdx, szIdx, 'price_per_unit', e.target.value)}
                                                                                            className={`${inputClass} !py-1.5`}
                                                                                            placeholder="Harga"
                                                                                        />
                                                                                    </div>
                                                                                )}

                                                                                <div className="col-span-1 flex justify-center pt-1.5">
                                                                                    {g.sizes.length > 1 && (
                                                                                        <button type="button" onClick={() => removeSizeNested(idx, gIdx, szIdx)} className="text-rose-400 hover:text-rose-600 transition-colors">
                                                                                            <IconTrash className="w-4 h-4" />
                                                                                        </button>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>

                                                                    <div className="pt-3 border-t border-slate-100 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                                                                        <div className="flex-1 w-full sm:w-auto">
                                                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Target Konversi (Kg)</label>
                                                                            <div className="relative">
                                                                                <input
                                                                                    type="number"
                                                                                    step="0.01"
                                                                                    value={g.qty_kg}
                                                                                    onChange={e => updateColorGroup(idx, gIdx, 'qty_kg', e.target.value)}
                                                                                    className={`${inputClass} pr-10 !py-1.5`}
                                                                                    placeholder="Misal: 150"
                                                                                />
                                                                                <span className="absolute right-3 top-2 text-xs font-medium text-slate-400">kg</span>
                                                                            </div>
                                                                        </div>
                                                                        <div className="shrink-0 text-right">
                                                                            <p className="text-[10px] font-bold uppercase text-slate-500">Subtotal Qty Warna</p>
                                                                            <p className="text-sm font-extrabold text-indigo-600">
                                                                                {(g.sizes || []).reduce((sum, sz) => sum + (parseFloat(sz.qty) || 0), 0)} {item.unit}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>

                                                        <FormField label="Qty Total" error={getError(`items.${idx}.qty`)} required>
                                                            <input type="number" step="0.01" value={item.qty} className={`${inputClass} bg-slate-50 cursor-not-allowed font-bold text-indigo-700`} readOnly />
                                                        </FormField>

                                                        {(item.product_name || '').toLowerCase().includes('drawcord') && (
                                                            <FormField label="Tip End" error={getError(`items.${idx}.tip_end`)}>
                                                                <div className="flex items-start gap-2 mt-1">
                                                                    <div className="flex-1">
                                                                        <Autocomplete
                                                                            value={item.tip_end || ''}
                                                                            onChange={val => updateItem(idx, 'tip_end', val)}
                                                                            suggestions={['Plastic Clear 1,5 cm', 'Plastic Clear 2 cm', 'Open Metal', 'Closed Metal', 'Tanpa Tip end']}
                                                                            placeholder="Pilih atau ketik Tip End..."
                                                                            className="!mt-0"
                                                                        />
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const val = window.prompt('Masukkan Tip End baru:');
                                                                            if (val && val.trim() !== '') updateItem(idx, 'tip_end', val.trim());
                                                                        }}
                                                                        className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm !mt-0"
                                                                        title="Tambah Tip End"
                                                                    >
                                                                        <IconPlus className="h-5 w-5" />
                                                                    </button>
                                                                </div>
                                                            </FormField>
                                                        )}



                                                        {!isElasticPcs && (
                                                            <FormField label={`Harga per Unit (${data.currency === 'IDR' ? 'Rp' : '$'})`} error={getError(`items.${idx}.price_per_unit`)} required>
                                                                <input type="number" step={data.currency === 'IDR' ? "1" : "0.0001"} value={item.price_per_unit} onChange={e => updateItem(idx, 'price_per_unit', e.target.value)} className={inputClass} placeholder={data.currency === 'IDR' ? "500" : "1.50"} />
                                                            </FormField>
                                                        )}

                                                        <div className="flex items-end">
                                                            <div className="rounded-xl bg-indigo-50 px-4 py-3 w-full">
                                                                <p className="text-[11px] font-semibold text-indigo-500 uppercase">Subtotal</p>
                                                                <p className="text-lg font-extrabold text-indigo-700 tabular-nums">
                                                                    {formatCurrency(isElasticPcs ? (() => {
                                                                        let subtotal = 0;
                                                                        (item.color_groups || []).forEach(g => {
                                                                            (g.sizes || []).forEach(sz => {
                                                                                subtotal += (parseFloat(sz.qty) || 0) * (parseFloat(sz.price_per_unit) || 0);
                                                                            });
                                                                        });
                                                                        return subtotal;
                                                                    })() : (parseFloat(item.qty) || 0) * (parseFloat(item.price_per_unit) || 0))}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })}

                                        <div className="flex justify-center">
                                            <button type="button" onClick={addItem} className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 px-6 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 hover:border-indigo-400 transition-all">
                                                <IconPlus className="h-4 w-4" /> Tambah Item Lainnya
                                            </button>
                                        </div>

                                        <div className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 p-5 text-white"><p className="text-sm font-semibold">Total Keseluruhan</p><p className="text-3xl font-extrabold">{formatCurrency(totalAmount)}</p></div>
                                        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-2">
                                            <button type="button" onClick={() => handleStepNavigation(1)} className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">← Kembali</button>
                                            <button type="button" onClick={() => handleStepNavigation(3)} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5">Lanjut ke Kebutuhan Produksi →</button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                                    <div className="h-1 bg-gradient-to-r from-violet-400 to-purple-500" />
                                    <div className="p-6 space-y-5">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-lg font-bold text-slate-900">Kebutuhan Produksi</h3>
                                        </div>
                                        {data.items.map((item, itemIdx) => {
                                            const productName = item.product_name || `Item #${itemIdx + 1}`;
                                            const itemTotalQty = (item.color_groups || []).reduce((sum, g) => {
                                                return sum + (g.sizes || []).reduce((s, sz) => s + (parseFloat(sz.qty) || 0), 0);
                                            }, 0);
                                            const isElasticPcs = (item.product_name || '').toLowerCase().includes('elastic') && item.unit === 'pcs';
                                            return (
                                                <div key={itemIdx} className="mb-8 last:mb-0">
                                                    <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-2">
                                                        <h4 className="font-bold text-indigo-600">
                                                            Kebutuhan Produksi: {productName} {item.description ? `— ${item.description}` : ''} {item.style ? `— ${item.style}` : ''}
                                                        </h4>
                                                        <span className="text-xs font-semibold px-2 py-1 bg-indigo-50 text-indigo-700 rounded-lg">Total Qty: {itemTotalQty} {item.unit}</span>
                                                    </div>

                                                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-8">
                                                        {(item.color_groups || []).map((g, gIdx) => {
                                                            const flatItemIdx = getFlatItemIndex(itemIdx, gIdx);
                                                            const groupSizes = g.sizes || [];
                                                            const colorQty = groupSizes.reduce((sum, sz) => sum + (parseFloat(sz.qty) || 0), 0);
                                                            return (
                                                                <div key={gIdx} className={`space-y-4 ${gIdx > 0 ? 'border-t border-slate-200 pt-6' : ''}`}>
                                                                    <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                                                                        <div className="flex items-center justify-between">
                                                                            <FormField label="Warna Produksi" required>
                                                                                <input
                                                                                    type="text"
                                                                                    value={g.color || ''}
                                                                                    disabled
                                                                                    readOnly
                                                                                    className="w-full rounded-xl border-slate-200 bg-slate-100 text-slate-500 font-semibold cursor-not-allowed focus:border-slate-200 focus:ring-0"
                                                                                />
                                                                            </FormField>
                                                                            <span className="ml-3 mt-5 text-xs font-semibold px-2 py-1 bg-violet-50 text-violet-700 rounded-lg whitespace-nowrap">Qty: {colorQty} {item.unit}</span>
                                                                        </div>
                                                                    </div>

                                                                    <div className="space-y-4 pl-2 border-l-2 border-violet-200 ml-2">
                                                                        <div className="flex items-center justify-between pb-2">
                                                                            <label className="text-sm font-bold text-slate-800">Daftar Kebutuhan Bahan Baku / Material</label>
                                                                        </div>

                                                                        {g.material_groups?.map((group, groupIdx) => {
                                                                            const detail = group.details?.[0] || { color: g.color || '', qty_needed: '', unit: 'kg' };
                                                                            return (
                                                                                <div key={groupIdx} className="relative rounded-xl border border-slate-100 bg-slate-50/30 p-4 space-y-4">
                                                                                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                                                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Material #{groupIdx + 1}</span>
                                                                                        {g.material_groups.length > 1 && (
                                                                                            <button type="button" onClick={() => removeMaterialGroup(itemIdx, gIdx, groupIdx)} className="text-rose-500 hover:text-rose-700 transition-colors">
                                                                                                <IconTrash className="h-4 w-4" />
                                                                                            </button>
                                                                                        )}
                                                                                    </div>

                                                                                    <div className="grid gap-4 grid-cols-12">
                                                                                        <div className="col-span-12 md:col-span-6">
                                                                                            <FormField label="Pilih Material" error={getError(`items.${itemIdx}.materials.${flatItemIdx}.materials.${groupIdx}.material_id`)} required>
                                                                                                <div className="flex gap-2">
                                                                                                    <div className="flex-1">
                                                                                                        <ObjectAutocomplete
                                                                                                            value={group.material_id}
                                                                                                            onChange={val => updateMaterialGroup(itemIdx, gIdx, groupIdx, 'material_id', val)}
                                                                                                            options={materials.map(m => ({ id: m.id, display_name: `${m.name} ${m.specification ? `(${m.specification})` : ''}` }))}
                                                                                                            displayKey="display_name"
                                                                                                            valueKey="id"
                                                                                                            placeholder="Pilih / ketik material"
                                                                                                        />
                                                                                                    </div>
                                                                                                    <button type="button" onClick={() => setShowMaterialModal(true)} className="mt-1 flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-violet-600 transition-colors shadow-sm" title="Tambah Material Baru ke Master">
                                                                                                        <IconPlus className="h-5 w-5" />
                                                                                                    </button>
                                                                                                </div>
                                                                                            </FormField>
                                                                                        </div>

                                                                                        <div className="col-span-12 sm:col-span-6 md:col-span-3">
                                                                                            <FormField label="Qty Dibutuhkan" error={getError(`items.${itemIdx}.materials.${flatItemIdx}.materials.${groupIdx}.qty_needed`)} required>
                                                                                                <input type="number" step="0.01" value={detail.qty_needed} onChange={e => updateMaterialDetail(itemIdx, gIdx, groupIdx, 'qty_needed', e.target.value)} className={inputClass} placeholder="50" />
                                                                                                <div className="mt-1.5 flex flex-wrap gap-1">
                                                                                                    {g.qty_kg && (
                                                                                                        <button
                                                                                                            type="button"
                                                                                                            onClick={() => updateMaterialDetail(itemIdx, gIdx, groupIdx, 'qty_needed', g.qty_kg)}
                                                                                                            className="text-[10px] font-semibold bg-indigo-50/50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100 hover:bg-indigo-100 transition-colors"
                                                                                                        >
                                                                                                            Konversi: {g.qty_kg} kg
                                                                                                        </button>
                                                                                                    )}
                                                                                                    {colorQty > 0 && (
                                                                                                        <button
                                                                                                            type="button"
                                                                                                            onClick={() => updateMaterialDetail(itemIdx, gIdx, groupIdx, 'qty_needed', colorQty)}
                                                                                                            className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 hover:bg-slate-200 transition-colors"
                                                                                                        >
                                                                                                            Qty: {colorQty} {item.unit}
                                                                                                        </button>
                                                                                                    )}
                                                                                                </div>
                                                                                            </FormField>
                                                                                        </div>

                                                                                        <div className="col-span-12 sm:col-span-6 md:col-span-3">
                                                                                            <FormField label="Satuan" required>
                                                                                                <input
                                                                                                    type="text"
                                                                                                    value="kg"
                                                                                                    disabled
                                                                                                    readOnly
                                                                                                    className="w-full rounded-xl border border-slate-200 bg-slate-100 text-slate-500 font-semibold cursor-not-allowed focus:border-slate-200 focus:ring-0"
                                                                                                />
                                                                                            </FormField>
                                                                                        </div>
                                                                                    </div>

                                                                                    {group.material_id && detail.qty_needed && stocks && (() => {
                                                                                        const checkColor = g.color || 'RAW WHITE';
                                                                                        const stockInfo = stocks[group.material_id]?.[checkColor];
                                                                                        const available = stockInfo ? parseFloat(stockInfo.qty) : 0;
                                                                                        const needed = parseFloat(detail.qty_needed) || 0;
                                                                                        const shortage = needed - available;

                                                                                        if (shortage > 0) {
                                                                                            const isRawWhite = checkColor.toUpperCase() === 'RAW WHITE';
                                                                                            return (
                                                                                                <p className="mt-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-1.5 rounded border border-rose-200 leading-tight inline-block">
                                                                                                    ⚠️ Stok kurang! Sisa: {available} {stockInfo?.unit || 'kg'}. Kekurangan: {shortage.toFixed(2)} {stockInfo?.unit || 'kg'} {isRawWhite ? '(Perlu PO Pembelian)' : '(Perlu Celup)'}
                                                                                                </p>
                                                                                            );
                                                                                        }
                                                                                        return null;
                                                                                    })()}
                                                                                </div>
                                                                            );
                                                                        })}

                                                                        <button type="button" onClick={() => addMaterialGroup(itemIdx, gIdx)} className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700">
                                                                            <IconPlus className="h-4 w-4" /> Tambah Material
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-2 border-t border-slate-200 mt-6 pt-6">
                                            <button type="button" onClick={() => handleStepNavigation(2)} className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">← Kembali</button>
                                            <div className="flex flex-col sm:flex-row gap-3">
                                                <button type="button" onClick={() => submitWithDraft(true)} disabled={processing} className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-70 disabled:cursor-not-allowed">
                                                    Simpan sebagai Draft
                                                </button>
                                                <button type="button" onClick={() => submitWithDraft(false)} disabled={processing} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed">
                                                    {processing ? 'Menyimpan...' : 'Simpan & Kirim PO →'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            </AuthenticatedLayout>
            <AddBuyerModal show={showBuyerModal} onClose={() => setShowBuyerModal(false)} />
            <AddProductModal show={showProductModal} onClose={() => setShowProductModal(false)} />
            <AddMaterialModal show={showMaterialModal} onClose={() => setShowMaterialModal(false)} />

            {/* Discrepancy Confirmation Modal */}
            <Modal show={showDiscrepancyModal} onClose={() => setShowDiscrepancyModal(false)} maxWidth="lg">
                <div className="p-6 relative overflow-hidden bg-white">
                    {/* Background Glow */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-40 bg-amber-200 pointer-events-none"></div>

                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                                <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </span>
                            Peringatan Selisih Kebutuhan Bahan
                        </h2>
                        <button onClick={() => setShowDiscrepancyModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Body Content */}
                    <div className="py-4 space-y-4">
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Kuantitas bahan baku yang Anda input berbeda dari target konversi masing-masing warna:
                        </p>

                        <div className="bg-slate-50 border border-slate-200/60 rounded-xl overflow-hidden max-h-60 overflow-y-auto divide-y divide-slate-100">
                            {discrepancies.map((d, i) => (
                                <div key={i} className="p-4 flex flex-col gap-1 text-xs">
                                    <div className="flex items-center justify-between font-semibold text-slate-800">
                                        <span className="text-sm">{d.product_name}</span>
                                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 font-bold uppercase tracking-wider">{d.color}</span>
                                    </div>
                                    <div className="mt-1 text-slate-500 leading-relaxed">
                                        <span className="font-bold text-slate-700">Bahan:</span> {d.material_names}
                                    </div>
                                    <div className="text-slate-500">
                                        <span className="font-bold text-slate-700">Total Kebutuhan:</span> <span className="font-extrabold text-amber-700">{d.total_qty_needed} kg</span>
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                        {d.diff_type === 'less' ? 'Kurang dari' : 'Lebih dari'} target konversi: <span className="font-semibold text-slate-500">{d.target_conversion} kg</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-amber-50 border border-amber-200/50 p-4 rounded-xl text-xs text-amber-800 leading-relaxed">
                            <strong>Catatan:</strong> Perbedaan kuantitas bahan baku ini dapat memengaruhi keakuratan stok gudang. Apakah Anda yakin ingin melanjutkan dan menyimpan data ini?
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-end">
                        <button
                            type="button"
                            onClick={() => setShowDiscrepancyModal(false)}
                            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            Kembali & Ubah
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setShowDiscrepancyModal(false);
                                if (submitCallback) submitCallback();
                            }}
                            className="px-5 py-2.5 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 shadow-md shadow-amber-100 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                            Ya, Simpan & Lanjutkan
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}
