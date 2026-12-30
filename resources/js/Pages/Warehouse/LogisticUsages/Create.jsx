import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import FormField, { inputClass, selectClass } from '@/Components/UI/FormField';
import { IconArrowLeft, IconPlus } from '@/Components/UI/Icons';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';

function IconBox({ className = 'h-5 w-5' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
    );
}

function IconTrash({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
        </svg>
    );
}

export default function Create({ materials }) {
    const { props } = usePage();

    const { data, setData, post, processing, errors } = useForm({
        usage_date: new Date().toISOString().slice(0, 10),
        items: [
            { stock_id: '', qty: '', notes: '' }
        ]
    });

    const submit = (e) => {
        e.preventDefault();

        if (data.items.length === 0) {
            alert('Tidak ada item yang dimasukkan.');
            return;
        }

        post(route('warehouse.logistic-usages.store'), {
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
        setData('items', [...data.items, { stock_id: '', qty: '', notes: '' }]);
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

    return (
        <AuthenticatedLayout>
            <Head title="Pemakaian Logistik" />

            <PageContainer>
                {/* Back Link */}
                <Link
                    href={route('warehouse.operations')}
                    className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                >
                    <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Pusat Operasional
                </Link>

                <PageHeader
                    title="Pemakaian Logistik"
                    description="Catat pengeluaran dan pemakaian bahan kategori logistik (alat kirim)."
                    icon={IconBox}
                    colorFrom="from-orange-500"
                    colorTo="to-rose-600"
                />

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

                <form onSubmit={submit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm mb-6">
                        <div className="h-1 bg-gradient-to-r from-orange-400 to-rose-500" />

                        <div className="p-6 lg:p-8">
                            <div className="mb-6">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Informasi Pemakaian</h2>
                                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                                    <FormField label="Tanggal Pemakaian" error={errors.usage_date} required>
                                        <input
                                            id="usage_date"
                                            type="date"
                                            value={data.usage_date}
                                            max={new Date().toISOString().slice(0, 10)}
                                            onChange={(e) => setData('usage_date', e.target.value)}
                                            className={inputClass}
                                        />
                                    </FormField>
                                </div>
                            </div>

                            <hr className="my-8 border-slate-200" />

                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Daftar Logistik</h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Pilih barang logistik yang digunakan beserta kuantitasnya.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={addItem}
                                    className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-200"
                                >
                                    <IconPlus className="h-4 w-4" />
                                    Tambah Item
                                </button>
                            </div>

                            {errors.items && (
                                <p className="mb-4 text-sm font-bold text-rose-600">{errors.items}</p>
                            )}

                            <div className="space-y-4">
                                {data.items.map((item, index) => {
                                    const selectedMat = materials.find(m => m.id == item.stock_id);

                                    return (
                                        <div key={index} className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-all focus-within:border-indigo-300 focus-within:ring-1 focus-within:ring-indigo-300">
                                            {data.items.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(index)}
                                                    className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600"
                                                    title="Hapus Item"
                                                >
                                                    <IconTrash />
                                                </button>
                                            )}

                                            <div className="mr-8 grid gap-4 sm:grid-cols-12">
                                                <div className="sm:col-span-5">
                                                    <FormField label="Barang Logistik (Bahan - Warna - Style)" error={errors[`items.${index}.stock_id`]} required>
                                                        <select
                                                            id={`items.${index}.stock_id`}
                                                            value={item.stock_id}
                                                            onChange={(e) => updateItem(index, 'stock_id', e.target.value)}
                                                            className={selectClass}
                                                        >
                                                            <option value="">Pilih Barang Logistik...</option>
                                                            {materials.map(m => (
                                                                <option key={m.id} value={m.id}>
                                                                    {m.name} {m.specification ? `(${m.specification})` : ''} {m.color !== 'RAW WHITE' && m.color !== 'RAW BLACK' ? `- ${m.color}` : (m.color !== '-' ? `- ${m.color}` : '')} {m.style !== '-' ? `- ${m.style}` : ''}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        {selectedMat && (
                                                            <p className="mt-1 text-[11px] font-medium text-slate-500">
                                                                Stok tersedia di gudang: <strong className="text-slate-700">{selectedMat.stock_physical} {selectedMat.unit}</strong>
                                                            </p>
                                                        )}
                                                    </FormField>
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <FormField label="Qty Pemakaian" error={errors[`items.${index}.qty`]} required>
                                                        <input
                                                            id={`items.${index}.qty`}
                                                            type="number"
                                                            step="0.01"
                                                            min="0.01"
                                                            value={item.qty}
                                                            onChange={(e) => updateItem(index, 'qty', e.target.value)}
                                                            className={inputClass}
                                                            placeholder="0.00"
                                                        />
                                                    </FormField>
                                                </div>

                                                <div className="sm:col-span-1">
                                                    <FormField label="Satuan">
                                                        <input
                                                            value={selectedMat ? selectedMat.unit : ''}
                                                            readOnly
                                                            className={`${inputClass} cursor-not-allowed bg-slate-100 text-slate-400 font-medium text-center`}
                                                        />
                                                    </FormField>
                                                </div>

                                                <div className="sm:col-span-4">
                                                    <FormField label="Catatan / Tujuan" error={errors[`items.${index}.notes`]}>
                                                        <input
                                                            id={`items.${index}.notes`}
                                                            type="text"
                                                            value={item.notes}
                                                            onChange={(e) => updateItem(index, 'notes', e.target.value)}
                                                            className={inputClass}
                                                            placeholder="Misal: Untuk Packing PO 123..."
                                                        />
                                                    </FormField>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
                            <Link
                                href={route('warehouse.operations')}
                                className="rounded-full px-5 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-200"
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
                                    'Simpan Pemakaian'
                                )}
                            </button>
                        </div>
                    </form>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
