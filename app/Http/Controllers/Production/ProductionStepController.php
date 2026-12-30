<?php

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\Production;
use App\Models\ProductionStep;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ProductionStepController extends Controller
{
    public function startStep(Request $request, Production $production, ProductionStep $step)
    {
        if (in_array(auth()->user()->role, ['admin_po', 'admin_gudang'])) {
            abort(403, 'Anda tidak memiliki hak untuk memulai tahap produksi.');
        }

        if ($step->production_id !== $production->id) {
            abort(403, 'Invalid step for this production.');
        }

        if ($step->status !== 'pending') {
            return back()->withErrors(['error' => 'Tahap ini sudah dimulai.']);
        }

        if ($step->step_order === 1 && !$production->material_issued_at) {
            return back()->withErrors(['error' => 'Bahan baku belum dikeluarkan dari gudang.']);
        }

        if ($step->step_order > 1) {
            $previousStep = $production->steps()
                ->where('lot_number', $step->lot_number)
                ->where('step_order', '<', $step->step_order)
                ->orderByDesc('step_order')
                ->first();
            
            if (!$previousStep || $previousStep->status !== 'completed') {
                return back()->withErrors(['error' => 'Tahap sebelumnya untuk Lot ini belum selesai dikerjakan.']);
            }
        }

        $inputQty = null;
        if ($step->step_order === 1) {
            // Use actual qty issued from warehouse (not SPK target)
            $purchaseItem = $production->purchaseOrderItem;
            $totalIssued = $purchaseItem ? $purchaseItem->materials()->sum('qty_issued') : 0;
            $inputQty = $totalIssued > 0 ? $totalIssued : ($production->target_qty_kg ?? $production->target_qty);
        } else {
            $previousStep = $production->steps()->where('lot_number', $step->lot_number)->where('step_order', '<', $step->step_order)->orderByDesc('step_order')->first();
            $inputQty = $previousStep ? $previousStep->output_qty : null;
        }

        $step->update([
            'status' => 'in_progress',
            'input_qty' => $inputQty
        ]);
        
        $this->updateProductionStatus($production);

        ActivityLog::log(
            'start_step',
            "Memulai tahap '{$step->step_name}' pada SPK {$production->spk_number}.",
            'ProductionStep',
            $step->id
        );

        return back()->with('success', "Tahap {$step->step_name} berhasil dimulai.");
    }

    public function update(Request $request, Production $production, ProductionStep $step)
    {
        // Admin PO dan Admin Gudang hanya boleh melihat, tidak bisa update progress produksi
        if (in_array(auth()->user()->role, ['admin_po', 'admin_gudang'])) {
            abort(403, 'Anda tidak memiliki hak untuk mengupdate progress produksi.');
        }

        if ($step->production_id !== $production->id) {
            abort(403, 'Invalid step for this production.');
        }

        if ($step->step_name === 'Spinning') {
            $validated = $request->validate([
                'materials' => ['required', 'array', 'min:1'],
                'materials.*.material_id' => ['required', 'exists:materials,id'],
                'materials.*.color' => ['nullable', 'string'],
                'materials.*.input_qty' => ['required', 'numeric', 'min:0'],
                'materials.*.output_qty' => [
                    'required',
                    'numeric',
                    'min:0',
                    function ($attribute, $value, $fail) {
                        $index = explode('.', $attribute)[1];
                        $inputQty = request()->input("materials.{$index}.input_qty");
                        if ($inputQty !== null && $value > $inputQty) {
                            $fail('Output Qty tidak boleh lebih besar dari Input Qty.');
                        }
                    },
                ],
                'loss_reason' => 'nullable|string|max:500',
                'notes' => 'nullable|string|max:500',
            ]);

            $totalInput = 0;
            $totalOutput = 0;

            \Illuminate\Support\Facades\DB::transaction(function () use ($step, $validated, &$totalInput, &$totalOutput) {
                $step->stepMaterials()->delete();

                foreach ($validated['materials'] as $mat) {
                    $loss = $mat['input_qty'] - $mat['output_qty'];
                    $step->stepMaterials()->create([
                        'material_id' => $mat['material_id'],
                        'color' => $mat['color'],
                        'input_qty' => $mat['input_qty'],
                        'output_qty' => $mat['output_qty'],
                        'loss' => $loss,
                        'unit' => 'kg',
                    ]);

                    $totalInput += $mat['input_qty'];
                    $totalOutput += $mat['output_qty'];
                }

                // Temporary unset input_qty constraint bypass before saving
                // Since input_qty might be already filled by previous logic or we need to override it
                $step->update([
                    'input_qty' => $totalInput,
                    'output_qty' => $totalOutput,
                    'loss_reason' => $validated['loss_reason'] ?? null,
                    'notes' => $validated['notes'] ?? null,
                    'processed_by' => auth()->id(),
                    'processed_at' => now(),
                ]);
            });
            $validated['output_qty'] = $totalOutput; // for activity log
        } else {
            $isRejectStep = in_array($step->step_name, ['Rajut/Mesin', 'Potong (Tip End)']);

            $validated = $request->validate([
                'output_qty' => [
                    'required',
                    'numeric',
                    'min:0',
                    function ($attribute, $value, $fail) use ($step, $request, $isRejectStep) {
                        if ($step->input_qty !== null && (float)$value > $step->input_qty) {
                            $fail('Output Qty tidak boleh lebih besar dari Input Qty.');
                        }
                        if ($isRejectStep) {
                            $rejectQty = (float)$request->input('reject_qty', 0.0);
                            if ($rejectQty > (float)$value) {
                                $fail('Reject Qty tidak boleh lebih besar dari Output Qty.');
                            }
                        }
                    },
                ],
                'reject_qty' => $isRejectStep ? 'nullable|numeric|min:0' : 'nullable|numeric|max:0',
                'reject_reason' => $isRejectStep ? 'nullable|string|max:500' : 'nullable|string|max:0',
                'loss_reason' => 'nullable|string|max:500',
                'notes' => 'nullable|string|max:500',
            ]);

            $rejectQty = $isRejectStep ? (float)($validated['reject_qty'] ?? 0.0) : null;
            $rejectReason = $isRejectStep ? ($validated['reject_reason'] ?? null) : null;

            \Illuminate\Support\Facades\DB::transaction(function () use ($step, $production, $validated, $rejectQty, $rejectReason, $isRejectStep) {
                $stockService = app(\App\Services\StockService::class);
                
                // Revert old reject stock if exists
                $oldMovement = \App\Models\StockMovement::where('reference_type', \App\Models\ProductionStep::class)
                    ->where('reference_id', $step->id)
                    ->where('movement_type', 'production_in')
                    ->first();

                if ($oldMovement) {
                    try {
                        $stockService->reduceStock(
                            $oldMovement->material_id,
                            $oldMovement->color,
                            $oldMovement->qty,
                            $oldMovement->unit,
                            'production_return',
                            \App\Models\ProductionStep::class,
                            $step->id,
                            "Revert reject stock adjustment due to update",
                            auth()->id(),
                            $oldMovement->style
                        );
                    } catch (\Exception $e) {
                        // Suppress if stock is already spent
                    }
                    $oldMovement->delete();
                }

                $step->update([
                    'output_qty' => $validated['output_qty'],
                    'reject_qty' => $rejectQty,
                    'reject_reason' => $rejectReason,
                    'loss_reason' => $validated['loss_reason'] ?? null,
                    'notes' => $validated['notes'] ?? null,
                    'processed_by' => auth()->id(),
                    'processed_at' => now(),
                ]);

                // Add new reject stock if reject_qty > 0
                if ($isRejectStep && $rejectQty > 0) {
                    $material = $production->purchaseOrderItem->materials()->first();
                    if ($material) {
                        $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
                        $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($production->purchaseOrderItem->color ?? ''));

                        $checkColor = $needsDyeing ? $production->purchaseOrderItem->color : $material->color;
                        $poStyle = $production->purchaseOrderItem->style ?: '-';
                        $checkStyle = 'REJECT - ' . ($isRawColor ? ($needsDyeing ? $poStyle : '-') : $poStyle);

                        $stockService->addStock(
                            $material->material_id,
                            $checkColor,
                            $rejectQty,
                            $material->unit ?? 'kg',
                            'production_in',
                            \App\Models\ProductionStep::class,
                            $step->id,
                            "Reject dari tahap {$step->step_name} SPK: {$production->spk_number}",
                            auth()->id(),
                            $checkStyle
                        );
                    }
                }
            });
        }

        // Update overall production status if this is the first step or last step
        $this->updateProductionStatus($production);

        // Auto sync next step's input_qty within the same lot (deducting reject from overall output)
        $nextStep = $production->steps()->where('lot_number', $step->lot_number)->where('step_order', '>', $step->step_order)->orderBy('step_order')->first();
        if ($nextStep && $nextStep->status !== 'completed') {
            $oldInputQty = $nextStep->input_qty;
            $nextStep->update([
                'input_qty' => (float)$step->output_qty - (float)($step->reject_qty ?? 0.0)
            ]);

            // Kirim notifikasi ke Atasan dan Admin PO jika baru dimulai
            if ($oldInputQty === null && $step->status === 'completed') {
                $users = \App\Models\User::whereIn('role', ['atasan', 'admin_po'])->get();
                \Illuminate\Support\Facades\Notification::send($users, new \App\Notifications\ProductionProgressUpdatedNotification($production, $nextStep));
            }
        }

        // Audit Log: Catat update progress
        ActivityLog::log(
            'update_step',
            "Update tahap '{$step->step_name}' pada SPK {$production->spk_number}. Output: {$validated['output_qty']}.",
            'ProductionStep',
            $step->id,
            null,
            $validated
        );

        return back()->with('success', "Tahap {$step->step_name} berhasil diupdate.");
    }

    private function updateProductionStatus(Production $production)
    {
        $steps = $production->steps()->orderBy('step_order')->get();
        $allCompleted = true;
        $anyStarted = false;

        foreach ($steps as $s) {
            if ($s->status === 'completed') {
                $anyStarted = true;
            } elseif ($s->status === 'in_progress') {
                $anyStarted = true;
                $allCompleted = false;
            } else {
                $allCompleted = false;
            }
        }

        $totalPacked = $steps->where('step_name', 'Packing')->sum('output_qty');
        $targetQty = (float)($production->target_qty_kg ?? $production->target_qty);
        $meetsTarget = ($totalPacked >= $targetQty);

        if ($allCompleted && $production->status !== 'completed') {
            $production->update(['status' => 'completed']);

            // Calculate and add leftover overproduction to finished goods stock
            if ($totalPacked > 0) {
                $buyerTarget = (float)($production->purchaseOrderItem->qty_kg ?? $production->target_qty_kg);
                $leftover = (float)$totalPacked - $buyerTarget;
                if ($leftover > 0) {
                    $material = $production->purchaseOrderItem->materials()->first();
                    if ($material) {
                        $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
                        $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($production->purchaseOrderItem->color ?? ''));

                        $checkColor = $needsDyeing ? $production->purchaseOrderItem->color : $material->color;
                        $checkStyle = $isRawColor ? ($needsDyeing ? ($production->purchaseOrderItem->style ?: '-') : '-') : ($production->purchaseOrderItem->style ?: '-');

                        $stockService = app(\App\Services\StockService::class);
                        $stockService->addStock(
                            $material->material_id,
                            $checkColor,
                            $leftover,
                            $material->unit ?? 'kg',
                            'production_in',
                            \App\Models\Production::class,
                            $production->id,
                            "Sisa overproduksi SPK: {$production->spk_number}",
                            auth()->id(),
                            $checkStyle
                        );
                    }
                }
            }
        } elseif (!$allCompleted && $production->status === 'completed') {
            // Revert leftover overproduction stock if rolling back completion
            $lastMovement = \App\Models\StockMovement::where('reference_type', \App\Models\Production::class)
                ->where('reference_id', $production->id)
                ->where('movement_type', 'production_in')
                ->latest()
                ->first();

            if ($lastMovement && $lastMovement->qty > 0) {
                $material = $production->purchaseOrderItem->materials()->first();
                if ($material) {
                    $isRawColor = in_array(strtoupper($material->color ?? ''), ['RAW WHITE', 'RAW BLACK']);
                    $needsDyeing = $isRawColor && (strtoupper($material->color ?? '') !== strtoupper($production->purchaseOrderItem->color ?? ''));

                    $checkColor = $needsDyeing ? $production->purchaseOrderItem->color : $material->color;
                    $checkStyle = $isRawColor ? ($needsDyeing ? ($production->purchaseOrderItem->style ?: '-') : '-') : ($production->purchaseOrderItem->style ?: '-');

                    // Deduct stock (reduceStock)
                    $stockService = app(\App\Services\StockService::class);
                    try {
                        $stockService->reduceStock(
                            $material->material_id,
                            $checkColor,
                            $lastMovement->qty,
                            $material->unit ?? 'kg',
                            'production_return',
                            \App\Models\Production::class,
                            $production->id,
                            "Rollback sisa overproduksi SPK: {$production->spk_number}",
                            auth()->id(),
                            $checkStyle
                        );
                    } catch (\Exception $e) {
                        // Suppress errors if stock is already spent or deleted
                    }
                }
            }
            $production->update(['status' => 'in_progress']);
        } elseif ($anyStarted && $production->status === 'pending') {
            $production->update(['status' => 'in_progress']);
        }
    }

    public function rollback(Request $request, Production $production, ProductionStep $step)
    {
        if ($step->production_id !== $production->id) {
            abort(403, 'Invalid step for this production.');
        }

        if (auth()->user()->role !== 'super_admin') {
            abort(403, 'Hanya Super Admin yang dapat membatalkan tahap.');
        }

        // Wajib konfirmasi password untuk aksi sensitif
        $request->validate([
            'password' => 'required|string',
        ]);

        if (!\Illuminate\Support\Facades\Hash::check($request->password, auth()->user()->password)) {
            return back()->withErrors(['password' => 'Password salah. Rollback dibatalkan.']);
        }

        \Illuminate\Support\Facades\DB::transaction(function () use ($step, $production) {
            $stockService = app(\App\Services\StockService::class);
            
            // Reset semua tahap setelahnya ke pending
            $subsequentSteps = $production->steps()->where('step_order', '>', $step->step_order)->get();
            foreach ($subsequentSteps as $nextStep) {
                // Revert any reject stock for subsequent steps if they are reset
                $nextStepMovement = \App\Models\StockMovement::where('reference_type', \App\Models\ProductionStep::class)
                    ->where('reference_id', $nextStep->id)
                    ->where('movement_type', 'production_in')
                    ->first();

                if ($nextStepMovement) {
                    try {
                        $stockService->reduceStock(
                            $nextStepMovement->material_id,
                            $nextStepMovement->color,
                            $nextStepMovement->qty,
                            $nextStepMovement->unit,
                            'production_return',
                            \App\Models\ProductionStep::class,
                            $nextStep->id,
                            "Revert reject stock due to subsequent step rollback",
                            auth()->id(),
                            $nextStepMovement->style
                        );
                    } catch (\Exception $e) {
                        // Suppress
                    }
                    $nextStepMovement->delete();
                }

                $nextStep->update([
                    'status' => 'pending',
                    'input_qty' => null,
                    'output_qty' => null,
                    'reject_qty' => null,
                    'reject_reason' => null,
                    'loss_qty' => null,
                    'loss_reason' => null,
                    'notes' => null,
                    'processed_by' => null,
                    'processed_at' => null,
                ]);
            }

            // Revert reject stock for current step
            $oldMovement = \App\Models\StockMovement::where('reference_type', \App\Models\ProductionStep::class)
                ->where('reference_id', $step->id)
                ->where('movement_type', 'production_in')
                ->first();

            if ($oldMovement) {
                try {
                    $stockService->reduceStock(
                        $oldMovement->material_id,
                        $oldMovement->color,
                        $oldMovement->qty,
                        $oldMovement->unit,
                        'production_return',
                        \App\Models\ProductionStep::class,
                        $step->id,
                        "Revert reject stock due to rollback",
                        auth()->id(),
                        $oldMovement->style
                    );
                } catch (\Exception $e) {
                    // Suppress
                }
                $oldMovement->delete();
            }

            // Reset tahap saat ini ke in_progress
            $step->update([
                'status' => 'in_progress',
                'output_qty' => null,
                'reject_qty' => null,
                'reject_reason' => null,
                'loss_qty' => null,
                'loss_reason' => null,
                'notes' => null,
                'processed_by' => null,
                'processed_at' => null,
            ]);
        });

        $this->updateProductionStatus($production);

        // Audit Log: Catat rollback (KRITIS)
        ActivityLog::log(
            'rollback',
            "ROLLBACK tahap '{$step->step_name}' pada SPK {$production->spk_number}. Semua tahap setelahnya direset.",
            'Production',
            $production->id,
        );

        return back()->with('success', "Tahap {$step->step_name} berhasil dibatalkan (rollback).");
    }
}
