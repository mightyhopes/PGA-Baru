import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import PageContainer from '@/Components/PageContainer';
import PageHeader from '@/Components/PageHeader';
import { useState } from 'react';
import Modal from '@/Components/Modal';
import SimplePagination from '@/Components/SimplePagination';
import { IconPencil, IconTrash, IconEye, IconUsers } from '@/Components/UI/Icons';

export default function Index({ users }) {
    const { flash } = usePage().props;
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [deleteUser, setDeleteUser] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const openDeleteModal = (user) => setDeleteUser(user);
    const closeDeleteModal = () => setDeleteUser(null);

    const confirmDelete = () => {
        if (deleteUser) {
            router.delete(route('users.destroy', deleteUser.id), {
                onSuccess: () => closeDeleteModal(),
            });
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = filterRole ? user.role === filterRole : true;
        
        let matchesStatus = true;
        if (filterStatus === '1') matchesStatus = user.is_active === 1;
        if (filterStatus === '0') matchesStatus = user.is_active === 0;

        return matchesSearch && matchesRole && matchesStatus;
    });

    // Pagination logic
    const totalItems = filteredUsers.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const currentUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // Reset page to 1 when filters change
    const handleSearchChange = (e) => { setSearchTerm(e.target.value); setCurrentPage(1); };
    const handleRoleChange = (e) => { setFilterRole(e.target.value); setCurrentPage(1); };
    const handleStatusChange = (e) => { setFilterStatus(e.target.value); setCurrentPage(1); };

    return (
        <AuthenticatedLayout>
            <Head title="Manajemen Pengguna" />

            <PageContainer>
                    
                    {/* Header */}
                    <PageHeader 
                        title="Manajemen Pengguna"
                        description="Kelola akses, role, dan akun karyawan (Super Admin)"
                        icon={IconUsers} // Note: the icon previously was an inline SVG, we'll import IconUsers
                    >
                        <div className="flex shrink-0 gap-3">
                            <Link
                                href={route('users.create')}
                                className="inline-flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-white/30 transition-colors"
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                </svg>
                                Tambah Pengguna
                            </Link>
                        </div>
                    </PageHeader>

                    {/* Alerts */}
                    {flash?.message && (
                        <div className="mb-6 rounded-2xl border border-emerald-200/60 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <p className="text-sm font-semibold text-emerald-800">{flash.message}</p>
                            </div>
                        </div>
                    )}

                    {flash?.error && (
                        <div className="mb-6 rounded-2xl border border-rose-200/60 bg-gradient-to-r from-rose-50 to-pink-50 p-4 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </div>
                                <p className="text-sm font-semibold text-rose-800">{flash.error}</p>
                            </div>
                        </div>
                    )}

                    {/* Table Card */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                        <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />

                        {/* Search & Filters */}
                        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                            <div className="relative flex-1">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Cari nama atau email..."
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                    className="block w-full rounded-xl border-0 py-2.5 pl-10 pr-4 text-sm text-slate-900 ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 bg-slate-50 hover:bg-slate-100 transition-colors"
                                />
                            </div>
                            <div className="flex shrink-0 gap-2">
                                <select 
                                    value={filterRole}
                                    onChange={handleRoleChange}
                                    className="rounded-xl border-0 py-2.5 pl-4 pr-10 text-sm text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-blue-600 bg-slate-50 hover:bg-slate-100 transition-colors"
                                >
                                    <option value="">Semua Role</option>
                                    <option value="super_admin">Super Admin</option>
                                    <option value="atasan">Atasan</option>
                                    <option value="admin_po">Admin PO</option>
                                    <option value="admin_gudang">Admin Gudang</option>
                                    <option value="produksi">Produksi</option>
                                </select>
                                <select 
                                    value={filterStatus}
                                    onChange={handleStatusChange}
                                    className="rounded-xl border-0 py-2.5 pl-4 pr-10 text-sm text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-blue-600 bg-slate-50 hover:bg-slate-100 transition-colors"
                                >
                                    <option value="">Semua Status</option>
                                    <option value="1">Aktif</option>
                                    <option value="0">Non-aktif</option>
                                </select>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <th className="px-6 py-4 text-center">Nama</th>
                                        <th className="px-6 py-4 text-center">Email</th>
                                        <th className="px-6 py-4 text-center">Role</th>
                                        <th className="px-6 py-4 text-center">Status</th>
                                        <th className="px-6 py-4 text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {currentUsers.length > 0 ? (
                                        currentUsers.map((user) => (
                                            <tr key={user.id} className="transition-colors hover:bg-slate-50/70 text-center">
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-slate-900">{user.name}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-slate-500">{user.email}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${user.is_active ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-rose-50 text-rose-700 ring-rose-600/20'}`}>
                                                        <span className={`h-1.5 w-1.5 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                                        {user.is_active ? 'Aktif' : 'Non-aktif'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex justify-center gap-1">
                                                        <Link
                                                            href={route('users.show', user.id)}
                                                            className="inline-flex items-center rounded-lg bg-sky-50 p-1.5 text-sky-600 transition-all hover:bg-sky-100 hover:text-sky-700"
                                                            title="Detail"
                                                        >
                                                            <IconEye className="h-4 w-4" />
                                                        </Link>
                                                        <Link
                                                            href={route('users.edit', user.id)}
                                                            className="inline-flex items-center rounded-lg bg-amber-50 p-1.5 text-amber-600 transition-all hover:bg-amber-100 hover:text-amber-700"
                                                            title="Edit"
                                                        >
                                                            <IconPencil className="h-4 w-4" />
                                                        </Link>
                                                        <button
                                                            onClick={() => openDeleteModal(user)}
                                                            className="inline-flex items-center rounded-lg bg-rose-50 p-1.5 text-rose-600 transition-all hover:bg-rose-100 hover:text-rose-700"
                                                            title="Hapus"
                                                        >
                                                            <IconTrash className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center">
                                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                                                    <svg className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                    </svg>
                                                </div>
                                                <p className="mt-4 text-sm font-semibold text-slate-900">Tidak ada pengguna</p>
                                                <p className="mt-1 text-xs text-slate-500">Pencarian tidak menemukan hasil atau data pengguna kosong.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <SimplePagination 
                            currentPage={currentPage} 
                            totalPages={totalPages} 
                            onPageChange={setCurrentPage} 
                            totalItems={totalItems} 
                        />
                    </div>
            </PageContainer>

            {/* Delete Modal */}
            <Modal show={!!deleteUser} onClose={closeDeleteModal} maxWidth="md">
                {deleteUser && (
                    <div className="p-6 text-center text-slate-800">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100">
                            <svg className="h-8 w-8 text-rose-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-slate-900">Konfirmasi Penghapusan</h3>
                        <p className="mt-2 text-sm text-slate-600">
                            Yakin ingin menghapus pengguna <span className="font-semibold text-slate-900">{deleteUser.name}</span>?
                        </p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                            <button
                                type="button"
                                onClick={closeDeleteModal}
                                className="w-full justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 sm:w-auto"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                className="w-full justify-center rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-200 transition-all hover:shadow-lg hover:shadow-rose-300 hover:-translate-y-0.5 sm:w-auto"
                            >
                                Ya, Hapus Pengguna
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
