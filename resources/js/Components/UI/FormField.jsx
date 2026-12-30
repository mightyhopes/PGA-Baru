import React from 'react';

export default function FormField({ label, error, hint, required, children }) {
    return (
        <div className="space-y-1.5">
            <label className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                {label}
                {required && <span className="text-rose-500">*</span>}
            </label>
            {children}
            {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
            {error && (
                <p className="flex items-center gap-1 text-xs font-medium text-rose-600">
                    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                    </svg>
                    {error}
                </p>
            )}
        </div>
    );
}

export const inputClass = 'w-full rounded-xl border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition-all focus:border-pga-blue focus:ring-2 focus:ring-blue-100 hover:border-slate-300';
export const selectClass = 'w-full rounded-xl border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition-all focus:border-pga-blue focus:ring-2 focus:ring-blue-100 hover:border-slate-300';
