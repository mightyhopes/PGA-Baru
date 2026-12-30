import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import Autocomplete from '@/Components/UI/Autocomplete';
import ObjectAutocomplete from '@/Components/UI/ObjectAutocomplete';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import FormField, { inputClass, selectClass } from '@/Components/UI/FormField';
import { IconArrowLeft, IconPencil, IconExclamation } from '@/Components/UI/Icons';

export default function Edit({ receipt, materials, uniqueColors = [], uniqueStyles = [], suppliers }) {
    const { data, setData, put, processing, errors } = useForm({
        receipt_number: receipt.receipt_number,
        surat_jalan: receipt.surat_jalan || '',
        supplier_id: receipt.supplier_id || '',
        material_id: receipt.material_id,
        color: receipt.color,
        style: receipt.style || '',
        qty: receipt.qty,
        unit: receipt.unit,
        receipt_date: receipt.receipt_date,
        note: receipt.note || '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('warehouse.material-receipts.update', receipt.id));
    };

    const filteredSuppliers = suppliers.filter(
        (supplier) =>
            (receipt.received_type === 'raw_white' || receipt.received_type === 'raw_black' || receipt.received_type === 'logistik' || receipt.received_type === 'po_keluar')
                ? supplier.type === 'supplier'
                : supplier.type === 'dyeing_partner'
    );

    return (
        <AuthenticatedLayout>
            <Head title="Edit Bahan Masuk" />

            <PageContainer>
                {/* Back Link */}
                <Link
                    href={route('warehouse.material-receipts.index')}
                    className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                >
                    <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Daftar Bahan Masuk
                </Link>

                <PageHeader
                    title="Edit Bahan Masuk"
                    description="Ubah data bahan masuk beserta stoknya di gudang."
                    icon={IconPencil}
                    colorFrom="from-amber-500"
                    colorTo="to-orange-600"
                />

                <form onSubmit={submit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm mb-6">
                    <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
                    
                    <div className="bg-rose-50 p-4 border-b border-rose-200 flex items-start gap-3">
                        <IconExclamation className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                        <p className="text-sm font-semibold text-rose-700">Peringatan Super Admin: Mengubah data ini akan otomatis memodifikasi stok bahan di sistem.</p>
                    </div>

                    <div className="p-6 lg:p-8 space-y-8">
                        <div>
                            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Informasi Penerimaan</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField label="No. Penerimaan">
                                    <input
                                        type="text"
                                        className={`${inputClass} bg-slate-50 cursor-not-allowed`}
                                        value={data.receipt_number}
                                        disabled
                                    />
                                    <p className="text-xs text-slate-500 mt-1">Nomor penerimaan tidak dapat diubah.</p>
                                </FormField>

                                <FormField label="Nomor Surat Jalan" error={errors.surat_jalan}>
                                    <input
                                        type="text"
                                        className={inputClass}
                                        value={data.surat_jalan}
                                        onChange={(e) => setData('surat_jalan', e.target.value.toUpperCase())}
                                    />
                                </FormField>

                                <FormField label="Tipe Penerimaan">
                                    <input
                                        type="text"
                                        className={`${inputClass} bg-slate-50 cursor-not-allowed capitalize`}
                                        value={receipt.received_type === 'raw_white' ? 'Raw White' : receipt.received_type === 'raw_black' ? 'Raw Black' : receipt.received_type === 'logistik' ? 'Logistik' : receipt.received_type === 'po_keluar' ? 'PO Keluar' : 'Benang Warna'}
                                        disabled
                                    />
                                </FormField>

                                <FormField label="Tanggal Terima" error={errors.receipt_date} required>
                                    <input
                                        type="date"
                                        className={inputClass}
                                        value={data.receipt_date}
                                        max={new Date().toISOString().slice(0, 10)}
                                        onChange={(e) => setData('receipt_date', e.target.value)}
                                        required
                                    />
                                </FormField>

                                <FormField label={(receipt.received_type === 'raw_white' || receipt.received_type === 'raw_black' || receipt.received_type === 'logistik' || receipt.received_type === 'po_keluar') ? 'Supplier (PT Supply)' : 'Partner Celup (PT Celup)'} error={errors.supplier_id} required>
                                    <select
                                        className={selectClass}
                                        value={data.supplier_id}
                                        onChange={(e) => setData('supplier_id', e.target.value)}
                                        required
                                    >
                                        <option value="">-- Pilih Supplier --</option>
                                        {filteredSuppliers.map((supplier) => (
                                            <option key={supplier.id} value={supplier.id}>
                                                {supplier.name}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>
                            </div>
                        </div>

                        <hr className="border-slate-200" />

                        <div>
                            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Detail Bahan</h2>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField label="Bahan Baku" error={errors.material_id} required>
                                    <div className="flex-1">
                                        <ObjectAutocomplete
                                            value={data.material_id}
                                            onChange={(val) => setData('material_id', val)}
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
                                </FormField>

                                <FormField label="Warna Bahan" error={errors.color}>
                                    {(receipt.received_type === 'raw_white' || receipt.received_type === 'raw_black') ? (
                                        <input
                                            type="text"
                                            className={`${inputClass} bg-slate-50 cursor-not-allowed`}
                                            value={receipt.received_type === 'raw_white' ? 'RAW WHITE' : 'RAW BLACK'}
                                            disabled
                                            readOnly
                                        />
                                    ) : (
                                        <Autocomplete
                                            value={data.color}
                                            onChange={(val) => setData('color', val)}
                                            options={uniqueColors}
                                            placeholder="Pilih atau ketik warna..."
                                            className="w-full rounded-xl border-slate-200 shadow-sm focus:border-pga-blue focus:ring-pga-blue"
                                        />
                                    )}
                                </FormField>

                                {(receipt.received_type !== 'raw_white' && receipt.received_type !== 'raw_black') && (
                                    <FormField label="Style / Variasi / Size" error={errors.style}>
                                        <Autocomplete
                                            value={data.style}
                                            onChange={(val) => setData('style', val)}
                                            options={uniqueStyles}
                                            placeholder="Contoh: Jog Kingsley 53"
                                            className="w-full rounded-xl border-slate-200 shadow-sm focus:border-pga-blue focus:ring-pga-blue"
                                        />
                                    </FormField>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField label="Jumlah (Qty)" error={errors.qty} required>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            className={inputClass}
                                            value={data.qty}
                                            onChange={(e) => setData('qty', e.target.value)}
                                            required
                                        />
                                    </FormField>
                                    
                                    <FormField label="Satuan" error={errors.unit}>
                                        <input
                                            type="text"
                                            className={`${inputClass} bg-slate-50 cursor-not-allowed`}
                                            value={data.unit}
                                            readOnly
                                        />
                                    </FormField>
                                </div>
                                
                                <div className="sm:col-span-2">
                                    <FormField label="Catatan" error={errors.note}>
                                        <textarea
                                            className={`${inputClass} min-h-[100px] py-3`}
                                            rows="3"
                                            value={data.note}
                                            onChange={(e) => setData('note', e.target.value)}
                                            placeholder="Opsional: Tambahkan catatan jika ada"
                                        />
                                    </FormField>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-4 mt-8">
                            <Link
                                href={route('warehouse.material-receipts.index')}
                                className="text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-slate-800 focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Menyimpan...
                                    </>
                                ) : (
                                    'Update Data'
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
