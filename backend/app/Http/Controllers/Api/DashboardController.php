<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function summary(): JsonResponse
    {
        $productStats = Product::query()
            ->selectRaw('COUNT(*) as total_products, COALESCE(SUM(stock), 0) as total_units, COALESCE(SUM(stock * cost_price), 0) as total_valuation, SUM(CASE WHEN stock <= min_stock THEN 1 ELSE 0 END) as low_stock_count')
            ->first();

        $lowStockProducts = Product::with(['category:id,name', 'supplier:id,name'])
            ->whereColumn('stock', '<=', 'min_stock')
            ->orderBy('stock')
            ->limit(8)
            ->get(['id', 'sku', 'name', 'unit', 'stock', 'min_stock', 'category_id', 'supplier_id']);

        $recentMovements = StockMovement::with(['product:id,sku,name,unit', 'user:id,name'])
            ->latest()
            ->limit(8)
            ->get();

        $movementCounts = StockMovement::query()
            ->selectRaw('type, COUNT(*) as total_tx, COALESCE(SUM(quantity), 0) as total_qty')
            ->groupBy('type')
            ->get()
            ->keyBy('type');

        return response()->json([
            'kpis' => [
                'total_products' => (int) ($productStats->total_products ?? 0),
                'total_units' => (int) ($productStats->total_units ?? 0),
                'total_valuation' => (float) ($productStats->total_valuation ?? 0),
                'low_stock_count' => (int) ($productStats->low_stock_count ?? 0),
                'total_categories' => Category::count(),
                'total_suppliers' => Supplier::count(),
                'stock_in_tx' => (int) ($movementCounts['in']->total_tx ?? 0),
                'stock_out_tx' => (int) ($movementCounts['out']->total_tx ?? 0),
            ],
            'low_stock_products' => $lowStockProducts,
            'recent_movements' => $recentMovements,
        ]);
    }
}
