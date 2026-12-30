import React from 'react';

function IconCheck({ className = 'w-4 h-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
        </svg>
    );
}

function IconDots({ className = 'w-4 h-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
        </svg>
    );
}

function IconExclamation({ className = 'w-4 h-4' }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
    );
}

export default function DeliveryTracker({ currentStatus = 'pending_approval', className = '' }) {
    // Definisi urutan dan status
    const STATUS_ORDER = ['pending_approval', 'approved', 'sedang_dikirim', 'selesai'];
    
    // Konversi status error/revisi ke tahap yang sesuai (tahap 1)
    const effectiveStatus = currentStatus === 'needs_revision' ? 'pending_approval' : currentStatus;
    const currentIndex = STATUS_ORDER.indexOf(effectiveStatus);

    const steps = [
        { id: 'pending_approval', name: 'Menunggu ACC' },
        { id: 'approved', name: 'Siap Dikirim' },
        { id: 'sedang_dikirim', name: 'Sedang Dikirim' },
        { id: 'selesai', name: 'Selesai' },
    ];

    return (
        <div className={`w-full py-4 ${className}`}>
            <div className="flex items-center w-full justify-between relative">
                {steps.map((step, index) => {
                    let stepStatus = 'pending';
                    if (index < currentIndex) {
                        stepStatus = 'completed';
                    } else if (index === currentIndex) {
                        if (currentStatus === 'needs_revision') {
                            stepStatus = 'error';
                        } else if (currentStatus === 'selesai') {
                            stepStatus = 'completed';
                        } else {
                            stepStatus = 'in_progress';
                        }
                    }

                    const isCompleted = stepStatus === 'completed';
                    const isInProgress = stepStatus === 'in_progress';
                    const isError = stepStatus === 'error';
                    const isPending = stepStatus === 'pending';
                    const isLast = index === steps.length - 1;

                    // Style garis penghubung
                    let lineClasses = "bg-slate-200";
                    if (!isLast) {
                        const nextIndex = index + 1;
                        if (currentIndex > index) {
                            lineClasses = "bg-indigo-500";
                        }
                    }

                    return (
                        <div key={step.id} className="flex-1 relative group">
                            {/* Garis Penghubung antar step */}
                            {!isLast && (
                                <div className="absolute top-4 left-1/2 w-full px-2" style={{ transform: 'translateY(-50%)' }}>
                                    <div className={`h-1 w-full rounded-full transition-all duration-500 ${lineClasses}`}></div>
                                </div>
                            )}

                            {/* Node Lingkaran */}
                            <div className="relative flex flex-col items-center z-10">
                                {/* Outer Ring for pulse effect if in progress or error */}
                                {isInProgress && (
                                    <span className="absolute flex h-8 w-8 top-0">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                    </span>
                                )}
                                {isError && (
                                    <span className="absolute flex h-8 w-8 top-0">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                    </span>
                                )}

                                <div 
                                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 shadow-sm ring-4 ring-white
                                        ${isCompleted ? 'bg-indigo-600 text-white shadow-indigo-200' : 
                                          isInProgress ? 'bg-indigo-500 text-white shadow-indigo-300 ring-indigo-50' : 
                                          isError ? 'bg-rose-500 text-white shadow-rose-300 ring-rose-50' :
                                          'bg-white border-2 border-slate-300 text-slate-300'}
                                    `}
                                >
                                    {isCompleted && <IconCheck className="w-4 h-4" />}
                                    {isInProgress && <IconDots className="w-4 h-4" />}
                                    {isError && <IconExclamation className="w-4 h-4" />}
                                    {isPending && <span className="h-2.5 w-2.5 rounded-full bg-slate-300"></span>}
                                </div>
                                
                                {/* Labels */}
                                <div className="mt-3 text-center">
                                    <p className={`text-xs font-bold ${isCompleted || isInProgress ? 'text-indigo-900' : isError ? 'text-rose-700' : 'text-slate-500'}`}>
                                        {step.name}
                                    </p>
                                    
                                    <div className="min-h-[1.5rem]">
                                        {isInProgress && (
                                            <span className="mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700">
                                                Saat Ini
                                            </span>
                                        )}
                                        {isError && (
                                            <span className="mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700">
                                                Revisi
                                            </span>
                                        )}
                                        {isCompleted && currentStatus === 'selesai' && isLast && (
                                            <span className="mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700">
                                                Tuntas
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
