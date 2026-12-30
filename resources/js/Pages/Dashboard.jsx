import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import StatCard from '@/Components/StatCard';

// ─── Icons ───────────────────────────────────────────────────────────────────

const IcoGrid = ({ className = 'h-5 w-5' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
    </svg>
);

const IcoArrow = ({ className = 'h-4 w-4' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
    </svg>
);

const IcoLock = ({ className = 'h-5 w-5' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
    </svg>
);

const IcoPO = ({ className = 'h-6 w-6' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
);

const IcoApproval = ({ className = 'h-6 w-6' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.125 2.25h-4.5c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125v-9M10.125 2.25h.375a9 9 0 0 1 9 9v.375M10.125 2.25A3.375 3.375 0 0 1 13.5 5.625v1.5c0 .621.504 1.125 1.125 1.125h1.5a3.375 3.375 0 0 1 3.375 3.375M9 15l2.25 2.25L15 12" />
    </svg>
);

const IcoWarehouse = ({ className = 'h-6 w-6' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
);


const IcoProduction = ({ className = 'h-6 w-6' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
);

const IcoUsers = ({ className = 'h-6 w-6' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
    </svg>
);

const IcoFinance = ({ className = 'h-6 w-6' }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
);

// ─── Role helpers ─────────────────────────────────────────────────────────────

const ROLE_LABELS = {
    super_admin: 'Super Admin',
    admin_gudang: 'Admin Gudang',
    admin_po: 'Admin PO',
    atasan: 'Atasan / Direktur',
    produksi: 'Staff Produksi',
};

// ─── ModuleCard ───────────────────────────────────────────────────────────────

function ModuleCard({ href, icon: Icon, iconBg, btnBg, hoverBorder, title, description, accessLabel, accessColor, ctaLabel, locked = false }) {
    const Wrapper = locked ? 'div' : Link;
    const wrapperProps = locked ? {} : { href };

    return (
        <Wrapper
            {...wrapperProps}
            className={[
                'group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300',
                locked
                    ? 'cursor-not-allowed border border-slate-200 opacity-60 grayscale-[50%]'
                    : `border border-slate-200 hover:-translate-y-1 hover:shadow-xl hover:border-${hoverBorder} hover:ring-1 hover:ring-${hoverBorder}/20`,
            ].join(' ')}
        >
            {/* Card body */}
            <div className="flex flex-1 flex-col p-6">
                {/* Icon + access badge */}
                <div className="mb-5 flex items-start justify-between gap-3">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-inner ${iconBg}`}>
                        <Icon className="h-6 w-6" />
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${accessColor}`}>
                        {accessLabel}
                    </span>
                </div>

                {/* Text */}
                <h3 className="mb-2 text-base font-extrabold text-slate-900 leading-snug group-hover:text-slate-800 transition-colors">
                    {title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500 line-clamp-2">
                    {description}
                </p>
            </div>

            {/* Footer CTA */}
            <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-4">
                {locked ? (
                    <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-200/50 px-4 py-2.5 text-xs font-bold text-slate-500">
                        <IcoLock className="h-4 w-4" />
                        Terkunci
                    </div>
                ) : (
                    <div className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-md transition-all group-hover:shadow-lg ${btnBg}`}>
                        {ctaLabel || 'Buka Modul'}
                        <IcoArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                )}
            </div>
        </Wrapper>
    );
}

// ─── QuickStat ────────────────────────────────────────────────────────────────

function QuickStat({ value, label, change, changeType = 'neutral', icon: Icon, iconBg }) {
    return (
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center justify-between mb-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
                    <Icon className="h-5 w-5" />
                </div>
                {change && (
                    <div className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${changeType === 'up'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                        }`}>
                        {changeType === 'up' ? <IcoTrendUp /> : <IcoClock />}
                        {change}
                    </div>
                )}
            </div>
            <div>
                <div className="text-3xl font-extrabold tracking-tight text-slate-900">{value}</div>
                <div className="mt-1 text-sm font-medium text-slate-500">{label}</div>
            </div>
        </div>
    );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function Dashboard({ stats }) {
    const user = usePage().props.auth.user;

    const canAccessWarehouse = ['super_admin', 'admin_gudang', 'atasan'].includes(user.role);
    const canAccessUsers = user.role === 'super_admin';
    const canAccessProduction = ['super_admin', 'atasan', 'produksi'].includes(user.role);
    const canAccessFinance = ['super_admin', 'finance', 'atasan'].includes(user.role);
    const isAtasan = user.role === 'atasan';

    const todayLabel = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return (
        <AuthenticatedLayout>
            <Head title="Portal Utama" />

            <PageContainer>

                {/* ── Page Header ── */}
                <PageHeader
                    title="Portal Utama"
                    description={
                        <>
                            Selamat datang kembali,{' '}
                            <span className="font-bold text-white">{user.name}</span>
                            {' '}—{' '}
                            <span className="font-medium text-white/90">{ROLE_LABELS[user.role] || user.role}</span>
                        </>
                    }
                    icon={IcoGrid}
                >

                    {/* Date pill */}
                    <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm sm:self-auto">
                        <span className="relative flex h-2.5 w-2.5 shrink-0">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                        </span>
                        {todayLabel}
                    </div>
                </PageHeader>

                {/* ── Quick Stats (only for roles with broader access) ── */}
                {['super_admin', 'atasan', 'admin_po'].includes(user.role) && stats && (
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6 animate-in fade-in slide-in-from-bottom-5 duration-700">
                        <StatCard
                            title="PO Aktif"
                            value={stats.active_po?.value || 0}
                            description={stats.active_po?.trend_label}
                            accentFrom="from-indigo-400"
                            accentTo="to-blue-500"
                        />
                        <StatCard
                            title="Butuh Persetujuan"
                            value={stats.pending_approval?.value || 0}
                            description="Menunggu review"
                            accentFrom="from-amber-400"
                            accentTo="to-orange-500"
                        />
                        <StatCard
                            title="Surat Jalan Terbit"
                            value={stats.delivery_orders?.value || 0}
                            description={stats.delivery_orders?.trend_label}
                            accentFrom="from-cyan-400"
                            accentTo="to-blue-500"
                        />
                        <StatCard
                            title="Order Celup"
                            value={stats.active_dyeing?.value || 0}
                            description="Bahan di PT Celup"
                            accentFrom="from-fuchsia-400"
                            accentTo="to-pink-500"
                        />
                        <StatCard
                            title="SPK Produksi"
                            value={stats.active_production?.value || 0}
                            description="Proses berjalan"
                            accentFrom="from-violet-400"
                            accentTo="to-purple-500"
                        />
                        <StatCard
                            title="PO Selesai"
                            value={stats.completed_po?.value || 0}
                            description="Bulan ini"
                            accentFrom="from-emerald-400"
                            accentTo="to-teal-500"
                        />
                    </div>
                )}

                {/* ── Divider ── */}

                {/* ── Module Grid ── */}
                <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">Modul Aplikasi</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {/* PO & Approval */}
                        {['super_admin', 'admin_po', 'atasan'].includes(user.role) && (
                            <ModuleCard
                                href={route('po.orders.index')}
                                icon={IcoPO}
                                iconBg="bg-gradient-to-br from-indigo-400 to-indigo-600"
                                btnBg="bg-indigo-600 hover:bg-indigo-700"
                                hoverBorder="indigo-500"
                                title="PO & Persetujuan"
                                description="Buat Purchase Order, otomatisasi dokumen SC/SPK/PI, dan proses persetujuan."
                                accessLabel="Akses Penuh"
                                accessColor="bg-indigo-100 text-indigo-800"
                            />
                        )}

                        {/* Warehouse */}
                        {canAccessWarehouse ? (
                            <ModuleCard
                                href={route('warehouse.dashboard')}
                                icon={IcoWarehouse}
                                iconBg="bg-gradient-to-br from-blue-400 to-blue-600"
                                btnBg="bg-blue-600 hover:bg-blue-700"
                                hoverBorder="blue-500"
                                title="Manajemen Gudang"
                                description="Manajemen stok bahan baku, penerimaan barang, dan makloon celup real-time."
                                accessLabel="Akses Penuh"
                                accessColor="bg-blue-100 text-blue-800"
                            />
                        ) : (
                            <ModuleCard
                                icon={IcoWarehouse}
                                iconBg="bg-slate-300"
                                btnBg=""
                                hoverBorder=""
                                title="Manajemen Gudang"
                                description="Hanya Admin Gudang dan Direktur yang memiliki wewenang untuk modul ini."
                                accessLabel="Tidak Ada Akses"
                                accessColor="bg-slate-100 text-slate-500"
                                locked
                            />
                        )}

                        {/* Production */}
                        {canAccessProduction ? (
                            <ModuleCard
                                href={route('production.dashboard')}
                                icon={IcoProduction}
                                iconBg="bg-gradient-to-br from-violet-400 to-violet-600"
                                btnBg="bg-violet-600 hover:bg-violet-700"
                                hoverBorder="violet-500"
                                title="Modul Produksi"
                                description="Lacak dan kelola operasional produksi dari Spinning hingga Packing."
                                accessLabel="Akses Penuh"
                                accessColor="bg-violet-100 text-violet-800"
                            />
                        ) : (
                            <ModuleCard
                                icon={IcoProduction}
                                iconBg="bg-slate-300"
                                btnBg=""
                                hoverBorder=""
                                title="Modul Produksi"
                                description="Hanya tim produksi dan atasan yang dapat mengakses pemantauan lini produksi."
                                accessLabel="Tidak Ada Akses"
                                accessColor="bg-slate-100 text-slate-500"
                                locked
                            />
                        )}

                        {/* Finance */}
                        {canAccessFinance ? (
                            <ModuleCard
                                href={route('finance.dashboard')}
                                icon={IcoFinance}
                                iconBg="bg-gradient-to-br from-emerald-500 to-teal-600"
                                btnBg="bg-emerald-600 hover:bg-emerald-700"
                                hoverBorder="emerald-500"
                                title="Modul Finansial"
                                description="Pantau arus kas (ledger), rekap invoice, dan kelola tagihan maklon celup."
                                accessLabel="Akses Penuh"
                                accessColor="bg-emerald-100 text-emerald-800"
                            />
                        ) : (
                            <ModuleCard
                                icon={IcoFinance}
                                iconBg="bg-slate-300"
                                btnBg=""
                                hoverBorder=""
                                title="Modul Finansial"
                                description="Hanya tim finansial, direktur, dan super admin yang dapat mengakses pembukuan kas."
                                accessLabel="Tidak Ada Akses"
                                accessColor="bg-slate-100 text-slate-500"
                                locked
                            />
                        )}

                        {/* User Management */}
                        {canAccessUsers && (
                            <ModuleCard
                                href={route('users.index')}
                                icon={IcoUsers}
                                iconBg="bg-gradient-to-br from-slate-600 to-slate-800"
                                btnBg="bg-slate-800 hover:bg-slate-900"
                                hoverBorder="slate-600"
                                title="Manajemen Pengguna"
                                description="Tambah karyawan, atur peran akses, dan kelola hak pengguna di sistem."
                                accessLabel="Super Admin"
                                accessColor="bg-slate-200 text-slate-800"
                                ctaLabel="Kelola Pengguna"
                            />
                        )}
                    </div>
                </div>

                <div className="h-8" />
            </PageContainer>
        </AuthenticatedLayout>
    );
}