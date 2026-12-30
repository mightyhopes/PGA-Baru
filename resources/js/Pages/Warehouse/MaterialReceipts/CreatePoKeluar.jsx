import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import FormField, { inputClass, selectClass } from '@/Components/UI/FormField';
import { IconTruck, IconArrowLeft, IconSparkles, IconPlus } from '@/Components/UI/Icons';
import AddSupplierModal from '@/Components/Warehouse/Modals/AddSupplierModal';
import AddMaterialModal from '@/Components/Warehouse/Modals/AddMaterialModal';
import MaterialReceiptTabs from '@/Components/Warehouse/MaterialReceiptTabs';
import ConfirmActionModal from '@/Components/UI/ConfirmActionModal';
import Autocomplete from '@/Components/UI/Autocomplete';

function IconTrash({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
        </svg>
    );
}

export default function CreatePoKeluar({ materials, suppliers, activeOutgoingPos = [] }) {
    const { props } = usePage();
    const canAdd = ['super_admin', 'admin_gudang'].includes(props.auth.user.role);

    const { data, setData, post, processing, errors } = useForm({
        receipt_number: '',
        surat_jalan: '',
        received_type: 'po_keluar',
        receipt_date: new Date().toISOString().slice(0, 10),
        supplier_id: '',
        note: '',
        items: []
    });

    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showMaterialModal, setShowMaterialModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);



    const addItem = () => {
        setData('items', [...data.items, { material_id: '', color: 'RAW WHITE', style: '-', qty: '', unit: 'kg' }]);
    };

    const removeItem = (index) => {
        const newItems = [...data.items];
        newItems.splice(index, 1);
        setData('items', newItems);
    };

    const updateItem = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;
        setData('items', newItems);
    };

    const handlePoSelect = (val) => {
        if (!val) {
            setData({
                receipt_number: '',
                surat_jalan: '',
                received_type: 'po_keluar',
                receipt_date: data.receipt_date,
                supplier_id: '',
                note: data.note,
                items: [],
            });
            return;
        }

        // Simpan ke variabel lokal agar tidak stale di dalam callback async
        const currentDate = data.receipt_date;
        const currentNote = data.note;

        // Set receipt_number LANGSUNG agar input tetap update saat mengetik
        setData('receipt_number', val);

        // Hanya fetch jika PO yang diketik valid (ada di daftar)
        if (!activeOutgoingPos.includes(val)) {
            return;
        }

        // Fetch detail dari API
        axios.get(route('po.outgoing-orders.details', val))
            .then(res => {
                const order = res.data;
                setData({
                    receipt_number: val,
                    surat_jalan: data.surat_jalan, // keep current SJ
                    received_type: 'po_keluar',
                    receipt_date: currentDate,
                    supplier_id: String(order.supplier_id),
                    note: currentNote,
                    items: order.items.map(i => {
                        const material = materials.find(m => String(m.id) === String(i.material_id));
                        const isLogistic = material?.category === 'alat_kirim' && !material?.name?.toLowerCase().includes('tip end');
                        
                        const ordered = parseFloat(i.qty) || 0;
                        const previouslyReceived = parseFloat(i.received_qty) || 0;
                        const remaining = Math.max(0, ordered - previouslyReceived);

                        return {
                            material_id: String(i.material_id),
                            color: isLogistic ? (i.color_variant || '-') : (i.color_variant || 'RAW WHITE'),
                            style: [i.type_variant, i.size ? `${i.size} ${i.size_unit || ''}`.trim() : null].filter(Boolean).join(' ') || '-',
                            qty: remaining > 0 ? remaining : 0,
                            ordered_qty: ordered,
                            received_qty: previouslyReceived,
                            unit: i.unit || 'kg',
                            is_fully_received: remaining <= 0,
                        };
                    })
                    .filter(i => !i.is_fully_received) // hide fully received items from form
                });
            })
            .catch(err => {
                console.error('Gagal fetch PO:', err);
            });
    };

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const poParam = urlParams.get('po');
        if (poParam && activeOutgoingPos.includes(poParam)) {
            handlePoSelect(poParam);
        }
    }, [activeOutgoingPos]);
    const submit = (e) => {
        e.preventDefault();
        
        if (data.items.length === 0) {
            alert('Tidak ada item yang bisa diterima.');
            return;
        }

        let willComplete = false;
        let overLimit = false;

        data.items.forEach(item => {
            if (item.ordered_qty !== undefined && item.received_qty !== undefined) {
                const ordered = parseFloat(item.ordered_qty) || 0;
                const previouslyReceived = parseFloat(item.received_qty) || 0;
                const remaining = Math.max(0, ordered - previouslyReceived);
                const inputQty = parseFloat(item.qty) || 0;

                if (inputQty > remaining) {
                    overLimit = true;
                }
                
                // If this is the last remaining part
                if (Math.abs(inputQty - remaining) < 0.01) {
                    willComplete = true;
                }
            }
        });

        if (overLimit) {
            alert('Terdapat qty item yang melebihi sisa PO. Mohon periksa kembali.');
            return;
        }

        if (willComplete) {
            setShowConfirmModal(true);
            return;
        }

        executeSubmit();
    };

    const executeSubmit = () => {
        setShowConfirmModal(false);
        post(route('warehouse.material-receipts.store'), {
            preserveScroll: true,
            onError: (errs) => {
                const firstErrorKey = Object.keys(errs)[0];
                if (firstErrorKey) {
                    // Normalize array keys like items.0.qty to just find by id
                    const el = document.getElementById(firstErrorKey);
                    if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        el.focus({ preventScroll: true });
                    }
                }
            },
            onSuccess: () => {
                // Success is handled by backend redirect, but we can add success callback here if needed
            },
        });
    };

    return (
        <>
            <AuthenticatedLayout>
            <Head title="Penerimaan PO Keluar" />

            <div className="py-6 lg:py-8">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

                    {/* Back */}
                    <Link
                        href={route('warehouse.operations')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Pusat Operasional
                    </Link>

                    {/* Header */}
                    <div className="mb-6 flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-200">
                            <IconTruck className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                Input Bahan Gudang
                            </h1>
                            <p className="mt-0.5 text-sm text-slate-500">
                                Catat penerimaan bahan baku atau logistik yang bersumber dari PO Keluar.
                            </p>
                        </div>
                    </div>

                    <MaterialReceiptTabs />

                    {errors.message && (
                        <div className="mb-6 rounded-xl bg-rose-50 p-4 border border-rose-200">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-rose-400" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-sm font-medium text-rose-800">Terdapat Kesalahan</h3>
                                    <div className="mt-2 text-sm text-rose-700">
                                        <p>{errors.message}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Form Card */}
                    <form onSubmit={submit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="h-1 bg-gradient-to-r from-sky-400 to-blue-500" />

                        <div className="p-6 lg:p-8">
                            {/* Section: Informasi Transaksi */}
                            <div className="mb-6">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Informasi Transaksi</h2>
                                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                                    <FormField 
                                        label="Nomor PO Keluar" 
                                        error={errors.receipt_number || (data.receipt_number && !activeOutgoingPos.includes(data.receipt_number) ? 'Nomor PO tidak ditemukan atau tidak aktif' : null)} 
                                        required
                                    >
                                        <Autocomplete
                                            value={data.receipt_number}
                                            onChange={handlePoSelect}
                                            suggestions={activeOutgoingPos}
                                            placeholder="Pilih atau ketik Nomor PO Keluar..."
                                            className="w-full rounded-xl border-slate-200 shadow-sm focus:border-pga-blue focus:ring-pga-blue"
                                        />
                                    </FormField>

                                    <FormField label="Nomor Surat Jalan" error={errors.surat_jalan} required>
                                        <input
                                            id="surat_jalan"
                                            type="text"
                                            value={data.surat_jalan}
                                            onChange={(e) => setData('surat_jalan', e.target.value.toUpperCase())}
                                            className={inputClass}
                                            placeholder="Masukkan nomor surat jalan..."
                                        />
                                    </FormField>

                                    <FormField label="Tanggal Masuk" error={errors.receipt_date} required>
                                        <input
                                            id="receipt_date"
                                            type="date"
                                            value={data.receipt_date}
                                            onChange={(e) => setData('receipt_date', e.target.value)}
                                            className={inputClass}
                                        />
                                    </FormField>

                                    <div className="sm:col-span-2">
                                        <FormField label="Supplier" error={errors.supplier_id} required>
                                            <div className="flex gap-2">
                                                <div className="flex-1">
                                                    <select
                                                        id="supplier_id"
                                                        value={data.supplier_id}
                                                        onChange={(e) => setData('supplier_id', e.target.value)}
                                                        className={selectClass}
                                                        disabled
                                                    >
                                                        <option value="">Pilih Supplier</option>
                                                        {suppliers.map(s => (
                                                            <option key={s.id} value={s.id}>{s.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </FormField>
                                    </div>
                                    
                                    <div className="sm:col-span-2">
                                        <FormField label="Catatan (Opsional)" error={errors.note}>
                                            <textarea
                                                id="note"
                                                value={data.note}
                                                onChange={(e) => setData('note', e.target.value)}
                                                className={`${inputClass} min-h-[80px] resize-y`}
                                                placeholder="Tambahkan catatan jika ada..."
                                            />
                                        </FormField>
                                    </div>
                                </div>
                            </div>

                            <hr className="my-6 border-slate-100" />

                            {/* Section: Daftar Material */}
                            <div className="mb-2 flex items-center justify-between">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Daftar Item / Material</h2>
                                <button
                                    type="button"
                                    onClick={addItem}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 transition-colors hover:bg-indigo-100"
                                >
                                    <IconPlus className="h-3.5 w-3.5" />
                                    Tambah Manual
                                </button>
                            </div>
                            
                            <p className="text-xs text-slate-500 mb-4">
                                Data item di bawah ini otomatis terisi dari PO Keluar. Anda dapat menambah item manual atau menghapusnya jika ada yang tidak sesuai (misalnya parsial).
                            </p>

                            {typeof errors.items === 'string' && (
                                <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-600 border border-rose-100">
                                    {errors.items}
                                </div>
                            )}

                            <div className="space-y-4">
                                {data.items.map((item, index) => {
                                    const material = materials.find(m => String(m.id) === String(item.material_id));
                                    const isLogistic = material?.category === 'alat_kirim';
                                    const isTipEnd = material?.name?.toLowerCase().includes('tip end');
                                    const showColor = !isLogistic || isTipEnd;

                                    return (
                                    <div key={index} className="relative rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-all hover:bg-white hover:shadow-sm">
                                        <div className="absolute -left-2.5 -top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white shadow-sm ring-4 ring-white">
                                            {index + 1}
                                        </div>
                                        
                                        <button
                                            type="button"
                                            onClick={() => removeItem(index)}
                                            className="absolute right-3 top-3 text-slate-400 hover:text-rose-500 transition-colors"
                                            title="Hapus baris"
                                        >
                                            <IconTrash />
                                        </button>

                                        <div className="grid gap-4 sm:grid-cols-12 mt-2">
                                            <div className={showColor ? "sm:col-span-5" : "sm:col-span-8"}>
                                                <FormField label="Nama Material" error={errors[`items.${index}.material_id`]} required>
                                                    <div className="flex gap-2">
                                                        <div className="flex-1">
                                                            <select
                                                                id={`items.${index}.material_id`}
                                                                value={item.material_id}
                                                                onChange={(e) => updateItem(index, 'material_id', e.target.value)}
                                                                className={selectClass}
                                                            >
                                                                <option value="">Pilih Material...</option>
                                                                {materials.map(m => (
                                                                    <option key={m.id} value={m.id}>{m.name}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        {canAdd && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowMaterialModal(true)}
                                                                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:bg-slate-50 hover:text-indigo-600"
                                                                title="Tambah Material Baru"
                                                            >
                                                                <IconPlus className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </FormField>
                                            </div>

                                            {showColor && (
                                                <div className="sm:col-span-3">
                                                    <FormField label="Warna" error={errors[`items.${index}.color`]} required>
                                                        <input
                                                            type="text"
                                                            value={item.color}
                                                            onChange={(e) => updateItem(index, 'color', e.target.value.toUpperCase())}
                                                            className={inputClass}
                                                        />
                                                    </FormField>
                                                </div>
                                            )}
                                            
                                            <div className="sm:col-span-2">
                                                <FormField label="Size" error={errors[`items.${index}.style`]}>
                                                    <input
                                                        type="text"
                                                        value={item.style}
                                                        onChange={(e) => updateItem(index, 'style', e.target.value.toUpperCase())}
                                                        className={inputClass}
                                                        placeholder="-"
                                                    />
                                                </FormField>
                                            </div>

                                            {item.ordered_qty !== undefined && (
                                                <div className="sm:col-span-12 mt-1 mb-2">
                                                    <div className="flex items-center justify-between text-xs text-slate-500 bg-white/50 px-3 py-2 rounded-lg border border-slate-100">
                                                        <span><strong>PO:</strong> {item.ordered_qty} {item.unit}</span>
                                                        <span><strong>Diterima:</strong> <span className="text-emerald-600 font-semibold">{item.received_qty} {item.unit}</span></span>
                                                        <span><strong>Sisa:</strong> <span className="text-amber-600 font-semibold">{Math.max(0, item.ordered_qty - item.received_qty)} {item.unit}</span></span>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="sm:col-span-2">
                                                <FormField label="Kuantitas" error={errors[`items.${index}.qty`]} required>
                                                    <div className="relative">
                                                        <input
                                                            type="text" inputMode="decimal"
                                                            value={item.qty}
                                                            onChange={(e) => updateItem(index, 'qty', e.target.value.replace(/,/g, '.'))}
                                                            className={`${inputClass} pr-12`}
                                                            placeholder="0"
                                                        />
                                                        <div className="absolute inset-y-0 right-0 flex items-center pr-1">
                                                            <select
                                                                value={item.unit}
                                                                onChange={(e) => updateItem(index, 'unit', e.target.value)}
                                                                className="h-full rounded-lg border-none bg-transparent py-0 pl-2 pr-6 text-xs font-semibold text-slate-500 focus:ring-0"
                                                            >
                                                                <option value="kg">kg</option>
                                                                <option value="pcs">pcs</option>
                                                                <option value="roll">roll</option>
                                                                <option value="gram">gr</option>
                                                                <option value="meter">m</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                </FormField>
                                            </div>
                                        </div>
                                    </div>
                                    );
                                })}

                                {data.items.length === 0 && (
                                    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 py-12">
                                        <div className="rounded-full bg-slate-100 p-3 mb-3">
                                            <IconSparkles className="h-6 w-6 text-slate-400" />
                                        </div>
                                        <p className="text-sm font-semibold text-slate-600">Belum ada material yang ditambahkan</p>
                                        <p className="mt-1 text-xs text-slate-400">Pilih Nomor PO Keluar untuk mengisi otomatis, atau klik Tambah Manual.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer / Actions */}
                        <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-4 lg:px-8 flex items-center justify-end gap-3">
                            <Link
                                href={route('warehouse.operations')}
                                className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-100"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-slate-800 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {processing ? (
                                    <>
                                        <svg className="-ml-1 mr-2 h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Menyimpan...
                                    </>
                                ) : (
                                    'Terima Barang'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <AddSupplierModal show={showSupplierModal} onClose={() => setShowSupplierModal(false)} />
            <AddMaterialModal show={showMaterialModal} onClose={() => setShowMaterialModal(false)} />
            <ConfirmActionModal 
                isOpen={showConfirmModal}
                onClose={() => setShowConfirmModal(false)}
                onConfirm={executeSubmit}
                title="Konfirmasi Selesai PO"
                message="Qty yang Anda input akan menyelesaikan PO ini secara penuh. Lanjutkan?"
                actionText="Selesaikan PO"
                actionColor="indigo"
            />
            </AuthenticatedLayout>
        </>
    );
}
