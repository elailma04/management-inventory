<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\StockMovementController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Read-only master & daftar stok untuk Admin & Staff
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/suppliers', [SupplierController::class, 'index']);
    Route::get('/products', [ProductController::class, 'index']);

    // Transaksi stok (Staff: IN & OUT, Admin: IN, OUT, & Adjustment)
    Route::get('/stock-movements', [StockMovementController::class, 'index']);
    Route::post('/stock-movements', [StockMovementController::class, 'store']);

    // Khusus Admin sesuai flowchart
    Route::middleware('admin')->group(function () {
        Route::get('/dashboard/summary', [DashboardController::class, 'summary']);

        Route::apiResource('/categories', CategoryController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('/suppliers', SupplierController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('/products', ProductController::class)->only(['store', 'update', 'destroy']);

        Route::apiResource('/users', UserController::class)->except(['show']);

        Route::get('/reports', [ReportController::class, 'index']);
        Route::get('/reports/export', [ReportController::class, 'export']);
    });
});
