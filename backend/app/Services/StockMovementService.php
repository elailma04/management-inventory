<?php

namespace App\Services;

use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockMovementService
{
    /**
     * Catat pergerakan stok secara atomik dengan pessimistic locking agar bebas race condition.
     */
    public function record(array $data, User $actor): StockMovement
    {
        return DB::transaction(function () use ($data, $actor) {
            /** @var Product $product */
            $product = Product::lockForUpdate()->findOrFail($data['product_id']);
            $type = $data['type'];
            $qty = (int) $data['quantity'];
            $before = (int) $product->stock;

            $after = match ($type) {
                'in' => $before + $qty,
                'out' => $before - $qty,
                'adjustment' => $qty,
            };

            if ($after < 0) {
                throw ValidationException::withMessages([
                    'quantity' => ["Stok {$product->name} tidak mencukupi (tersedia: {$before} {$product->unit})."],
                ]);
            }

            $product->update(['stock' => $after]);

            return StockMovement::create([
                'product_id' => $product->id,
                'user_id' => $actor->id,
                'type' => $type,
                'quantity' => $qty,
                'stock_before' => $before,
                'stock_after' => $after,
                'reference_no' => $data['reference_no'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);
        });
    }
}
