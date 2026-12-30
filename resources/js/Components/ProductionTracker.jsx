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

export default function ProductionTracker({ steps = [], productionStatus = null, production = null, className = '' }) {
    if (!steps || steps.length === 0) return null;

    const totalProductionLoss = steps.reduce((sum, s) => sum + parseFloat(s.loss_qty || 0), 0);
    const totalProductionReject = steps.reduce((sum, s) => sum + parseFloat(s.reject_qty || 0), 0);
    const unit = production?.target_qty_kg ? 'kg' : (steps[0]?.unit || 'pcs');

    const formatNumber = (val) => {
        const num = parseFloat(val);
        if (isNaN(num)) return '0';
        return num.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    };

    // Get unique stages sorted by step_order
    const uniqueStages = [];
    const stageMap = {};
    steps.forEach(step => {
        if (!stageMap[step.step_name]) {
            stageMap[step.step_name] = true;
            uniqueStages.push({
                name: step.step_name,
                order: step.step_order,
                unit: step.unit,
            });
        }
    });
    uniqueStages.sort((a, b) => a.order - b.order);

    const displaySteps = [
        {
            id: 'spk_turun',
            step_name: 'SPK Turun',
            status: 'completed',
            updated_at: steps[0]?.created_at || null,
            stageSteps: [],
        },
        {
            id: 'barang_dikeluarkan',
            step_name: 'Bahan Dikeluarkan',
            status: production?.material_issued_at ? 'completed' : 'pending',
            updated_at: production?.material_issued_at || null,
            stageSteps: [],
        },
        ...uniqueStages.map(stage => {
            const stageSteps = steps.filter(s => s.step_name === stage.name).sort((a, b) => a.lot_number - b.lot_number);
            
            const allStepsCompleted = stageSteps.every(s => s.status === 'completed');
            const anyStepStarted = stageSteps.some(s => s.status === 'completed' || s.status === 'in_progress');
            
            let overallStatus = 'pending';
            if (allStepsCompleted && stageSteps.length > 0) {
                if (stage.name === 'Spinning') {
                    overallStatus = 'completed';
                } else {
                    const previousStage = uniqueStages.find(us => us.order === stage.order - 1);
                    if (previousStage) {
                        const prevStageSteps = steps.filter(s => s.step_name === previousStage.name);
                        const prevStageCompleted = prevStageSteps.every(s => s.status === 'completed');
                        if (!prevStageCompleted || prevStageSteps.length > stageSteps.length) {
                            overallStatus = 'in_progress';
                        } else {
                            overallStatus = 'completed';
                        }
                    } else {
                        overallStatus = 'completed';
                    }
                }
            } else if (anyStepStarted) {
                overallStatus = 'in_progress';
            }

            const totalLoss = stageSteps.reduce((sum, s) => sum + parseFloat(s.loss_qty || 0), 0);
            const totalReject = stageSteps.reduce((sum, s) => sum + parseFloat(s.reject_qty || 0), 0);

            return {
                id: stage.name,
                step_name: stage.name,
                status: overallStatus,
                stageSteps: stageSteps,
                loss_qty: totalLoss,
                reject_qty: totalReject,
                unit: stage.unit,
            };
        })
    ];

    return (
        <div className={`w-full py-2 ${className}`}>
            {/* Summary Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200/80">
                <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-sm">📊</span>
                    <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Akumulasi Hasil Produksi</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-100 px-3 py-1 rounded-xl shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                        <span className="text-xs text-rose-700">Total Susut: <strong className="font-extrabold text-rose-800">{formatNumber(totalProductionLoss)} {unit}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-100 px-3 py-1 rounded-xl shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                        <span className="text-xs text-amber-700">Total Reject: <strong className="font-extrabold text-amber-800">{formatNumber(totalProductionReject)} {unit}</strong></span>
                    </div>
                </div>
            </div>

            <div className="w-full overflow-x-auto">
                <div className="flex items-start min-w-[700px] md:min-w-full justify-between relative px-2 pb-4">
                {displaySteps.map((step, index) => {
                    const isCompleted = step.status === 'completed';
                    const isInProgress = step.status === 'in_progress';
                    const isPending = step.status === 'pending';
                    const isLast = index === displaySteps.length - 1;

                    return (
                        <div key={step.id || index} className="flex-1 relative group">
                            {/* Garis Penghubung antar step */}
                            {!isLast && (
                                <div className="absolute top-4 left-1/2 w-full px-2" style={{ transform: 'translateY(-50%)' }}>
                                    <div className={`h-1 w-full rounded-full transition-all duration-500 ${isCompleted && !isPending ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
                                </div>
                            )}

                            {/* Node Lingkaran */}
                            <div className="relative flex flex-col items-center z-10">
                                {/* Outer Ring for pulse effect if in progress */}
                                {isInProgress && (
                                    <span className="absolute flex h-8 w-8 top-0">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                    </span>
                                )}

                                <div 
                                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 shadow-sm ring-4 ring-white
                                        ${isCompleted ? 'bg-emerald-600 text-white shadow-emerald-200' : 
                                          isInProgress ? 'bg-amber-500 text-white shadow-amber-300 ring-amber-50' : 
                                          'bg-white border-2 border-slate-300 text-slate-300'}
                                    `}
                                >
                                    {isCompleted && <IconCheck className="w-4 h-4" />}
                                    {isInProgress && <IconDots className="w-4 h-4" />}
                                    {isPending && <span className="h-2.5 w-2.5 rounded-full bg-slate-300"></span>}
                                </div>
                                
                                {/* Labels */}
                                <div className="mt-3 text-center">
                                    <p className={`text-xs font-bold ${isCompleted ? 'text-emerald-700' : isInProgress ? 'text-amber-700' : 'text-slate-500'}`}>
                                        {step.step_name}
                                    </p>
                                    
                                    <div className="min-h-[1.5rem] mt-1 space-y-1">
                                        {step.stageSteps && step.stageSteps.length > 0 ? (
                                            <div className="flex flex-col items-center gap-0.5">
                                                {step.stageSteps.map(s => (
                                                    <span key={s.id} className="text-[10px] text-slate-500 font-medium">
                                                        L{s.lot_number}: <span className={s.status === 'completed' ? 'text-emerald-600 font-bold' : s.status === 'in_progress' ? 'text-amber-500 font-bold' : 'text-slate-400'}>
                                                            {s.status === 'completed' ? 'Selesai' : s.status === 'in_progress' ? 'Proses' : 'Menunggu'}
                                                        </span>
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <>
                                                {isInProgress && (
                                                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700">
                                                        Diproses
                                                    </span>
                                                )}
                                                {isCompleted && step.updated_at && (
                                                    <span className="block text-[10px] font-medium text-slate-400">
                                                        {new Date(step.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                    </span>
                                                )}
                                            </>
                                        )}

                                        {step.loss_qty > 0 && (
                                            <div className="flex justify-center mt-1">
                                                <span 
                                                    className="inline-flex items-center rounded-full bg-rose-50 px-1.5 py-0.5 text-[9px] font-semibold text-rose-600 ring-1 ring-inset ring-rose-500/10" 
                                                    title={`Total Susut: ${formatNumber(step.loss_qty)}`}
                                                >
                                                    Susut: {formatNumber(step.loss_qty)} {production?.target_qty_kg ? 'kg' : (step.unit || 'pcs')}
                                                </span>
                                            </div>
                                        )}

                                        {step.reject_qty > 0 && (
                                            <div className="flex justify-center mt-1">
                                                <span 
                                                    className="inline-flex items-center rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-500/10 cursor-help" 
                                                    title={`Total Reject: ${formatNumber(step.reject_qty)}`}
                                                >
                                                    Reject: {formatNumber(step.reject_qty)} {production?.target_qty_kg ? 'kg' : (step.unit || 'pcs')}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            </div>
        </div>
    );
}
