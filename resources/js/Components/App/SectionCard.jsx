import React from 'react';

export default function SectionCard({ title, description, children }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            {(title || description) && (
                <div className="border-b border-slate-200 px-6 py-4">
                    {title && (
                        <h2 className="text-base font-semibold text-slate-900">
                            {title}
                        </h2>
                    )}
                    {description && (
                        <p className="mt-1 text-sm text-slate-500">
                            {description}
                        </p>
                    )}
                </div>
            )}

            <div className="p-6">{children}</div>
        </div>
    );
}