import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { IconArrowLeft } from '@/Components/UI/Icons';

export default function Show({ user }) {
    return (
        <AuthenticatedLayout>
            <Head title={`Detail Pengguna: ${user.name}`} />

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
                    <div className="mb-6 flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200 text-2xl font-bold uppercase">
                                {user.name.charAt(0)}
                            </div>
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                    {user.name}
                                </h1>
                                <p className="mt-0.5 text-sm text-slate-500">
                                    Detail informasi akun pengguna.
                                </p>
                            </div>
                        </div>
                        <Link
                            href={route('users.edit', user.id)}
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm ring-1 ring-inset ring-blue-200 transition-all hover:bg-blue-50 hover:shadow"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                            </svg>
                            Edit
                        </Link>
                    </div>

                    {/* Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
                        <div className="p-6 sm:p-8">
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                                <div className="sm:col-span-1">
                                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Nama Lengkap</dt>
                                    <dd className="mt-1 text-base font-semibold text-slate-900">{user.name}</dd>
                                </div>
                                <div className="sm:col-span-1">
                                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</dt>
                                    <dd className="mt-1 text-base font-medium text-slate-900">{user.email}</dd>
                                </div>
                                <div className="sm:col-span-1">
                                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Role Akses</dt>
                                    <dd className="mt-2">
                                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
                                            {user.role}
                                        </span>
                                    </dd>
                                </div>
                                <div className="sm:col-span-1">
                                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Status Akun</dt>
                                    <dd className="mt-2">
                                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${user.is_active ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-rose-50 text-rose-700 ring-rose-600/20'}`}>
                                            <span className={`h-1.5 w-1.5 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                            {user.is_active ? 'Aktif' : 'Non-aktif'}
                                        </span>
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
