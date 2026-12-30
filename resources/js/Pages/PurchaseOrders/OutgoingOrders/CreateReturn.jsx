import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import FormField from '@/Components/UI/FormField';

function IconArrowLeft({ className = 'h-4 w-4' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>);
}

export default function CreateReturn({ receipt, originalPo, returnPoNumber }) {
    const { data, setData, post, processing, errors } = useForm({
        qty_returned: '',
        note: '',
    });

    const maxReturn = parseFloat(receipt.qty) - (parseFloat(receipt.qty_rejected) || 0);

    const submit = (e) => {
        e.preventDefault();
        if (parseFloat(data.qty_returned) > maxReturn) {
            alert(`Qty retur tidak boleh lebih dari ${maxReturn}`);
            return;
        }
        post(route('po.outgoing-orders.store_return', receipt.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Buat Retur PO Keluar`} />

            <PageContainer>
                <Link
                    href={route('po.outgoing-orders.show', originalPo.id)}
                    className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                >
                    <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Detail PO
                </Link>

                <PageHeader
                    title="Buat Retur (Sub-PO)"
                    description={`Retur untuk penerimaan material dari PO ${originalPo.order_number}`}
                />

                <form onSubmit={submit} className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                    <div className="grid gap-6">
                        <div>
                            <p className="text-sm font-bold text-slate-700">Nomor Retur (Sub-PO)</p>
                            <p className="text-lg font-mono font-extrabold text-indigo-600">{returnPoNumber}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm">
                            <div>
                                <span className="block text-xs text-slate-500 font-bold mb-1">Material</span>
                                <span className="font-semibold text-slate-800">{receipt.material?.name}</span>
                            </div>
                            <div>
                                <span className="block text-xs text-slate-500 font-bold mb-1">Variant / Warna</span>
                                <span className="font-semibold text-slate-800">{receipt.color} {receipt.style !== '-' ? `(${receipt.style})` : ''}</span>
                            </div>
                            <div>
                                <span className="block text-xs text-slate-500 font-bold mb-1">Total Diterima</span>
                                <span className="font-semibold text-emerald-600">{receipt.qty} {receipt.unit}</span>
                            </div>
                            <div>
                                <span className="block text-xs text-slate-500 font-bold mb-1">Bisa Diretur (Maksimal)</span>
                                <span className="font-bold text-rose-600">{maxReturn} {receipt.unit}</span>
                            </div>
                        </div>

                        <FormField label="Qty yang Diretur" error={errors.qty_returned} required>
                            <div className="relative">
                                <input
                                    type="number"
                                    step="0.01"
                                    max={maxReturn}
                                    value={data.qty_returned}
                                    onChange={(e) => setData('qty_returned', e.target.value)}
                                    className="w-full rounded-xl border-slate-200 pr-12 focus:border-indigo-500 focus:ring-indigo-500 text-sm font-semibold"
                                    placeholder="0"
                                    required
                                />
                                <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                                    <span className="text-slate-500 font-bold text-xs">{receipt.unit}</span>
                                </div>
                            </div>
                        </FormField>

                        <FormField label="Catatan Retur" error={errors.note}>
                            <textarea
                                value={data.note}
                                onChange={(e) => setData('note', e.target.value)}
                                className="w-full rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 text-sm min-h-[100px]"
                                placeholder="Alasan retur..."
                            />
                        </FormField>

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Buat Retur'}
                            </button>
                        </div>
                    </div>
                </form>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
