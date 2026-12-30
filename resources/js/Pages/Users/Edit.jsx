import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import FormField, { inputClass, selectClass } from '@/Components/UI/FormField';
import { IconArrowLeft } from '@/Components/UI/Icons';

export default function Edit({ user }) {
    const { data, setData, put, processing, errors } = useForm({
        name: user.name,
        email: user.email,
        password: '',
        password_confirmation: '',
        role: user.role,
        is_active: user.is_active,
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('users.update', user.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Edit Pengguna" />

            <div className="min-h-screen py-6 lg:py-8">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">

                    {/* Back */}
                    <Link
                        href={route('users.index')}
                        className="group mb-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-inset ring-slate-200/60 backdrop-blur-sm transition-all hover:bg-white hover:text-blue-600 hover:shadow hover:ring-blue-300"
                    >
                        <IconArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Kembali ke Manajemen Pengguna
                    </Link>

                    {/* Header */}
                    <div className="mb-6 flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200">
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                Edit Pengguna: {user.name}
                            </h1>
                            <p className="mt-0.5 text-sm text-slate-500">
                                Perbarui informasi akun, role, atau ubah password.
                            </p>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={submit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />

                        <div className="p-6 lg:p-8">
                            <div className="mb-6">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Informasi Dasar</h2>
                                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                                    <FormField label="Nama Lengkap" error={errors.name} required>
                                        <input
                                            id="name"
                                            name="name"
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className={inputClass}
                                            placeholder="John Doe"
                                        />
                                    </FormField>

                                    <FormField label="Email" error={errors.email} required>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className={inputClass}
                                            placeholder="john@example.com"
                                        />
                                    </FormField>
                                </div>
                            </div>

                            <div className="my-6 border-t border-dashed border-slate-200" />

                            <div className="mb-6">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Akses & Keamanan</h2>
                                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                                    <FormField label="Role Akses" error={errors.role} required>
                                        <select
                                            id="role"
                                            name="role"
                                            value={data.role}
                                            onChange={(e) => setData('role', e.target.value)}
                                            className={selectClass}
                                        >
                                            <option value="super_admin">Super Admin</option>
                                            <option value="atasan">Atasan</option>
                                            <option value="admin_po">Admin PO</option>
                                            <option value="admin_gudang">Admin Gudang</option>
                                            <option value="produksi">Produksi</option>
                                        </select>
                                    </FormField>

                                    <FormField label="Status Akun" error={errors.is_active} required>
                                        <select
                                            id="is_active"
                                            name="is_active"
                                            value={data.is_active ? '1' : '0'}
                                            onChange={(e) => setData('is_active', e.target.value === '1')}
                                            className={selectClass}
                                        >
                                            <option value="1">Aktif</option>
                                            <option value="0">Non-aktif (Blokir)</option>
                                        </select>
                                    </FormField>
                                </div>
                            </div>

                            <div className="my-6 border-t border-dashed border-slate-200" />

                            <div className="mb-6">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Ubah Password</h2>
                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500">Opsional</span>
                                </div>
                                <p className="mt-1 text-xs text-slate-500">Kosongkan kolom di bawah ini jika tidak ingin mengubah password.</p>
                                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                                    <FormField label="Password Baru" error={errors.password}>
                                        <input
                                            id="password"
                                            name="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            className={inputClass}
                                            placeholder="••••••••"
                                        />
                                    </FormField>

                                    <FormField label="Konfirmasi Password Baru" error={errors.password_confirmation}>
                                        <input
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            type="password"
                                            value={data.password_confirmation}
                                            onChange={(e) => setData('password_confirmation', e.target.value)}
                                            className={inputClass}
                                            placeholder="••••••••"
                                        />
                                    </FormField>
                                </div>
                            </div>

                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4 lg:px-8">
                            <div className="flex gap-3">
                                <Link
                                    href={route('users.index')}
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:shadow-md"
                                >
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition-all hover:shadow-lg hover:shadow-blue-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-md"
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
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                            </svg>
                                            Simpan Perubahan
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
