<?php

namespace App\Services;

use App\Models\Document;
use App\Models\PurchaseOrder;
use Illuminate\Support\Facades\DB;

class DocumentService
{
    /**
     * Generate all 3 documents (SC, SPK, PI) for a PO.
     */
    public function generateDocuments(PurchaseOrder $po): void
    {
        DB::transaction(function () use ($po) {
            $po->load(['buyer', 'items.product', 'items.sizes', 'materials.material', 'creator']);

            // Use the internal PO sequence (e.g. 2606001) for documents SC, SPK, PI
            $suffix = $po->po_sequence;

            // 1. Sales Confirmation
            Document::updateOrCreate(
                ['purchase_order_id' => $po->id, 'type' => 'sc'],
                [
                    'document_number' => "SC-{$suffix}",
                    'status' => 'submitted',
                    'content' => $this->buildScContent($po),
                ]
            );

            // 2. Surat Perintah Kerja
            Document::updateOrCreate(
                ['purchase_order_id' => $po->id, 'type' => 'spk'],
                [
                    'document_number' => "SPK-{$suffix}",
                    'status' => 'submitted',
                    'content' => $this->buildSpkContent($po),
                ]
            );

            // 3. Proforma Invoice
            Document::updateOrCreate(
                ['purchase_order_id' => $po->id, 'type' => 'pi'],
                [
                    'document_number' => "PI-{$suffix}",
                    'status' => 'submitted',
                    'content' => $this->buildPiContent($po),
                ]
            );
        });
    }

    private function buildScContent(PurchaseOrder $po): array
    {
        return [
            'title' => 'SALES CONTRACT',
            'po_number' => $po->po_number,
            'buyer' => [
                'name' => $po->buyer->name ?? '-',
                'company' => $po->buyer->company ?? '-',
                'address' => $po->buyer->address ?? '-',
                'phone' => $po->buyer->phone ?? '-',
                'npwp' => $po->buyer->npwp ?? '-',
            ],
            'order_date' => $po->order_date->format('d/m/Y'),
            'delivery_date' => $po->delivery_date?->format('d/m/Y') ?? '-',
            'items' => $po->items->map(fn($item) => [
                'product' => $item->product->name ?? '-',
                'tip_end' => $item->tip_end,
                'description' => $item->description,
                'style' => $item->style,
                'size' => $item->size,
                'color' => $item->color,
                'qty' => $item->qty,
                'unit' => $item->unit,
                'price' => $item->price_per_unit,
                'total' => $item->total_price,
                'sizes' => $item->sizes->map(fn($sz) => [
                    'size' => $sz->size,
                    'qty' => $sz->qty,
                    'price' => $sz->price_per_unit,
                ])->toArray(),
            ])->toArray(),
            'subtotal' => (float) $po->total_amount,
            'ppn' => $po->is_ppn ? round((float) $po->total_amount * 0.11, 2) : 0,
            'grand_total' => $po->is_ppn ? (float) $po->total_amount + round((float) $po->total_amount * 0.11, 2) : (float) $po->total_amount,
            'total_amount' => $po->total_amount,
            'currency' => $po->currency,
            'is_ppn' => $po->is_ppn,
            'payment_terms' => '30 days from invoice date',
            'note' => $po->note,
            'delivery_to' => $po->delivery_to,
            'created_by' => $po->creator->name ?? '-',
        ];
    }

    private function buildSpkContent(PurchaseOrder $po): array
    {
        // Group flat DB items by product attributes so multi-color items appear as 1 row
        $grouped = [];
        foreach ($po->items as $item) {
            $key = implode('|||', [
                $item->product?->name ?? '',
                $item->description ?? '',
                $item->style ?? '',
                $item->tip_end ?? '',
                $item->unit ?? '',
            ]);

            if (!isset($grouped[$key])) {
                $grouped[$key] = [
                    'product' => $item->product->name ?? '-',
                    'tip_end' => $item->tip_end,
                    'description' => $item->description,
                    'style' => $item->style,
                    'unit' => $item->unit,
                    'qty' => 0,
                    'color_entries' => [],
                ];
            }

            $grouped[$key]['qty'] += (float) $item->qty;

            // Build color entry with sizes, materials, and quantities
            $colorEntry = [
                'color' => $item->color,
                'sizes' => $item->sizes->map(fn($sz) => [
                    'size' => $sz->size,
                    'qty' => $sz->qty,
                    'price' => $sz->price_per_unit,
                ])->toArray(),
                'qty' => $item->qty,
                'qty_kg' => $item->qty_kg > 0 ? (float) $item->qty_kg : null,
                'materials' => $item->materials->map(fn($mat) => [
                    'material' => $mat->material->name ?? '-',
                    'color' => $mat->color->name ?? '-',
                    'qty' => $mat->qty_needed,
                    'unit' => $mat->unit,
                ])->toArray(),
            ];
            $grouped[$key]['color_entries'][] = $colorEntry;
        }

        $items = array_values(array_map(function ($g) {
            return [
                'product' => $g['product'],
                'tip_end' => $g['tip_end'],
                'description' => $g['description'],
                'style' => $g['style'],
                'unit' => $g['unit'],
                'qty' => $g['qty'],
                'color_entries' => $g['color_entries'],
            ];
        }, $grouped));

        return [
            'title' => 'SURAT PERINTAH KERJA',
            'po_number' => $po->po_number,
            'order_date' => $po->order_date->format('d/m/Y'),
            'delivery_date' => $po->delivery_date?->format('d/m/Y') ?? '-',
            'items' => $items,
            'note' => $po->note,
            'created_by' => $po->creator->name ?? '-',
        ];
    }

    private function buildPiContent(PurchaseOrder $po): array
    {
        $subtotal = (float) $po->total_amount;
        $ppn = $po->is_ppn ? round($subtotal * 0.11, 2) : 0;
        $grandTotal = $subtotal + $ppn;

        return [
            'title' => 'PROFORMA INVOICE',
            'po_number' => $po->po_number,
            'buyer' => [
                'name' => $po->buyer->name ?? '-',
                'company' => $po->buyer->company ?? '-',
                'address' => $po->buyer->address ?? '-',
                'phone' => $po->buyer->phone ?? '-',
                'npwp' => $po->buyer->npwp ?? '-',
            ],
            'order_date' => $po->order_date->format('d/m/Y'),
            'items' => $po->items->map(fn($item) => [
                'product' => $item->product->name ?? '-',
                'tip_end' => $item->tip_end,
                'description' => $item->description,
                'style' => $item->style,
                'size' => $item->size,
                'color' => $item->color,
                'qty' => $item->qty,
                'unit' => $item->unit,
                'price' => $item->price_per_unit,
                'total' => $item->total_price,
                'sizes' => $item->sizes->map(fn($sz) => [
                    'size' => $sz->size,
                    'qty' => $sz->qty,
                    'price' => $sz->price_per_unit,
                ])->toArray(),
            ])->toArray(),
            'subtotal' => $subtotal,
            'ppn' => $ppn,
            'grand_total' => $grandTotal,
            'currency' => $po->currency,
            'is_ppn' => $po->is_ppn,
            'payment_terms' => '30 days from invoice date',
            'delivery_to' => $po->delivery_to,
            'created_by' => $po->creator->name ?? '-',
        ];
    }
}
