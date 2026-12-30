<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\SampleRequest;
use App\Models\Buyer;
use App\Models\User;
use App\Services\SampleService;
use App\Notifications\SampleRequestNotification;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Notification;

class SampleController extends Controller
{
    protected $sampleService;

    public function __construct(SampleService $sampleService)
    {
        $this->sampleService = $sampleService;
    }

    public function index(Request $request)
    {
        $query = SampleRequest::with(['buyer', 'creator']);
        
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->whereHas('buyer', function($q2) use ($request) {
                    $q2->where('company', 'like', "%{$request->search}%")
                       ->orWhere('name', 'like', "%{$request->search}%");
                })
                ->orWhere('product_name', 'like', "%{$request->search}%")
                ->orWhere('sample_number', 'like', "%{$request->search}%")
                ->orWhere('rejected_sample_numbers', 'like', "%{$request->search}%")
                ->orWhere('color', 'like', "%{$request->search}%")
                ->orWhere('style', 'like', "%{$request->search}%");
            });
        }
        
        if ($request->status && $request->status !== 'all' && $request->mode !== 'reject') {
            if ($request->status === 'active') {
                $query->whereIn('status', ['pending', 'in_production', 'delivering']);
            } elseif ($request->status === 'approved') {
                $query->where('status', 'approved');
            } elseif ($request->status === 'rejected') {
                $query->where('reject_count', '>', 0)
                      ->whereNotIn('status', ['failed', 'approved']);
            } else {
                $query->where('status', $request->status);
            }
        }
        
        if ($request->mode === 'reject') {
            $samplesWithRejections = clone $query;
            $samplesWithRejections = $samplesWithRejections->where('reject_count', '>', 0)->with('buyer')->get();
            
            $allRejections = [];
            foreach ($samplesWithRejections as $sample) {
                $history = is_string($sample->rejection_history) ? json_decode($sample->rejection_history, true) : ($sample->rejection_history ?? []);
                foreach ($history as $h) {
                    $h['parent'] = $sample->toArray();
                    $allRejections[] = $h;
                }
            }
            
            usort($allRejections, function($a, $b) {
                return strtotime($b['rejected_at']) <=> strtotime($a['rejected_at']);
            });

            $page = \Illuminate\Pagination\Paginator::resolveCurrentPage() ?: 1;
            $perPage = 5;
            $offset = ($page - 1) * $perPage;
            
            $paginatedRejections = array_slice($allRejections, $offset, $perPage);
            
            $samples = new \Illuminate\Pagination\LengthAwarePaginator(
                $paginatedRejections,
                count($allRejections),
                $perPage,
                $page,
                ['path' => \Illuminate\Pagination\Paginator::resolveCurrentPath(), 'query' => $request->query()]
            );
        } else {
            $samples = $query->orderBy('created_at', 'desc')
                ->paginate(5)
                ->withQueryString();
        }
        
        return Inertia::render('Samples/Index', [
            'samples' => $samples,
            'filters' => $request->only(['search', 'status', 'mode'])
        ]);
    }

    public function create()
    {
        // Admin Produksi doesn't create. Admin PO creates.
        $buyers = Buyer::where('is_active', true)->get();
        $products = \App\Models\Product::where('is_active', true)->get();
        return Inertia::render('Samples/Create', [
            'buyers' => $buyers,
            'products' => $products
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'buyer_id' => 'required|exists:buyers,id',
            'buyer_request_date' => 'required|date',
            'items' => 'required|array|min:1',
            'items.*.product_name' => 'required|string|max:255',
            'items.*.material' => 'nullable|string|max:255',
            'items.*.size_value' => 'nullable|string|max:50',
            'items.*.size_unit' => 'nullable|string|max:20',
            'items.*.tip_end' => 'nullable|string|max:50',
            'items.*.variants' => 'required|array|min:1',
            'items.*.variants.*.color' => 'nullable|string|max:100',
            'items.*.variants.*.color_standard' => 'nullable|string|max:100',
            'items.*.variants.*.style' => 'nullable|string|max:100',
        ]);

        $this->sampleService->createSampleRequests($validated, Auth::id());

        return redirect()->route('samples.index')->with('success', 'Permintaan Sampel berhasil dibuat.');
    }


    public function updateStatus(Request $request, SampleRequest $sample)
    {
        $validated = $request->validate([
            'status' => 'required|in:in_production,completed_production,delivering'
        ]);

        $oldStatus = $sample->status;
        $updateData = ['status' => $validated['status']];

        // Generate sample number every time status becomes delivering
        if ($validated['status'] === 'delivering') {
            $updateData['sample_number'] = $this->sampleService->generateSampleNumberOnDispatch($sample);
        }

        $sample->update($updateData);

        // Refresh model to get generated sample number for notification (if any)
        $sample->refresh();

        if ($validated['status'] === 'in_production' && $oldStatus === 'pending') {
            // Notify production admin(s)
            $productionUsers = User::where('role', 'produksi')->get();
            Notification::send($productionUsers, new SampleRequestNotification($sample, 'start_process'));
        }

        return redirect()->back()->with('success', 'Status sampel berhasil diperbarui.');
    }

    public function decide(Request $request, SampleRequest $sample)
    {
        $validated = $request->validate([
            'decision' => 'required|in:acc,reject',
            'rejection_reason' => 'required_if:decision,reject|nullable|string|max:1000',
            'dyeing_color_code' => 'required_if:decision,acc|nullable|string|max:255'
        ]);

        if ($validated['decision'] === 'acc') {
            $sample->update([
                'status' => 'approved',
                'rejection_reason' => null,
                'dyeing_color_code' => $validated['dyeing_color_code']
            ]);
            return redirect()->back()->with('success', 'Sampel berhasil di-ACC.');
        } else {
            $newRejectCount = $sample->reject_count + 1;
            
            $rejectedNumbers = $sample->rejected_sample_numbers ?? [];
            if ($sample->sample_number && !in_array($sample->sample_number, $rejectedNumbers)) {
                $rejectedNumbers[] = $sample->sample_number;
            }

            $history = $sample->rejection_history ?? [];
            $history[] = [
                'sample_number' => $sample->sample_number ?? 'Belum Ada Kode',
                'reason' => $validated['rejection_reason'],
                'rejected_at' => now()->timezone('Asia/Jakarta')->toDateTimeString()
            ];
            
            if ($newRejectCount >= 3) {
                $sample->update([
                    'reject_count' => $newRejectCount,
                    'rejected_sample_numbers' => $rejectedNumbers,
                    'rejection_reason' => $validated['rejection_reason'],
                    'rejection_history' => $history,
                    'status' => 'failed'
                ]);
                return redirect()->back()->with('error', 'Sampel ditolak 3 kali dan dinyatakan GAGAL.');
            } else {
                $sample->update([
                    'reject_count' => $newRejectCount,
                    'rejected_sample_numbers' => $rejectedNumbers,
                    'rejection_reason' => $validated['rejection_reason'],
                    'rejection_history' => $history,
                    'status' => 'in_production' // Kembali ke proses untuk revisi
                ]);

                // Notify production admin(s) that they must start revision
                $productionUsers = User::where('role', 'produksi')->get();
                Notification::send($productionUsers, new SampleRequestNotification($sample, 'revised'));

                return redirect()->back()->with('warning', 'Sampel direvisi. Status kembali menjadi Sedang Proses.');
            }
        }
    }
}
