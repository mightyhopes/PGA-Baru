import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import FormField, { inputClass, selectClass } from '@/Components/UI/FormField';
import { IconTruck, IconArrowLeft, IconSparkles, IconPlus } from '@/Components/UI/Icons';
import AddSupplierModal from '@/Components/Warehouse/Modals/AddSupplierModal';
import AddMaterialModal from '@/Components/Warehouse/Modals/AddMaterialModal';
import MaterialReceiptTabs from '@/Components/Warehouse/MaterialReceiptTabs';
import Autocomplete from '@/Components/UI/Autocomplete';
import ObjectAutocomplete from '@/Components/UI/ObjectAutocomplete';
function IconTrash({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
        </svg>
    );
}

export default function Create({ materials, uniqueColors = [], uniqueStyles = [], suppliers, defaultNumber, activePos = [], activeOutgoingPos = [] }) {
    const { props } = usePage();
    const canAdd = ['super_admin', 'admin_gudang'].includes(props.auth.user.role);

    const { data, setData, post, processing, errors } = useForm({
        receipt_number: '',
        surat_jalan: '',
        received_type: 'raw_white',
        receipt_date: new Date().toISOString().slice(0, 10),
        supplier_id: '',
        note: '',
        items: [
            { material_id: '', color: 'RAW WHITE', style: '', qty: '', unit: 'kg' }
        ]
    });

    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showMaterialModal, setShowMaterialModal] = useState(false);

    const submit = (e) => {
        e.preventDefault();

        if (data.items.length === 0) {
            alert('Tidak ada item yang bisa diterima.');
            return;
        }

        post(route('warehouse.material-receipts.store'), {
            preserveScroll: true,
            onError: (errs) => {
                const firstErrorKey = Object.keys(errs)[0];
                if (firstErrorKey) {
                    const el = document.getElementById(firstErrorKey);
                    if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        el.focus({ preventScroll: true });
                    }
                }
            }
        });
    };

    const addItem = () => {
        const defaultColor = data.received_type === 'raw_white' ? 'RAW WHITE' : data.received_type === 'raw_black' ? 'RAW BLACK' : '';
        const defaultStyle = (data.received_type === 'raw_white' || data.received_type === 'raw_black') ? '-' : '';
        setData('items', [...data.items, { material_id: '', color: defaultColor, style: defaultStyle, qty: '', unit: 'kg' }]);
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

    // Filter suppliers dynamically based on selected receipt scenario
    const filteredSuppliers = suppliers.filter(
        (supplier) => {
            if (data.received_type === 'raw_white' || data.received_type === 'raw_black') return supplier.type === 'supplier';
            if (data.received_type === 'stock_celup') return supplier.type === 'dyeing_partner';
            return true; // For po_keluar, show all or let it auto-fill
        }
    );

    return (
        <>
            <AuthenticatedLayout>
            <Head title="Input Bahan Masuk" />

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
                                Catat penerimaan bahan baku mentah atau beli jadi berwarna.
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
                        {/* Gradient top bar */}
                        <div className="h-1 bg-gradient-to-r from-sky-400 to-blue-500" />

                        <div className="p-6 lg:p-8">
                            {/* Section: Informasi Transaksi */}
                            <div className="mb-6">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Informasi Transaksi</h2>
                                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <FormField label="Kategori Bahan Baku" required>
                                            <div className="flex flex-col sm:flex-row gap-4 mt-1">
                                                {/* Raw Material Category Option */}
                                                <label className={`flex items-start gap-3 cursor-pointer p-4 rounded-xl border transition-all flex-1 ${
                                                    (data.received_type === 'raw_white' || data.received_type === 'raw_black')
                                                        ? 'border-blue-500 bg-blue-50/40 text-blue-900 ring-2 ring-blue-100'
                                                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 text-slate-700'
                                                }`}>
                                                    <input
                                                        type="radio"
                                                        name="main_category"
                                                        checked={data.received_type === 'raw_white' || data.received_type === 'raw_black'}
                                                        onChange={() => {
                                                            setData((prev) => ({
                                                                ...prev,
                                                                received_type: 'raw_white',
                                                                receipt_number: '',
                                                                surat_jalan: '',
                                                                supplier_id: '',
                                                                items: prev.items.map((item) => ({
                                                                    ...item,
                                                                    color: 'RAW WHITE',
                                                                    style: '-'
                                                                }))
                                                            }));
                                                        }}
                                                        className="mt-1 text-pga-blue focus:ring-pga-blue border-slate-300"
                                                    />
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-semibold">Raw Material</span>
                                                        <span className="text-xs text-slate-400 mt-0.5">Bahan baku mentah langsung dari Supplier</span>
                                                    </div>
                                                </label>

                                                <label className={`flex items-start gap-3 cursor-pointer p-4 rounded-xl border transition-all flex-1 ${
                                                    data.received_type === 'logistik'
                                                        ? 'border-blue-500 bg-blue-50/40 text-blue-900 ring-2 ring-blue-100'
                                                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 text-slate-700'
                                                }`}>
                                                    <input
                                                        type="radio"
                                                        name="main_category"
                                                        checked={data.received_type === 'logistik'}
                                                        onChange={() => {
                                                            setData((prev) => ({
                                                                ...prev,
                                                                received_type: 'logistik',
                                                                receipt_number: '',
                                                                surat_jalan: '',
                                                                supplier_id: '',
                                                                items: prev.items.map((item) => ({
                                                                    ...item,
                                                                    color: '-',
                                                                    style: '-'
                                                                }))
                                                            }));
                                                        }}
                                                        className="mt-1 text-pga-blue focus:ring-pga-blue border-slate-300"
                                                    />
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-semibold">Input Logistik</span>
                                                        <span className="text-xs text-slate-400 mt-0.5">Karton, Tip End, Plastik, Lakban, dll</span>
                                                    </div>
                                                </label>
                                            </div>
                                        </FormField>
                                    </div>

                                    <FormField label="No PO / Referensi" error={errors.receipt_number}>
                                        <input
                                            id="receipt_number"
                                            type="text"
                                            value={data.receipt_number}
                                            onChange={(e) => setData('receipt_number', e.target.value.toUpperCase())}
                                            className={inputClass}
                                            placeholder="Kosongkan jika tidak ada, sistem akan membuat otomatis"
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
                                            max={new Date().toISOString().slice(0, 10)}
                                            onChange={(e) => setData('receipt_date', e.target.value)}
                                            className={inputClass}
                                        />
                                    </FormField>
                                    
                                    <div className="sm:col-span-2">
                                        <FormField 
                                            label="Supplier (PT Supply)" 
                                            error={errors.supplier_id}
                                            required
                                        >
                                            <div className="flex gap-2">
                                                <select
                                                    id="supplier_id"
                                                    value={data.supplier_id}
                                                    onChange={(e) => setData('supplier_id', e.target.value)}
                                                    className={`${selectClass} flex-1`}
                                                >
                                                    <option value="">Pilih supplier</option>
                                                    {filteredSuppliers.map((supplier) => (
                                                        <option key={supplier.id} value={supplier.id}>
                                                            {supplier.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                {canAdd && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowSupplierModal(true)}
                                                        className="mt-1 flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-pga-blue transition-colors shadow-sm"
                                                        title="Tambah Supplier"
                                                    >
                                                        <IconPlus className="h-5 w-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </FormField>
                                    </div>
                                </div>
                            </div>

                            <div className="my-6 border-t border-dashed border-slate-200" />

                            {/* Section: Detail Bahan */}
                            <div className="mb-6">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Detail Bahan</h2>
                                
                                <div className="flex flex-col gap-4">
                                    {data.items.map((item, index) => {
                                        const material = materials.find(m => String(m.id) === String(item.material_id));
                                        const isLogistic = material?.category === 'alat_kirim';
                                        const isTipEnd = material?.name?.toLowerCase().includes('tip end');
                                        const showColor = !isLogistic || isTipEnd;

                                        return (
                                        <div key={index} className="relative rounded-xl border border-slate-200 bg-slate-50/50 p-4 pt-5 shadow-sm transition-all hover:shadow-md">
                                            {/* Item Header */}
                                            <div className="absolute top-0 right-0 p-3">
                                                {data.items.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(index)}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-400 hover:bg-rose-100 hover:text-rose-600 transition-colors"
                                                        title="Hapus Bahan"
                                                    >
                                                        <IconTrash className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                            
                                            <div className="mb-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                Bahan #{index + 1}
                                            </div>

                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <div className="sm:col-span-2">
                                                    <FormField label="Material" error={errors[`items.${index}.material_id`]} required>
                                                        <div className="flex gap-2">
                                                            <div className="flex-1">
                                                                <ObjectAutocomplete
                                                                    value={item.material_id}
                                                                    onChange={(val) => updateItem(index, 'material_id', val)}
                                                                    options={materials.map(m => ({
                                                                        ...m,
                                                                        display_name: `${m.name} - ${m.specification}`
                                                                    }))}
                                                                    displayKey="display_name"
                                                                    valueKey="id"
                                                                    placeholder="Pilih atau ketik material..."
                                                                    className="w-full rounded-xl border-slate-200 shadow-sm focus:border-pga-blue focus:ring-pga-blue"
                                                                />
                                                            </div>
                                                            {canAdd && index === 0 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setShowMaterialModal(true)}
                                                                    className="mt-1 flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-pga-blue transition-colors shadow-sm"
                                                                    title="Tambah Material"
                                                                >
                                                                    <IconPlus className="h-5 w-5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </FormField>
                                                </div>

                                                {showColor && (
                                                    <FormField 
                                                        label="Warna Bahan" 
                                                        error={errors[`items.${index}.color`]} 
                                                        required 
                                                        hint={(data.received_type === 'raw_white' || data.received_type === 'raw_black') ? 'Pilih jenis Raw Material' : 'Gunakan format seperti Col.73-301 atau ketik bebas'}
                                                    >
                                                        {(data.received_type === 'raw_white' || data.received_type === 'raw_black') ? (
                                                            <select
                                                                value={item.color || 'RAW WHITE'}
                                                                onChange={(e) => updateItem(index, 'color', e.target.value)}
                                                                className={`${selectClass} mt-1`}
                                                            >
                                                                <option value="RAW WHITE">RAW WHITE</option>
                                                                <option value="RAW BLACK">RAW BLACK</option>
                                                            </select>
                                                        ) : (
                                                            <Autocomplete
                                                                value={item.color}
                                                                onChange={(val) => updateItem(index, 'color', val)}
                                                                options={uniqueColors}
                                                                placeholder="Pilih atau ketik warna baru..."
                                                                className={inputClass}
                                                            />
                                                        )}
                                                    </FormField>
                                                )}

                                                {(data.received_type !== 'raw_white' && data.received_type !== 'raw_black') && (
                                                    <FormField 
                                                        label="Style / Variasi / Size" 
                                                        error={errors[`items.${index}.style`]}
                                                        hint="Opsional - Misal: Soft, Hard, Ukuran, dll"
                                                    >
                                                        <Autocomplete
                                                            value={item.style || ''}
                                                            onChange={(val) => updateItem(index, 'style', val)}
                                                            options={uniqueStyles}
                                                            placeholder="Contoh: Jog Kingsley 53"
                                                            className={inputClass}
                                                        />
                                                    </FormField>
                                                )}

                                                <div className="grid grid-cols-3 gap-3">
                                                    <div className="col-span-2">
                                                        <FormField label="Qty / Berat" error={errors[`items.${index}.qty`]} required>
                                                            <input
                                                                id={`items.${index}.qty`}
                                                                type="number"
                                                                step="0.01"
                                                                min="0.01"
                                                                value={item.qty}
                                                                onChange={(e) => updateItem(index, 'qty', e.target.value)}
                                                                className={inputClass}
                                                                placeholder="0.00"
                                                                required
                                                            />
                                                        </FormField>
                                                    </div>
                                                    <FormField label="Satuan" error={errors[`items.${index}.unit`]}>
                                                        <input
                                                            value={item.unit}
                                                            readOnly
                                                            className={`${inputClass} cursor-not-allowed bg-slate-100 text-slate-400`}
                                                        />
                                                    </FormField>
                                                </div>
                                            </div>
                                        </div>
                                        );
                                    })}
                                </div>

                                <button
                                    type="button"
                                    onClick={addItem}
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50 py-3 text-sm font-semibold text-sky-600 transition-colors hover:border-sky-400 hover:bg-sky-100"
                                >
                                    <IconPlus className="h-5 w-5" />
                                    Tambahkan Bahan
                                </button>
                            </div>

                            <div className="my-6 border-t border-dashed border-slate-200" />

                            {/* Section: Catatan */}
                            <FormField label="Catatan" error={errors.note} hint="Opsional - Keterangan tambahan untuk referensi">
                                <textarea
                                    value={data.note}
                                    onChange={(e) => setData('note', e.target.value)}
                                    rows="3"
                                    className={`${inputClass} resize-none`}
                                    placeholder="Contoh: Bahan kiriman dari PT ABC..."
                                />
                            </FormField>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-4 lg:px-8">
                            <p className="hidden text-xs text-slate-400 sm:block">
                                <IconSparkles className="mr-1 inline h-3.5 w-3.5" />
                                Stok otomatis bertambah setelah disimpan
                            </p>
                            <div className="flex gap-3">
                                <Link
                                    href={route('warehouse.operations')}
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:shadow-md"
                                >
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-200 transition-all hover:shadow-lg hover:shadow-sky-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-md"
                                >
                                    {processing ? (
                                        <>
                                            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <IconTruck className="h-4 w-4" />
                                            Terima Barang
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>

        {/* Modals */}
        <AddSupplierModal 
            show={showSupplierModal} 
            onClose={() => setShowSupplierModal(false)} 
            type={(data.received_type === 'raw_white' || data.received_type === 'raw_black' || data.received_type === 'logistik') ? 'supplier' : 'dyeing_partner'} 
        />
        <AddMaterialModal show={showMaterialModal} onClose={() => setShowMaterialModal(false)} />
        </>
    );
}
