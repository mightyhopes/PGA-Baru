import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import FormField, { inputClass, selectClass } from '@/Components/UI/FormField';
import BuyerAutocomplete from '@/Components/UI/BuyerAutocomplete';
import Autocomplete from '@/Components/UI/Autocomplete';
import AddBuyerModal from '@/Components/PO/Modals/AddBuyerModal';
import { IconArrowLeft, IconCube } from '@/Components/UI/Icons';

const IconDeviceFloppy = ({className="w-5 h-5"}) => <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M17.5 3h-11a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-11.5L17.5 3z" /><path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3" /><path strokeLinecap="round" strokeLinejoin="round" d="M7 14h10v7H7z" /></svg>;

function IconPlus({ className = 'h-4 w-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    );
}

const formControlClass = "w-full rounded-xl border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition-all focus:border-indigo-500 focus:ring-indigo-500 hover:border-slate-300";
const formSelectClass = "w-full rounded-xl border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition-all focus:border-indigo-500 focus:ring-indigo-500 hover:border-slate-300";
const formDisabledClass = "w-full rounded-xl border-slate-200 bg-slate-100/50 text-slate-500 px-4 py-2.5 text-sm shadow-sm cursor-not-allowed font-medium";

export default function Create({ auth, buyers, products }) {
    const { data, setData, post, processing, errors } = useForm({
        buyer_id: '',
        buyer_request_date: new Date().toISOString().split('T')[0],
        items: [
            {
                product_name: '',
                material: '',
                size_value: '',
                size_unit: 'cm',
                tip_end: '',
                variants: [{ color: '', color_standard: '', style: '' }]
            }
        ]
    });

    const [showBuyerModal, setShowBuyerModal] = useState(false);
    const [prevBuyersLength, setPrevBuyersLength] = useState(buyers.length);

    useEffect(() => {
        if (buyers.length > prevBuyersLength) {
            const newBuyer = buyers.reduce((max, b) => b.id > max.id ? b : max, buyers[0]);
            if (newBuyer) {
                setData('buyer_id', newBuyer.id);
            }
        }
        setPrevBuyersLength(buyers.length);
    }, [buyers]);

    const selectedBuyer = buyers.find(b => b.id == data.buyer_id);

    const submit = (e) => {
        e.preventDefault();
        post(route('samples.store'));
    };

    return (
        <>
            <AuthenticatedLayout user={auth.user}>
                <Head title="Buat Request Sampel" />

                <div className="py-6 lg:py-8">
                    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                        
                        {/* Back Link */}
                        <Link
                            href={route('samples.index')}
                            className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-indigo-600 hover:shadow hover:ring-indigo-300"
                        >
                            <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                            Kembali ke Daftar Sampel
                        </Link>

                        {/* Header */}
                        <div className="mb-6 flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200">
                                <IconCube className="h-6 w-6" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                    Buat Request Sampel
                                </h1>
                                <p className="mt-0.5 text-sm text-slate-600">
                                    Formulir untuk membuat permintaan pembuatan sampel baru.
                                </p>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                            <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
                            
                            <div className="p-6 sm:p-8">
                                <h3 className="mb-6 text-lg font-bold text-slate-800">Detail Request Sampel</h3>
                                <form onSubmit={submit} className="space-y-6">
                                    
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <FormField label="PT Buyer" error={errors.buyer_id} required>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1">
                                                        <BuyerAutocomplete
                                                            buyers={buyers}
                                                            value={data.buyer_id}
                                                            onChange={(val) => setData('buyer_id', val)}
                                                            placeholder="Pilih atau cari PT Buyer..."
                                                        />
                                                    </div>
                                                    <button type="button" onClick={() => setShowBuyerModal(true)} className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm" title="Tambah Buyer">
                                                        <IconPlus className="h-5 w-5" />
                                                    </button>
                                                </div>
                                            </FormField>

                                            <FormField label="Tanggal Permintaan Buyer" error={errors.buyer_request_date} required>
                                                <input
                                                    type="date"
                                                    value={data.buyer_request_date}
                                                    onChange={e => setData('buyer_request_date', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </FormField>
                                        </div>

                                        {selectedBuyer && (
                                            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 shadow-sm text-sm transition-all hover:bg-slate-50 hover:shadow">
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

                                        {/* Items Section */}
                                        <div className="space-y-8 mt-6">
                                            <div className="border-b border-slate-200 pb-3">
                                                <h4 className="text-base font-bold text-slate-800 uppercase tracking-wider">Daftar Barang Request</h4>
                                            </div>

                                            {data.items.map((item, itemIdx) => (
                                                <div key={itemIdx} className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200 shadow-sm relative group">
                                                    {data.items.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const newItems = data.items.filter((_, i) => i !== itemIdx);
                                                                setData('items', newItems);
                                                            }}
                                                            className="absolute top-4 right-4 text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-2 rounded-xl transition-all"
                                                            title="Hapus Barang"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                            </svg>
                                                        </button>
                                                    )}

                                                    <h5 className="font-bold text-slate-800 text-sm mb-4">Barang #{itemIdx + 1}</h5>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                                        <FormField label="Nama / Jenis Barang" error={errors[`items.${itemIdx}.product_name`]} required>
                                                            <Autocomplete
                                                                value={item.product_name || ''}
                                                                onChange={val => {
                                                                    const newItems = [...data.items];
                                                                    newItems[itemIdx].product_name = val;
                                                                    setData('items', newItems);
                                                                }}
                                                                suggestions={products ? products.map(p => p.name) : []}
                                                                placeholder="Contoh: DRAWCORD 5MM..."
                                                                className="w-full"
                                                            />
                                                        </FormField>

                                                        <FormField label="Jenis Bahan" error={errors[`items.${itemIdx}.material`]}>
                                                            <input
                                                                type="text"
                                                                placeholder="Contoh: Polyester, Katun, dll."
                                                                className={inputClass}
                                                                value={item.material || ''}
                                                                onChange={e => {
                                                                    const newItems = [...data.items];
                                                                    newItems[itemIdx].material = e.target.value;
                                                                    setData('items', newItems);
                                                                }}
                                                            />
                                                        </FormField>

                                                        <FormField label="Size" error={errors[`items.${itemIdx}.size_value`]}>
                                                            <div className="flex w-full gap-2 items-center">
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    className="w-full rounded-xl border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition-all focus:border-indigo-500 focus:ring-indigo-500 hover:border-slate-300 flex-1 min-w-0"
                                                                    value={item.size_value}
                                                                    onChange={e => {
                                                                        const newItems = [...data.items];
                                                                        newItems[itemIdx].size_value = e.target.value;
                                                                        setData('items', newItems);
                                                                    }}
                                                                    placeholder="Misal: 4.2"
                                                                />
                                                                <select
                                                                    value={item.size_unit}
                                                                    onChange={e => {
                                                                        const newItems = [...data.items];
                                                                        newItems[itemIdx].size_unit = e.target.value;
                                                                        setData('items', newItems);
                                                                    }}
                                                                    className="rounded-xl border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition-all focus:border-indigo-500 focus:ring-indigo-500 hover:border-slate-300 w-24 shrink-0 flex-none"
                                                                >
                                                                    <option value="cm">cm</option>
                                                                    <option value="inch">inch</option>
                                                                    <option value="mm">mm</option>
                                                                </select>
                                                            </div>
                                                        </FormField>

                                                        {(item.product_name || '').toLowerCase().includes('drawcord') ? (
                                                            <FormField label="Tip End" error={errors[`items.${itemIdx}.tip_end`]}>
                                                                <select
                                                                    value={item.tip_end || ''}
                                                                    onChange={e => {
                                                                        const newItems = [...data.items];
                                                                        newItems[itemIdx].tip_end = e.target.value;
                                                                        setData('items', newItems);
                                                                    }}
                                                                    className={selectClass}
                                                                >
                                                                    <option value="">-- Pilih Tip End --</option>
                                                                    <option value="Plastik">Plastik</option>
                                                                    <option value="Besi">Besi</option>
                                                                    <option value="Tanpa Tip End">Tanpa Tip End</option>
                                                                </select>
                                                            </FormField>
                                                        ) : (
                                                            <div />
                                                        )}
                                                    </div>

                                                    {/* Variants Section inside Item Card */}
                                                    <div className="border-t border-slate-200/60 pt-4 mt-6">
                                                        <div className="mb-3">
                                                            <h6 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Varian Warna, Standar & Style</h6>
                                                        </div>

                                                        <div className="space-y-3">
                                                            {item.variants.map((variant, varIdx) => (
                                                                <div key={varIdx} className="flex gap-4 items-start bg-white p-4 rounded-xl border border-slate-200 relative group/var shadow-sm">
                                                                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                                        <FormField label={`Warna #${varIdx + 1}`} error={errors[`items.${itemIdx}.variants.${varIdx}.color`]}>
                                                                            <input
                                                                                type="text"
                                                                                placeholder="Contoh: Merah, Hitam, dll."
                                                                                className={inputClass}
                                                                                value={variant.color}
                                                                                onChange={e => {
                                                                                    const newItems = [...data.items];
                                                                                    newItems[itemIdx].variants[varIdx].color = e.target.value;
                                                                                    setData('items', newItems);
                                                                                }}
                                                                            />
                                                                        </FormField>
                                                                        <FormField label={`Style #${varIdx + 1}`} error={errors[`items.${itemIdx}.variants.${varIdx}.style`]}>
                                                                            {varIdx === 0 ? (
                                                                                <input
                                                                                    type="text"
                                                                                    placeholder="Contoh: A, B, Solid, dll."
                                                                                    className={inputClass}
                                                                                    value={variant.style || ''}
                                                                                    onChange={e => {
                                                                                        const newStyle = e.target.value;
                                                                                        const newItems = [...data.items];
                                                                                        newItems[itemIdx].variants = newItems[itemIdx].variants.map(v => ({
                                                                                            ...v,
                                                                                            style: newStyle
                                                                                        }));
                                                                                        setData('items', newItems);
                                                                                    }}
                                                                                />
                                                                            ) : (
                                                                                <input
                                                                                    type="text"
                                                                                    className={`${inputClass} bg-slate-100/50 text-slate-500 cursor-not-allowed font-medium`}
                                                                                    value={item.variants[0]?.style || ''}
                                                                                    disabled={true}
                                                                                    placeholder="Mengikuti style #1..."
                                                                                />
                                                                            )}
                                                                        </FormField>
                                                                        <FormField label={`Standar Warna #${varIdx + 1}`} error={errors[`items.${itemIdx}.variants.${varIdx}.color_standard`]}>
                                                                            <input
                                                                                type="text"
                                                                                placeholder="Contoh: STD-01, TCX-12, dll."
                                                                                className={inputClass}
                                                                                value={variant.color_standard || ''}
                                                                                onChange={e => {
                                                                                    const newItems = [...data.items];
                                                                                    newItems[itemIdx].variants[varIdx].color_standard = e.target.value;
                                                                                    setData('items', newItems);
                                                                                }}
                                                                            />
                                                                        </FormField>
                                                                    </div>
                                                                    
                                                                    {item.variants.length > 1 && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                const newItems = [...data.items];
                                                                                newItems[itemIdx].variants = item.variants.filter((_, i) => i !== varIdx);
                                                                                setData('items', newItems);
                                                                            }}
                                                                            className="mt-8 text-rose-500 hover:text-rose-700 p-2 rounded-lg hover:bg-rose-50 transition-colors shrink-0"
                                                                            title="Hapus Varian"
                                                                        >
                                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                                            </svg>
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            ))}

                                                            <div className="mt-3 flex justify-end">
                                                                 <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const newItems = [...data.items];
                                                                        const itemStyle = newItems[itemIdx].variants[0]?.style || '';
                                                                        newItems[itemIdx].variants.push({ color: '', color_standard: '', style: itemStyle });
                                                                        setData('items', newItems);
                                                                    }}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-all border border-indigo-100 active:scale-95 shadow-sm"
                                                                >
                                                                    <IconPlus className="h-3.5 w-3.5" />
                                                                    Tambah Varian Warna
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}

                                            <div className="mt-4 flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setData('items', [
                                                            ...data.items,
                                                            {
                                                                product_name: '',
                                                                material: '',
                                                                size_value: '',
                                                                size_unit: 'cm',
                                                                tip_end: '',
                                                                variants: [{ color: '', color_standard: '', style: '' }]
                                                            }
                                                        ]);
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl text-xs font-bold transition-all shadow hover:shadow-md active:scale-95"
                                                >
                                                    <IconPlus className="h-4 w-4" />
                                                    Tambah Barang Baru
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 flex items-center justify-end border-t border-slate-100 pt-6">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 hover:shadow focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                                        >
                                            <IconDeviceFloppy className="h-5 w-5" />
                                            Simpan & Buat Request
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>

            <AddBuyerModal show={showBuyerModal} onClose={() => setShowBuyerModal(false)} />
        </>
    );
}
