<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StockMovement;
use App\Services\StockMovementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StockMovementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = StockMovement::with(['product:id,sku,name,unit', 'user:id,name']);

        if ($request->filled('type') && in_array($request->input('type'), ['in', 'out', 'adjustment'], true)) {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('product_id')) {
            $query->where('product_id', $request->integer('product_id'));
        }

        return response()->json($query->latest()->paginate(15));
    }

    public function store(Request $request, StockMovementService $service): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'type' => ['required', 'in:in,out,adjustment'],
            'quantity' => ['required', 'integer', 'min:1'],
            'reference_no' => ['nullable', 'string', 'max:80'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        if ($validated['type'] === 'adjustment' && !$request->user()->isAdmin()) {
            return response()->json(['message' => 'Hanya Admin yang dapat melakukan stok opname / adjustment.'], 403);
        }

        $movement = $service->record($validated, $request->user());
        $movement->load(['product:id,sku,name,unit', 'user:id,name']);

        return response()->json($movement, 201);
    }
}
