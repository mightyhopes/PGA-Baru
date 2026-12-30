import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef, useMemo } from 'react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';

function IconDocumentText({ className = 'w-5 h-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>);
}

function IconEye({ className = 'w-5 h-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>);
}

function IconSearch({ className = 'w-5 h-5' }) {
    return (<svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>);
}

export default function SpkList({ orders }) {
    const { filters = {} } = usePage().props;
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const isInitialRender = useRef(true);

    useEffect(() => {
        if (isInitialRender.current) {
            isInitialRender.current = false;
            return;
        }

        const timeout = setTimeout(() => {
            router.get(
                route('warehouse.spk.index'),
                { search, status },
                { preserveState: true, preserveScroll: true, replace: true }
            );
        }, 300);
        return () => clearTimeout(timeout);
    }, [search, status]);

    return (
        <AuthenticatedLayout>
                <Head title="Daftar SPK Aktif" />

                <PageContainer>

                    <PageHeader
                        title="Daftar SPK Aktif"
                        description="Seluruh Surat Perintah Kerja yang disetujui dan sedang dalam tahap produksi."
                        icon={IconDocumentText}
                    />

                    {/* Filter Bar */}
                    <div className="mb-6 flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1 max-w-md">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <IconSearch className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="block w-full rounded-xl border-0 py-2.5 pl-10 pr-3 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 shadow-sm transition-shadow hover:ring-slate-400"
                                placeholder="Cari No SPK atau PO..."
                            />
                        </div>
                        <div className="shrink-0 w-48">
                            <select
                                value={status}
                                onChange={e => setStatus(e.target.value)}
                                className="block w-full rounded-xl border-0 py-2.5 pl-4 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 shadow-sm cursor-pointer hover:ring-slate-400"
                            >
                                <option value="">Semua Status</option>
                                <option value="approved">Disetujui</option>
                                <option value="in_production">Sedang Diproduksi</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-white shadow-sm ring-1 ring-slate-200 sm:rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">No. SPK / PO</th>
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Produk</th>
                                        <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Kebutuhan Bahan</th>
                                        <th scope="col" className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {orders.data.map((order) => {
                                        const spkDoc = order.documents?.find(d => d.type === 'spk');
                                        return (
                                            <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="font-bold text-slate-900">{spkDoc ? spkDoc.document_number : 'Menunggu Generate'}</div>
                                                    <div className="text-sm text-slate-500">PO: {order.po_number}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-slate-900 font-medium">
                                                        {order.items?.map(item => item.product?.name).join(', ') || '-'}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        Total Items: {order.items?.reduce((acc, item) => acc + Number(item.qty), 0)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5 align-top">
                                                    {order.materials?.length > 0 ? (
                                                        <div className="flex flex-col gap-1.5">
                                                            {order.materials.map((mat, i) => (
                                                                <div key={i} className="flex items-start sm:items-center gap-2 justify-between w-full max-w-[280px]">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"></span>
                                                                        <span className="text-sm font-medium text-slate-700">{mat.material?.name}</span>
                                                                    </div>
                                                                    <span className="text-sm font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-lg whitespace-nowrap shrink-0">{Number(mat.qty_needed).toLocaleString('id-ID')} {mat.unit}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-sm text-slate-400 italic">Tidak ada rincian bahan</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    {order.status === 'approved' ? (
                                                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                                                            Disetujui
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-600/20">
                                                            Sedang Diproduksi
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <Link
                                                        href={route('po.orders.show', order.id)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm"
                                                    >
                                                        <IconEye className="w-4 h-4" />
                                                        Lihat SPK
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {orders.data.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                                <div className="flex flex-col items-center justify-center">
                                                    <IconDocumentText className="w-12 h-12 text-slate-300 mb-3" />
                                                    <p className="text-base font-medium text-slate-900">Belum ada SPK Aktif</p>
                                                    <p className="text-sm mt-1">Saat ini tidak ada dokumen SPK yang berstatus disetujui atau diproduksi.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {orders.last_page > 1 && (
                            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 flex items-center justify-between">
                                <div className="text-sm text-slate-500">
                                    Menampilkan <span className="font-medium text-slate-900">{orders.from}</span> sampai <span className="font-medium text-slate-900">{orders.to}</span> dari <span className="font-medium text-slate-900">{orders.total}</span> data
                                </div>
                                <div className="flex gap-2">
                                    {orders.links.map((link, i) => {
                                        const classes = `px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${link.active
                                                ? 'bg-indigo-600 text-white shadow'
                                                : link.url
                                                    ? 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
                                                    : 'bg-slate-50 text-slate-300 border border-slate-200 cursor-not-allowed'
                                            }`;

                                        return link.url ? (
                                            <Link
                                                key={i}
                                                href={link.url}
                                                className={classes}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ) : (
                                            <span
                                                key={i}
                                                className={classes}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                </PageContainer>
            </AuthenticatedLayout>
        );
    }
