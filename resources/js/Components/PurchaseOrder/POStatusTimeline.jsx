import React from 'react';

const steps = [
    { key: 'po_created', label: 'PO Dibuat' },
    { key: 'draft_document', label: 'Draft Dokumen' },
    { key: 'waiting_approval', label: 'Menunggu ACC' },
    { key: 'approved', label: 'Disetujui' },
    { key: 'raw_material', label: 'Bahan Baku' },
    { key: 'dyeing', label: 'Celup' },
    { key: 'production', label: 'Produksi' },
    { key: 'qc', label: 'QC' },
    { key: 'packing', label: 'Packing' },
    { key: 'shipping', label: 'Pengiriman' },
    { key: 'invoice', label: 'Invoice' },
    { key: 'completed', label: 'Selesai' },
];

export default function POStatusTimeline({ currentStatus = 'po_created' }) {
    const currentIndex = steps.findIndex((step) => step.key === currentStatus);

    return (
        <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex min-w-max items-start gap-3">
                {steps.map((step, index) => {
                    const active = index <= currentIndex;

                    return (
                        <div key={step.key} className="flex items-start gap-3">
                            <div className="flex flex-col items-center">
                                <div
                                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ring-4 ${
                                        active
                                            ? 'bg-sky-600 text-white ring-sky-100'
                                            : 'bg-slate-100 text-slate-500 ring-slate-50'
                                    }`}
                                >
                                    {index + 1}
                                </div>

                                <span className="mt-2 max-w-24 text-center text-xs font-medium text-slate-600">
                                    {step.label}
                                </span>
                            </div>

                            {index < steps.length - 1 && (
                                <div
                                    className={`mt-4 h-1 w-12 rounded-full ${
                                        active ? 'bg-sky-600' : 'bg-slate-200'
                                    }`}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}