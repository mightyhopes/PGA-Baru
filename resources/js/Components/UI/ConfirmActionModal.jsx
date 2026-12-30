import React, { useState } from 'react';
import Modal from '@/Components/Modal';
import { router, usePage } from '@inertiajs/react';

export default function ConfirmActionModal({ 
    isOpen, 
    onClose, 
    onConfirm,
    title = 'Konfirmasi', 
    message = 'Apakah Anda yakin?', 
    actionUrl, 
    actionMethod = 'post', 
    actionData = {},
    actionText = 'Konfirmasi', 
    actionColor = 'indigo',
    icon = null,
    hasInput = false,
    inputLabel = 'Alasan',
    inputRequired = false,
    inputPlaceholder = 'Tuliskan alasan...',
    inputKey = 'rejection_reason',
    inputType = 'textarea'
}) {
    const { errors } = usePage().props;
    const [processing, setProcessing] = useState(false);
    const [inputValue, setInputValue] = useState('');

    React.useEffect(() => {
        if (!isOpen) {
            setInputValue('');
        }
    }, [isOpen]);

    const handleAction = (e) => {
        e.preventDefault();
        if (onConfirm) {
            onConfirm();
        } else if (actionUrl) {
            setProcessing(true);
            const method = actionMethod.toLowerCase();
            
            const payload = { ...actionData };
            if (hasInput) {
                payload[inputKey] = inputValue;
            }
            
            if (method === 'delete' || method === 'get') {
                router[method](actionUrl, {
                    data: payload,
                    preserveScroll: true,
                    onSuccess: () => onClose(),
                    onFinish: () => setProcessing(false)
                });
            } else {
                router[method](actionUrl, payload, {
                    preserveScroll: true,
                    onSuccess: () => onClose(),
                    onFinish: () => setProcessing(false)
                });
            }
        } else {
            onClose();
        }
    };

    const colorConfigs = {
        indigo: {
            btn: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500 shadow-indigo-200 text-white',
            bg: 'bg-indigo-50',
            ring: 'ring-indigo-100',
            icon: 'text-indigo-600',
        },
        emerald: {
            btn: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 shadow-emerald-200 text-white',
            bg: 'bg-emerald-50',
            ring: 'ring-emerald-100',
            icon: 'text-emerald-600',
        },
        amber: {
            btn: 'bg-amber-500 hover:bg-amber-600 focus:ring-amber-500 shadow-amber-200 text-white',
            bg: 'bg-amber-50',
            ring: 'ring-amber-100',
            icon: 'text-amber-600',
        },
        rose: {
            btn: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 shadow-rose-200 text-white',
            bg: 'bg-rose-50',
            ring: 'ring-rose-100',
            icon: 'text-rose-600',
        },
    };

    const theme = colorConfigs[actionColor] || colorConfigs.indigo;

    return (
        <Modal show={isOpen} onClose={onClose} maxWidth="sm">
            <div className="relative p-6 overflow-hidden">
                {/* Decorative Background Blob */}
                <div className={`absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-50 pointer-events-none ${theme.bg}`}></div>
                
                <div className="relative z-10 flex flex-col items-center">
                    {/* Icon Container with subtle pulse ring */}
                    <div className={`relative flex items-center justify-center w-16 h-16 rounded-full ${theme.bg} ring-8 ${theme.ring} mb-5`}>
                        <div className={theme.icon}>
                            {icon || (
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                        </div>
                    </div>

                    {/* Text Content */}
                    <div className="text-center w-full">
                        <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">{title}</h3>
                        <p className="mt-2.5 text-sm text-slate-500 leading-relaxed px-2">
                            {message}
                        </p>
                    </div>

                    {hasInput && (
                        <div className="mt-5 w-full">
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 text-left">
                                {inputLabel} {inputRequired && <span className="text-rose-500 font-extrabold">*</span>}
                            </label>
                            {inputType === 'text' ? (
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={e => setInputValue(e.target.value)}
                                    placeholder={inputPlaceholder}
                                    className="w-full rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 text-sm shadow-sm transition-colors duration-200 font-medium"
                                />
                            ) : (
                                <textarea
                                    rows={3}
                                    value={inputValue}
                                    onChange={e => setInputValue(e.target.value)}
                                    placeholder={inputPlaceholder}
                                    className="w-full rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 text-sm shadow-sm transition-colors duration-200 resize-none font-medium"
                                />
                            )}
                        </div>
                    )}

                    {errors?.error && (
                        <div className="mt-4 w-full rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-600 text-left">
                            ⚠️ {errors.error}
                        </div>
                    )}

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
                            onClick={handleAction}
                            disabled={processing || (hasInput && inputRequired && !inputValue.trim())}
                            className={`flex-1 inline-flex justify-center items-center px-4 py-2.5 text-sm font-semibold border border-transparent rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${theme.btn}`}
                        >
                            {processing ? (
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : null}
                            {processing ? 'Memproses...' : actionText}
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
