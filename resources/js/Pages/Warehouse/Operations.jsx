import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { IconTruck, IconBeaker, IconScale, IconPackage, IconCube, IconDocument, IconClipboardDocumentCheck } from '@/Components/UI/Icons';

function ActionCard({ title, description, href, icon: Icon, colorFrom, colorTo, shadowColor }) {
    return (
        <Link
            href={href}
            className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-slate-300 hover:ring-1 hover:ring-slate-300"
        >
            <div className="flex items-start justify-between gap-4">
                <div className={`flex shrink-0 h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${colorFrom} ${colorTo} text-white shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                    <Icon className="h-7 w-7" />
                </div>
                
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-colors duration-300 group-hover:bg-blue-50 group-hover:text-blue-600">
                    <svg className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                </div>
            </div>
            
            <div className="mt-5 flex-1">
                <h3 className="text-lg font-bold text-slate-900 transition-colors duration-300 group-hover:text-blue-700">
                    {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {description}
                </p>
            </div>
            
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 transition-colors duration-300 group-hover:border-blue-100">
                <span className="text-sm font-bold text-slate-400 transition-colors duration-300 group-hover:text-blue-600">
                    Mulai Operasional
                </span>
                <span className={`inline-block h-2 w-2 rounded-full bg-gradient-to-r ${colorFrom} ${colorTo} shadow-sm transition-transform duration-300 group-hover:scale-150`} />
            </div>
        </Link>
    );
}

export default function Operations() {
    const { auth } = usePage().props;
    const userRole = auth.user.role;
    const canKirimCelup = ['super_admin', 'admin_po', 'atasan'].includes(userRole);

    return (
        <AuthenticatedLayout>
            <Head title="Pusat Operasional" />

            <PageContainer>
                    
                    <PageHeader 
                        title="Pusat Operasional"
                        description="Pilih jenis operasional yang ingin Anda lakukan. Pastikan Anda memiliki dokumen referensi fisik sebelum memasukkan data ke dalam sistem."
                        icon={IconCube}
                    />

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <ActionCard
                            title="Keluarkan Bahan SPK"
                            description="Keluarkan bahan baku dari gudang ke tim Produksi berdasarkan antrean SPK aktif."
                            href={route('production.index')}
                            icon={IconDocument}
                            colorFrom="from-indigo-400"
                            colorTo="to-blue-600"
                            shadowColor="shadow-blue-500/30"
                        />

                        <ActionCard
                            title="Penerimaan PO Supplier"
                            description="Pantau sisa kuantitas barang dari supplier dan catat penerimaan bahan baku / logistik ke gudang."
                            href={route('warehouse.outgoing-orders.index')}
                            icon={IconTruck}
                            colorFrom="from-emerald-400"
                            colorTo="to-teal-600"
                            shadowColor="shadow-teal-500/30"
                        />

                        <ActionCard
                            title="Pengiriman (Surat Jalan)"
                            description="Buat dan kelola Surat Jalan untuk pengiriman barang ke pihak luar."
                            href={route('po.delivery-orders.index')}
                            icon={IconTruck}
                            colorFrom="from-rose-400"
                            colorTo="to-red-600"
                            shadowColor="shadow-red-500/30"
                        />

                        <ActionCard
                            title="Pemakaian Logistik"
                            description="Catat pengeluaran dan pemakaian bahan logistik atau alat kirim (non-produksi)."
                            href={route('warehouse.logistic-usages.create')}
                            icon={IconClipboardDocumentCheck}
                            colorFrom="from-orange-400"
                            colorTo="to-rose-500"
                            shadowColor="shadow-orange-500/30"
                        />



                        <ActionCard
                            title="Kelola PO Celup"
                            description="Buat, kirim, dan terima hasil maklon celup melalui dokumen Purchase Order."
                            href={route('po.dyeing-orders.index')}
                            icon={IconDocument}
                            colorFrom="from-fuchsia-400"
                            colorTo="to-pink-600"
                            shadowColor="shadow-pink-500/30"
                        />

                        {canKirimCelup && (
                            <ActionCard
                                title="Kirim Maklon Celup"
                                description="Keluarkan bahan dari gudang untuk dikirim ke PT Celup / Dyeing Partner."
                                href={route('po.dyeing-orders.create')}
                                icon={IconBeaker}
                                colorFrom="from-violet-500"
                                colorTo="to-purple-600"
                                shadowColor="shadow-purple-500/30"
                            />
                        )}

                        <ActionCard
                            title="Penyesuaian & Susut"
                            description="Lihat riwayat pergerakan stok untuk mengecek atau melacak penyusutan dan penyesuaian."
                            href={route('warehouse.stock-movements.index')}
                            icon={IconScale}
                            colorFrom="from-amber-400"
                            colorTo="to-orange-500"
                            shadowColor="shadow-orange-500/30"
                        />
                    </div>
            </PageContainer>
        </AuthenticatedLayout>
    );
}
