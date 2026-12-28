<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $productQuery = Product::with(['category:id,name', 'supplier:id,name,code'])
            ->orderBy('name');

        if ($request->boolean('low_stock')) {
            $productQuery->whereColumn('stock', '<=', 'min_stock');
        }

        $products = $productQuery->get();

        $movementQuery = StockMovement::with(['product:id,sku,name,unit', 'user:id,name'])
            ->latest();

        $this->applyMovementFilters($movementQuery, $request);

        $movements = $movementQuery->limit(200)->get();

        $summary = [
            'total_products' => $products->count(),
            'total_units' => (int) $products->sum('stock'),
            'total_valuation' => (float) $products->sum(fn ($p) => $p->stock * $p->cost_price),
            'low_stock_count' => $products->filter(fn ($p) => $p->stock <= $p->min_stock)->count(),
            'total_movements' => $movements->count(),
        ];

        return response()->json([
            'summary' => $summary,
            'products' => $products,
            'movements' => $movements,
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $dataset = $request->input('dataset', 'products');
        $dateSuffix = now()->format('Y-m-d');

        if ($dataset === 'movements') {
            $filename = "laporan-pergerakan-stok-{$dateSuffix}.csv";
            $query = StockMovement::with(['product:id,sku,name,unit', 'user:id,name'])->latest();
            $this->applyMovementFilters($query, $request);
            $rows = $query->get();

            return response()->streamDownload(function () use ($rows) {
                $out = fopen('php://output', 'w');
                fwrite($out, "\xEF\xBB\xBF");
                fputcsv($out, ['Waktu', 'SKU', 'Produk', 'Tipe', 'Qty', 'Stok Sebelum', 'Stok Sesudah', 'No. Referensi', 'Petugas', 'Catatan']);
                foreach ($rows as $row) {
                    fputcsv($out, [
                        optional($row->created_at)->format('Y-m-d H:i:s'),
                        $row->product?->sku ?? '-',
                        $row->product?->name ?? '-',
                        strtoupper($row->type),
                        $row->quantity,
                        $row->stock_before,
                        $row->stock_after,
                        $row->reference_no ?? '-',
                        $row->user?->name ?? '-',
                        $row->notes ?? '-',
                    ]);
                }
                fclose($out);
            }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
        }

        $filename = "laporan-stok-barang-{$dateSuffix}.csv";
        $query = Product::with(['category:id,name', 'supplier:id,name'])->orderBy('name');
        if ($request->boolean('low_stock')) {
            $query->whereColumn('stock', '<=', 'min_stock');
        }
        $rows = $query->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['SKU', 'Nama Produk', 'Kategori', 'Supplier', 'Stok', 'Min. Stok', 'Satuan', 'Harga Modal', 'Harga Jual', 'Valuasi Stok', 'Status']);
            foreach ($rows as $row) {
                fputcsv($out, [
                    $row->sku,
                    $row->name,
                    $row->category?->name ?? '-',
                    $row->supplier?->name ?? '-',
                    $row->stock,
                    $row->min_stock,
                    $row->unit,
                    $row->cost_price,
                    $row->selling_price,
                    $row->stock * $row->cost_price,
                    $row->stock <= $row->min_stock ? 'Menipis' : 'Aman',
                ]);
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function applyMovementFilters($query, Request $request): void
    {
        if ($request->filled('type') && in_array($request->input('type'), ['in', 'out', 'adjustment'], true)) {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->input('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->input('date_to'));
        }
    }
}
