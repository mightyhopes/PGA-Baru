import React, { useState } from 'react';
import { useForm, usePage, router } from '@inertiajs/react';
import { 
    IconCheck, 
    IconClock, 
    IconPlayCircle, 
    IconX,
    IconBox,
    IconAlertTriangle
} from '../Icons';
import Modal from '../Modal';

export default function ProductionTimeline({ steps, production }) {
    const { auth } = usePage().props;

    const formatNumber = (val) => {
        if (val === null || val === undefined || val === '') return '-';
        const num = parseFloat(val);
        if (isNaN(num)) return '-';
        return num.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    };

    const sanitizeDecimal = (val) => {
        // Replace all commas with dots
        let sanitized = val.replace(/,/g, '.');
        // Filter out non-numeric characters (only allow digits and dot)
        sanitized = sanitized.replace(/[^0-9.]/g, '');
        // Limit to only one dot
        const dotIndex = sanitized.indexOf('.');
        if (dotIndex !== -1) {
            sanitized = sanitized.substring(0, dotIndex + 1) + 
                        sanitized.substring(dotIndex + 1).replace(/\./g, '');
        }
        return sanitized;
    };

    const [selectedStep, setSelectedStep] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isRollbackModalOpen, setIsRollbackModalOpen] = useState(false);
    const [rollbackStep, setRollbackStep] = useState(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        output_qty: '',
        materials: [],
        loss_reason: '',
        reject_qty: '',
        reject_reason: '',
        notes: '',
        password: '',
    });

    const openUpdateModal = (step) => {
        setSelectedStep(step);
        if (step.step_name === 'Spinning') {
            let initialMaterials = [];
            if (step.step_materials && step.step_materials.length > 0) {
                initialMaterials = step.step_materials.map(sm => ({
                    material_id: sm.material_id,
                    name: sm.material?.name || 'Material',
                    color: sm.color || '-',
                    input_qty: sm.input_qty,
                    output_qty: sm.output_qty || '',
                    unit: sm.unit || 'kg'
                }));
            } else {
                const mats = production.purchase_order_item?.materials || [];
                initialMaterials = mats.map(m => ({
                    material_id: m.material_id,
                    name: m.material?.name || 'Material',
                    color: m.color || '-',
                    input_qty: parseFloat(m.qty_issued || 0) > 0 ? m.qty_issued : m.qty_needed,
                    output_qty: '',
                    unit: m.unit || 'kg'
                }));
            }
            setData({
                output_qty: step.output_qty || '',
                materials: initialMaterials,
                loss_reason: step.loss_reason || '',
                notes: step.notes || '',
            });
        } else {
            setData({
                output_qty: step.output_qty || '',
                materials: [],
                loss_reason: step.loss_reason || '',
                reject_qty: step.reject_qty || '',
                reject_reason: step.reject_reason || '',
                notes: step.notes || '',
            });
        }
        setIsModalOpen(true);
    };

    const openRollbackModal = (step) => {
        setRollbackStep(step);
        setData('password', '');
        setIsRollbackModalOpen(true);
    };

    const closeRollbackModal = () => {
        setIsRollbackModalOpen(false);
        setRollbackStep(null);
        clearErrors();
        reset('password');
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedStep(null);
        clearErrors();
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('production.steps.update', { production: production.id, step: selectedStep.id }), {
            onSuccess: () => closeModal(),
        });
    };

    const handleRollback = (e) => {
        e.preventDefault();
        post(route('production.steps.rollback', { production: production.id, step: rollbackStep?.id }), {
            onSuccess: () => closeRollbackModal(),
        });
    };

    const renderPenyusutanOtomatis = () => {
        if (!selectedStep || selectedStep.step_name === 'Spinning') return null;

        const inputQty = parseFloat(selectedStep.input_qty || 0);
        const outputQty = parseFloat(data.output_qty || 0);
        const rejectQty = ['Rajut/Mesin', 'Potong (Tip End)'].includes(selectedStep.step_name) 
            ? parseFloat(data.reject_qty || 0) 
            : 0;

        const lossQty = inputQty - outputQty;
        const goodQty = outputQty - rejectQty;

        return (
            <div className="space-y-3">
                <div className={`p-4 rounded-xl border flex items-center justify-between text-sm font-bold ${lossQty >= 0 ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                    <div className="flex items-center gap-2">
                        <IconAlertTriangle className={`w-4 h-4 ${lossQty >= 0 ? 'text-slate-400' : 'text-rose-500'}`} />
                        <span className="text-xs uppercase tracking-wider text-slate-400 font-extrabold block">Penyusutan Otomatis (Susut):</span>
                    </div>
                    <div className="text-right">
                        <span className="text-base font-extrabold">{Number(lossQty.toFixed(2)).toLocaleString('id-ID')}</span>{' '}
                        <span className="text-xs text-slate-500 font-normal">{production.target_qty_kg ? 'kg' : selectedStep.unit}</span>
                        {lossQty < 0 && (
                            <span className="block text-[10px] text-rose-500 font-medium mt-0.5">Output total melebihi input!</span>
                        )}
                    </div>
                </div>

                {['Rajut/Mesin', 'Potong (Tip End)'].includes(selectedStep.step_name) && (
                    <div className={`p-4 rounded-xl border flex items-center justify-between text-sm font-bold ${goodQty >= 0 ? 'bg-violet-50/50 border-violet-100 text-slate-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                        <div className="flex items-center gap-2">
                            <IconCheck className={`w-4 h-4 ${goodQty >= 0 ? 'text-violet-600' : 'text-rose-500'}`} />
                            <span className="text-xs uppercase tracking-wider text-slate-400 font-extrabold block">Hasil Bagus (Lolos QC ke Tahap Berikutnya):</span>
                        </div>
                        <div className="text-right">
                            <span className="text-base font-extrabold text-violet-700">{Number(goodQty.toFixed(2)).toLocaleString('id-ID')}</span>{' '}
                            <span className="text-xs text-slate-500 font-normal">{production.target_qty_kg ? 'kg' : selectedStep.unit}</span>
                            {goodQty < 0 && (
                                <span className="block text-[10px] text-rose-500 font-medium mt-0.5">Reject melebihi output total keseluruhan!</span>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Group steps by stage_name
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

    return (
        <div className="py-6">
            <div className="relative border-l-2 border-slate-200 ml-4 space-y-10">
                {uniqueStages.map((stage, index) => {
                    const stageSteps = steps.filter(s => s.step_name === stage.name).sort((a, b) => a.lot_number - b.lot_number);
                    
                    const allStepsCompleted = stageSteps.every(s => s.status === 'completed');
                    const anyStepStarted = stageSteps.some(s => s.status === 'completed' || s.status === 'in_progress');
                    
                    let overallStatus = 'pending';
                    if (allStepsCompleted && stageSteps.length > 0) {
                        if (stage.name === 'Spinning') {
                            overallStatus = 'completed';
                        } else {
                            // Check if previous stage has more lots completed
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

                    const isCompleted = overallStatus === 'completed';
                    const isInProgress = overallStatus === 'in_progress';
                    const isPending = overallStatus === 'pending';

                    // Compute WIP for this stage
                    const nextStage = uniqueStages.find(us => us.order === stage.order + 1);
                    let wipQty = 0;
                    if (nextStage) {
                        const nextStageSteps = steps.filter(s => s.step_name === nextStage.name);
                        const totalOutput = stageSteps.reduce((sum, s) => sum + parseFloat(s.output_qty || 0), 0);
                        const totalNextInput = nextStageSteps.reduce((sum, s) => sum + parseFloat(s.input_qty || 0), 0);
                        wipQty = Math.max(0, totalOutput - totalNextInput);
                    }

                    return (
                        <div key={stage.name} className="relative pl-8 group">
                            {/* Node Indicator */}
                            <div className={`absolute -left-[11px] top-1 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors
                                ${isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 
                                  isInProgress ? 'bg-amber-400 border-amber-400 text-white' : 
                                  'bg-white border-slate-300 text-slate-400'}
                            `}>
                                {isCompleted && <IconCheck className="w-3 h-3" />}
                                {isInProgress && <IconPlayCircle className="w-3 h-3 animate-pulse" />}
                                {isPending && <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />}
                            </div>

                            {/* Content */}
                            <div className={`p-5 rounded-2xl border transition-all ${isCompleted ? 'bg-emerald-50/20 border-emerald-100/60 shadow-sm' : isInProgress ? 'bg-amber-50/20 border-amber-100/60 shadow-sm' : 'bg-slate-50/40 border-slate-100/80 opacity-75'}`}>
                                <div className="flex items-center justify-between gap-4 mb-4">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h4 className={`font-bold text-base ${isCompleted ? 'text-emerald-800' : isInProgress ? 'text-amber-800' : 'text-slate-800'}`}>
                                            {stage.name}
                                        </h4>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider
                                            ${isCompleted ? 'bg-emerald-100 text-emerald-700' : 
                                              isInProgress ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}
                                        `}>
                                            {overallStatus === 'completed' ? 'Selesai' : overallStatus === 'in_progress' ? 'Diproses' : 'Menunggu'}
                                        </span>
                                        {wipQty > 0 && (
                                            <span className="text-[10px] bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-500/20 px-2 py-0.5 rounded-full font-extrabold">
                                                WIP (Sisa Antrean): {formatNumber(wipQty)} kg
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Lot progress table */}
                                {stage.name !== 'Kirim' ? (
                                    stageSteps.length > 0 ? (
                                        stage.name === 'Spinning' ? (
                                            <div className="border border-slate-200/80 rounded-xl overflow-hidden shadow-sm bg-white">
                                                <table className="w-full text-sm text-left border-collapse">
                                                    <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-200">
                                                        <tr>
                                                            <th className="px-4 py-2 border-r border-slate-200/60">Lot</th>
                                                            <th className="px-4 py-2">Bahan Baku</th>
                                                            <th className="px-4 py-2 text-right">Input</th>
                                                            <th className="px-4 py-2 text-right">Output</th>
                                                            <th className="px-4 py-2 text-right">Susut</th>
                                                            <th className="px-4 py-2 text-center border-l border-slate-200/60">Status</th>
                                                            <th className="px-4 py-2 text-right border-l border-slate-200/60">Aksi</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {stageSteps.map((step) => {
                                                            const stepMats = step.step_materials || [];
                                                            const rowSpanCount = stepMats.length || 1;
                                                            
                                                            const isStepCompleted = step.status === 'completed';
                                                            const isStepInProgress = step.status === 'in_progress';
                                                            const isStepPending = step.status === 'pending';
                                                            
                                                            return (
                                                                <React.Fragment key={step.id}>
                                                                    {stepMats.map((sm, smIdx) => (
                                                                        <tr key={sm.id || smIdx} className="hover:bg-slate-50/40">
                                                                            {smIdx === 0 && (
                                                                                <td className="px-4 py-3 font-extrabold text-slate-800 align-middle border-r border-slate-200/60 bg-slate-50/30 text-center" rowSpan={rowSpanCount}>
                                                                                    Lot {step.lot_number}
                                                                                </td>
                                                                            )}
                                                                            <td className="px-4 py-3 font-medium text-slate-700">
                                                                                <span>{sm.material?.name || 'Material'}</span>
                                                                                {sm.color && <span className="text-slate-400 font-normal ml-1">({sm.color})</span>}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-right text-slate-700 font-semibold">{formatNumber(sm.input_qty)} {sm.unit || 'kg'}</td>
                                                                            <td className="px-4 py-3 text-right text-slate-700 font-semibold">{isStepPending ? '-' : `${formatNumber(sm.output_qty)} ${sm.unit || 'kg'}`}</td>
                                                                            <td className={`px-4 py-3 text-right font-bold ${sm.loss > 0 ? 'text-rose-600' : 'text-slate-500'}`}>{isStepPending ? '-' : `${formatNumber(sm.loss)} ${sm.unit || 'kg'}`}</td>
                                                                            
                                                                            {smIdx === 0 && (
                                                                                <>
                                                                                    <td className="px-4 py-3 text-center align-middle border-l border-slate-200/60" rowSpan={rowSpanCount}>
                                                                                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide
                                                                                            ${isStepCompleted ? 'bg-emerald-100 text-emerald-800' : 
                                                                                              isStepInProgress ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}
                                                                                        `}>
                                                                                            {step.status === 'completed' ? 'Selesai' : step.status === 'in_progress' ? 'Diproses' : 'Menunggu'}
                                                                                        </span>
                                                                                    </td>
                                                                                    <td className="px-4 py-3 text-right align-middle border-l border-slate-200/60" rowSpan={rowSpanCount}>
                                                                                        <div className="flex items-center justify-end gap-1.5">
                                                                                            {isStepInProgress && !['admin_po', 'admin_gudang'].includes(auth?.user?.role) && (
                                                                                                <button
                                                                                                    onClick={() => openUpdateModal(step)}
                                                                                                    className="px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded shadow-sm transition-colors flex items-center gap-1"
                                                                                                >
                                                                                                    <IconCheck className="w-3.5 h-3.5" />
                                                                                                    Update
                                                                                                </button>
                                                                                            )}
                                                                                            {auth?.user?.role === 'super_admin' && (isStepCompleted || isStepInProgress) && (
                                                                                                <button
                                                                                                    onClick={() => openRollbackModal(step)}
                                                                                                    className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold rounded shadow-sm transition-colors flex items-center gap-1"
                                                                                                    title="Batalkan (Rollback)"
                                                                                                >
                                                                                                    <IconX className="w-3.5 h-3.5" />
                                                                                                    Rollback
                                                                                                </button>
                                                                                            )}
                                                                                        </div>
                                                                                    </td>
                                                                                </>
                                                                            )}
                                                                        </tr>
                                                                    ))}
                                                                </React.Fragment>
                                                            );
                                                        })}
                                                    </tbody>
                                                    <tfoot className="bg-slate-50/60 font-bold border-t border-slate-200">
                                                        <tr>
                                                            <td className="px-4 py-2.5 text-slate-700 border-r border-slate-200/60" colSpan={2}>Total</td>
                                                            <td className="px-4 py-2.5 text-right text-slate-700">
                                                                {formatNumber(stageSteps.reduce((sum, s) => sum + parseFloat(s.input_qty || 0), 0))} kg
                                                            </td>
                                                            <td className="px-4 py-2.5 text-right text-slate-700">
                                                                {formatNumber(stageSteps.reduce((sum, s) => sum + parseFloat(s.output_qty || 0), 0))} kg
                                                            </td>
                                                            <td className="px-4 py-2.5 text-right text-rose-600">
                                                                {formatNumber(stageSteps.reduce((sum, s) => sum + parseFloat(s.loss_qty || 0), 0))} kg
                                                            </td>
                                                            <td className="border-l border-slate-200/60" colSpan={2}></td>
                                                        </tr>
                                                    </tfoot>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="border border-slate-200/80 rounded-xl overflow-hidden shadow-sm bg-white">
                                                <table className="w-full text-sm text-left border-collapse">
                                                    <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-200">
                                                        <tr>
                                                            <th className="px-4 py-2">Lot</th>
                                                            <th className="px-4 py-2 text-right">Input</th>
                                                            <th className="px-4 py-2 text-right">Output</th>
                                                            <th className="px-4 py-2 text-right">Reject</th>
                                                            <th className="px-4 py-2 text-right">Susut</th>
                                                            <th className="px-4 py-2 text-center border-l border-slate-200/60">Status</th>
                                                            <th className="px-4 py-2 text-right border-l border-slate-200/60">Aksi</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {stageSteps.map((step) => {
                                                            const isStepCompleted = step.status === 'completed';
                                                            const isStepInProgress = step.status === 'in_progress';
                                                            const isStepPending = step.status === 'pending';
                                                            
                                                            const prevStageStep = steps.find(s => s.lot_number === step.lot_number && s.step_order === step.step_order - 1);
                                                            const canUpdate = production.status !== 'pending' && !isStepCompleted && (!prevStageStep || prevStageStep.status === 'completed');

                                                            return (
                                                                 <tr key={step.id} className="hover:bg-slate-50/40">
                                                                    <td className="px-4 py-3 font-extrabold text-slate-800 bg-slate-50/10">Lot {step.lot_number}</td>
                                                                    <td className="px-4 py-3 text-right text-slate-700 font-semibold">{step.input_qty !== null ? `${formatNumber(step.input_qty)} ${production.target_qty_kg ? 'kg' : step.unit}` : '-'}</td>
                                                                    <td className="px-4 py-3 text-right text-slate-700 font-semibold">{step.output_qty !== null ? `${formatNumber(step.output_qty)} ${production.target_qty_kg ? 'kg' : step.unit}` : '-'}</td>
                                                                    <td className={`px-4 py-3 text-right font-semibold ${parseFloat(step.reject_qty) > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                                                                        {step.reject_qty !== null && parseFloat(step.reject_qty) > 0 ? (
                                                                            <span title={step.reject_reason} className="cursor-help underline decoration-dotted decoration-amber-400 font-bold">
                                                                                {formatNumber(step.reject_qty)} {production.target_qty_kg ? 'kg' : step.unit}
                                                                            </span>
                                                                        ) : '-'}
                                                                    </td>
                                                                    <td className={`px-4 py-3 text-right font-bold ${step.loss_qty > 0 ? 'text-rose-600' : 'text-slate-500'}`}>{step.loss_qty !== null ? `${formatNumber(step.loss_qty)} ${production.target_qty_kg ? 'kg' : step.unit}` : '-'}</td>
                                                                    <td className="px-4 py-3 text-center border-l border-slate-200/60">
                                                                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide
                                                                            ${isStepCompleted ? 'bg-emerald-100 text-emerald-800' : 
                                                                              isStepInProgress ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}
                                                                        `}>
                                                                            {step.status === 'completed' ? 'Selesai' : step.status === 'in_progress' ? 'Diproses' : 'Menunggu'}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-4 py-3 text-right border-l border-slate-200/60">
                                                                        <div className="flex items-center justify-end gap-1.5">
                                                                            {canUpdate && isStepPending && stage.name !== 'Kirim' && !['admin_po', 'admin_gudang'].includes(auth?.user?.role) && (
                                                                                <button
                                                                                    onClick={(e) => {
                                                                                        e.preventDefault();
                                                                                        router.post(route('production.steps.start', [production.id, step.id]));
                                                                                    }}
                                                                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded shadow-sm transition-colors flex items-center gap-1"
                                                                                >
                                                                                    <IconPlayCircle className="w-3.5 h-3.5" />
                                                                                    Mulai
                                                                                </button>
                                                                            )}
                                                                            {isStepInProgress && stage.name !== 'Kirim' && !['admin_po', 'admin_gudang'].includes(auth?.user?.role) && (
                                                                                <button
                                                                                    onClick={() => openUpdateModal(step)}
                                                                                    className="px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded shadow-sm transition-colors flex items-center gap-1"
                                                                                >
                                                                                    <IconCheck className="w-3.5 h-3.5" />
                                                                                    Update
                                                                                </button>
                                                                            )}
                                                                            {auth?.user?.role === 'super_admin' && (isStepCompleted || (isStepInProgress && (step.output_qty || step.loss_qty))) && stage.name !== 'Kirim' && (
                                                                                <button
                                                                                    onClick={() => openRollbackModal(step)}
                                                                                    className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold rounded shadow-sm transition-colors flex items-center gap-1"
                                                                                    title="Batalkan (Rollback)"
                                                                                >
                                                                                    <IconX className="w-3.5 h-3.5" />
                                                                                    Rollback
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                    <tfoot className="bg-slate-50/60 font-bold border-t border-slate-200">
                                                        <tr>
                                                            <td className="px-4 py-2.5 text-slate-700">Total</td>
                                                            <td className="px-4 py-2.5 text-right text-slate-700">
                                                                {formatNumber(stageSteps.reduce((sum, s) => sum + parseFloat(s.input_qty || 0), 0))} {production.target_qty_kg ? 'kg' : stage.unit}
                                                            </td>
                                                            <td className="px-4 py-2.5 text-right text-slate-700">
                                                                {formatNumber(stageSteps.reduce((sum, s) => sum + parseFloat(s.output_qty || 0), 0))} {production.target_qty_kg ? 'kg' : stage.unit}
                                                            </td>
                                                            <td className="px-4 py-2.5 text-right text-amber-600">
                                                                {formatNumber(stageSteps.reduce((sum, s) => sum + parseFloat(s.reject_qty || 0), 0))} {production.target_qty_kg ? 'kg' : stage.unit}
                                                            </td>
                                                            <td className="px-4 py-2.5 text-right text-rose-600">
                                                                {formatNumber(stageSteps.reduce((sum, s) => sum + parseFloat(s.loss_qty || 0), 0))} {production.target_qty_kg ? 'kg' : stage.unit}
                                                            </td>
                                                            <td className="border-l border-slate-200/60" colSpan={2}></td>
                                                        </tr>
                                                    </tfoot>
                                                </table>
                                            </div>
                                        )
                                    ) : (
                                        <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500 bg-slate-50/20">
                                            Belum ada lot pengerjaan yang dimulai untuk tahap ini.
                                        </div>
                                    )
                                ) : (
                                    <div className="mt-2">
                                        <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Status Pengiriman (Sinkronisasi Admin PO & Gudang)</p>
                                        {production.purchase_order_item?.purchase_order?.delivery_orders?.length > 0 ? (
                                            <div className="space-y-2">
                                                {production.purchase_order_item.purchase_order.delivery_orders.map(doItem => {
                                                    const stMap = {
                                                        'pending_approval': { label: 'Menunggu ACC', color: 'bg-amber-100 text-amber-800' },
                                                        'needs_revision': { label: 'Direvisi', color: 'bg-rose-100 text-rose-800' },
                                                        'approved': { label: 'Siap Dikirim', color: 'bg-indigo-100 text-indigo-800' },
                                                        'sedang_dikirim': { label: 'Sedang Dikirim', color: 'bg-blue-100 text-blue-800' },
                                                        'selesai': { label: 'Sudah Sampai', color: 'bg-emerald-100 text-emerald-800' },
                                                    };
                                                    const st = stMap[doItem.status] || { label: doItem.status, color: 'bg-slate-100 text-slate-800' };
                                                    return (
                                                        <div key={doItem.id} className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-white shadow-sm">
                                                            <div className="flex items-center gap-3">
                                                                <span className="font-semibold text-sm text-slate-800">{doItem.do_number}</span>
                                                                <span className="text-xs text-slate-500">{doItem.package_qty || '-'}</span>
                                                            </div>
                                                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${st.color}`}>
                                                                {st.label}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="p-3.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 text-center text-xs text-slate-500">
                                                Belum ada Surat Jalan yang diterbitkan untuk PO ini.
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Update Modal */}
            <Modal show={isModalOpen} onClose={closeModal}>
                <div className="p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-xl font-bold text-slate-900">
                            Update Tahap: {selectedStep?.step_name} (Lot {selectedStep?.lot_number || 1})
                        </h2>
                        <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                            <IconX className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {selectedStep?.step_name === 'Spinning' ? (
                            <div className="space-y-3">
                                <h3 className="text-sm font-bold text-slate-800 border-b pb-2 mb-3">Input / Output per Bahan Baku</h3>
                                {data.materials && data.materials.map((mat, idx) => (
                                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-slate-50 border border-slate-200 rounded-lg items-end">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                                {mat.name} <span className="text-slate-400 font-normal">({mat.color})</span>
                                                <br/>
                                                <span className="text-[10px] text-slate-400">Input Qty Terkunci</span>
                                            </label>
                                            <div className="relative mt-auto">
                                                <input
                                                    type="number"
                                                    value={mat.input_qty}
                                                    className="w-full rounded-lg border-slate-200 bg-slate-100 text-slate-500 shadow-sm cursor-not-allowed pr-8 text-sm"
                                                    disabled
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">{mat.unit}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                                Output Qty (Hasil)
                                                <br/>
                                                <span className="text-[10px] text-transparent select-none">_</span>
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    value={mat.output_qty}
                                                    onChange={e => {
                                                        const val = sanitizeDecimal(e.target.value);
                                                        const updated = [...data.materials];
                                                        updated[idx].output_qty = val;
                                                        setData('materials', updated);
                                                    }}
                                                    className={`w-full rounded-lg border-slate-300 shadow-sm focus:border-violet-500 focus:ring-violet-500 text-sm pr-8 ${errors[`materials.${idx}.output_qty`] ? 'border-rose-500' : ''}`}
                                                    required
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">{mat.unit}</span>
                                            </div>
                                            {errors[`materials.${idx}.output_qty`] && <p className="text-rose-500 text-[10px] mt-1">{errors[`materials.${idx}.output_qty`]}</p>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">
                                        Input Qty ({production.target_qty_kg ? 'kg' : selectedStep?.unit})
                                    </label>
                                    <input
                                        type="number"
                                        value={selectedStep?.input_qty || ''}
                                        className="w-full rounded-lg border-slate-200 bg-slate-100 text-slate-500 shadow-sm cursor-not-allowed"
                                        disabled
                                    />
                                    <p className="text-[10px] text-slate-400 mt-1">Input Qty otomatis dari sistem/tahap sebelumnya.</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">
                                        {['Rajut/Mesin', 'Potong (Tip End)'].includes(selectedStep?.step_name) ? 'Output Qty (Total Keseluruhan)' : 'Output Qty'} ({production.target_qty_kg ? 'kg' : selectedStep?.unit})
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={data.output_qty}
                                        onChange={e => { 
                                            const val = sanitizeDecimal(e.target.value);
                                            setData('output_qty', val); 
                                            clearErrors('output_qty'); 
                                        }}
                                        className="w-full rounded-lg border-slate-300 shadow-sm focus:border-violet-500 focus:ring-violet-500"
                                        required
                                    />
                                    <p className="text-[10px] text-slate-400 mt-1">
                                        {['Rajut/Mesin', 'Potong (Tip End)'].includes(selectedStep?.step_name) ? 'Total hasil timbangan fisik keseluruhan (termasuk barang bagus & reject).' : 'Kuantitas hasil produksi pada tahap ini.'}
                                    </p>
                                    {errors.output_qty && <p className="text-rose-500 text-xs mt-1">{errors.output_qty}</p>}
                                </div>
                            </div>
                        )}

                        {['Rajut/Mesin', 'Potong (Tip End)'].includes(selectedStep?.step_name) && (
                            <div className="grid grid-cols-2 gap-4 border border-amber-100 bg-amber-50/20 p-4 rounded-xl mb-2">
                                <div className="col-span-2">
                                    <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider">Pencatatan Barang Reject (Masuk Gudang Jadi)</h4>
                                    <p className="text-[10px] text-amber-700">Barang jadi yang tidak sesuai standar atasan akan dicatat ke gudang barang jadi sebagai REJECT.</p>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Reject Qty ({production.target_qty_kg ? 'kg' : selectedStep?.unit})
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={data.reject_qty}
                                        onChange={e => { 
                                            const val = sanitizeDecimal(e.target.value);
                                            setData('reject_qty', val); 
                                            clearErrors('reject_qty'); 
                                        }}
                                        className="w-full rounded-lg border-slate-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 text-sm"
                                        placeholder="0.00"
                                    />
                                    <p className="text-[9px] text-amber-600 mt-1">Kuantitas reject (diambil/dikurangi dari Output Qty keseluruhan di atas).</p>
                                    {errors.reject_qty && <p className="text-rose-500 text-[10px] mt-1">{errors.reject_qty}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Alasan Reject
                                    </label>
                                    <input
                                        type="text"
                                        value={data.reject_reason}
                                        onChange={e => setData('reject_reason', e.target.value)}
                                        className="w-full rounded-lg border-slate-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 text-sm"
                                        placeholder="Contoh: Rajutan melar / cacat jarum..."
                                    />
                                    {errors.reject_reason && <p className="text-rose-500 text-[10px] mt-1">{errors.reject_reason}</p>}
                                </div>
                            </div>
                        )}

                        {renderPenyusutanOtomatis()}

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">
                                Keterangan Penyusutan / Kendala (Jika ada)
                            </label>
                            <textarea
                                value={data.loss_reason}
                                onChange={e => setData('loss_reason', e.target.value)}
                                rows="2"
                                className="w-full rounded-lg border-slate-300 shadow-sm focus:border-violet-500 focus:ring-violet-500 text-sm"
                                placeholder="Contoh: Benang putus 2kg..."
                            ></textarea>
                            {errors.loss_reason && <p className="text-rose-500 text-xs mt-1">{errors.loss_reason}</p>}
                        </div>


                        <div className="flex justify-end gap-2 pt-4">
                            <button
                                type="button"
                                onClick={closeModal}
                                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                                {processing && <IconClock className="w-4 h-4 animate-spin" />}
                                Simpan Progress
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>

            {/* Rollback Password Modal */}
            <Modal show={isRollbackModalOpen} onClose={closeRollbackModal} maxWidth="sm">
                <form onSubmit={handleRollback} className="p-6 bg-slate-50">
                    <div className="flex items-center gap-3 mb-4 text-rose-600">
                        <IconAlertTriangle className="w-8 h-8" />
                        <h2 className="text-xl font-bold">Otorisasi Rollback</h2>
                    </div>
                    
                    <p className="text-sm text-slate-600 mb-6 bg-rose-50 border border-rose-100 p-3 rounded-lg">
                        <strong>PERINGATAN:</strong> Anda akan membatalkan tahap <strong className="text-rose-700">{rollbackStep?.step_name}</strong>. 
                        Tindakan ini akan me-reset data tahap ini dan <strong>semua tahap setelahnya</strong>.
                    </p>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Masukkan Password Super Admin
                            </label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={e => setData('password', e.target.value)}
                                className="w-full border-slate-300 rounded-lg shadow-sm focus:border-rose-500 focus:ring-rose-500"
                                required
                            />
                            {errors.password && (
                                <p className="mt-1 text-sm text-rose-600">{errors.password}</p>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={closeRollbackModal}
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing || !data.password}
                            className="px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 disabled:opacity-50 flex items-center gap-2"
                        >
                            {processing ? 'Memproses...' : 'Konfirmasi Rollback'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
