import React from 'react';
import Modal from '@/Components/Modal';
import { IconExclamation } from '@/Components/UI/Icons';
import { useForm } from '@inertiajs/react';

export default function ConfirmDeleteModal({ isOpen, onClose, title = 'Konfirmasi Hapus', message = 'Apakah Anda yakin?', deleteUrl }) {
    const { delete: destroy, processing } = useForm();

    const handleDelete = (e) => {
        e.preventDefault();
        if (deleteUrl) {
            destroy(deleteUrl, {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        }
    };

    return (
        <Modal show={isOpen} onClose={onClose} maxWidth="sm">
            <div className="relative p-6 overflow-hidden">
                {/* Decorative Background Blob */}
                <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-50 pointer-events-none bg-rose-50"></div>
                
                <div className="relative z-10 flex flex-col items-center">
                    {/* Icon Container with subtle pulse ring */}
                    <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-rose-50 ring-8 ring-rose-100 mb-5">
                        <div className="text-rose-600">
                            <IconExclamation className="w-8 h-8" />
                        </div>
                    </div>

                    {/* Text Content */}
                    <div className="text-center">
                        <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">{title}</h3>
                        <p className="mt-2.5 text-sm text-slate-500 leading-relaxed px-2">
                            {message}
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-8 flex flex-col-reverse sm:flex-row gap-3 w-full">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={processing}
                            className="flex-1 inline-flex justify-center items-center px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all disabled:opacity-50"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={processing}
                            className="flex-1 inline-flex justify-center items-center px-4 py-2.5 text-sm font-semibold border border-transparent rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 shadow-rose-200 text-white"
                        >
                            {processing ? (
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : null}
                            {processing ? 'Menghapus...' : 'Hapus'}
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
