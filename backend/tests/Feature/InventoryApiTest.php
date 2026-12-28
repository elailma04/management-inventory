<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class InventoryApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_flowchart_rbac_admin_and_staff_flows(): void
    {
        $admin = User::create([
            'name' => 'Admin Test',
            'email' => 'admin@test.local',
            'password' => Hash::make('secret123'),
            'role' => 'admin',
        ]);

        $staff = User::create([
            'name' => 'Staff Test',
            'email' => 'staff@test.local',
            'password' => Hash::make('secret123'),
            'role' => 'staff',
        ]);

        // 1. Login gagal dengan kredensial salah
        $this->postJson('/api/auth/login', [
            'email' => 'staff@test.local',
            'password' => 'wrong-password',
        ])->assertStatus(422);

        // 2. Login berhasil untuk Admin & buat Master Data (Kategori, Supplier, Produk)
        $adminLogin = $this->postJson('/api/auth/login', [
            'email' => 'admin@test.local',
            'password' => 'secret123',
        ])->assertStatus(200)->assertJsonStructure(['token', 'user']);

        $adminToken = $adminLogin->json('token');

        $catRes = $this->withToken($adminToken)->postJson('/api/categories', [
            'name' => 'Sparepart Mekanik',
        ])->assertStatus(201);

        $supRes = $this->withToken($adminToken)->postJson('/api/suppliers', [
            'code' => 'SUP-TST-1',
            'name' => 'PT Maju Jaya',
        ])->assertStatus(201);

        $prodRes = $this->withToken($adminToken)->postJson('/api/products', [
            'category_id' => $catRes->json('id'),
            'supplier_id' => $supRes->json('id'),
            'sku' => 'SKU-TST-01',
            'name' => 'Bearing 6205',
            'unit' => 'pcs',
            'stock' => 10,
            'min_stock' => 5,
            'cost_price' => 50000,
            'selling_price' => 75000,
        ])->assertStatus(201);

        $productId = $prodRes->json('id');

        // 3. Admin kelola user (CRUD) & tidak bisa hapus akun sendiri
        $newUserRes = $this->withToken($adminToken)->postJson('/api/users', [
            'name' => 'Staff Baru',
            'email' => 'staff2@test.local',
            'password' => 'secret123',
            'role' => 'staff',
        ])->assertStatus(201);

        $this->withToken($adminToken)->deleteJson("/api/users/{$admin->id}")
            ->assertStatus(422);

        $this->withToken($adminToken)->deleteJson('/api/users/' . $newUserRes->json('id'))
            ->assertStatus(200);

        // 4. Staff login -> Lihat daftar stok & transaksi IN / OUT
        $this->app['auth']->forgetGuards();
        $staffToken = $staff->createToken('test')->plainTextToken;

        $this->withToken($staffToken)->getJson('/api/products')
            ->assertStatus(200)
            ->assertJsonPath('total', 1);

        $this->withToken($staffToken)->postJson('/api/stock-movements', [
            'product_id' => $productId,
            'type' => 'in',
            'quantity' => 5,
            'reference_no' => 'PO-001',
        ])->assertStatus(201)->assertJsonPath('stock_after', 15);

        $this->withToken($staffToken)->postJson('/api/stock-movements', [
            'product_id' => $productId,
            'type' => 'out',
            'quantity' => 20,
        ])->assertStatus(422);

        $this->withToken($staffToken)->postJson('/api/stock-movements', [
            'product_id' => $productId,
            'type' => 'out',
            'quantity' => 3,
            'reference_no' => 'SO-001',
        ])->assertStatus(201)->assertJsonPath('stock_after', 12);

        // 5. Staff ditolak mengakses fitur khusus Admin (403)
        $this->withToken($staffToken)->postJson('/api/products', [
            'sku' => 'SKU-ILLEGAL',
            'name' => 'Illegal',
            'unit' => 'pcs',
            'stock' => 1,
            'min_stock' => 1,
            'cost_price' => 1000,
            'selling_price' => 2000,
        ])->assertStatus(403);

        $this->withToken($staffToken)->getJson('/api/users')->assertStatus(403);
        $this->withToken($staffToken)->getJson('/api/reports')->assertStatus(403);
        $this->withToken($staffToken)->getJson('/api/dashboard/summary')->assertStatus(403);
        $this->withToken($staffToken)->postJson('/api/stock-movements', [
            'product_id' => $productId,
            'type' => 'adjustment',
            'quantity' => 8,
        ])->assertStatus(403);

        // 6. Admin cek dashboard summary, laporan JSON, export CSV, dan hapus produk
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)->postJson('/api/stock-movements', [
            'product_id' => $productId,
            'type' => 'adjustment',
            'quantity' => 4,
            'notes' => 'Hasil stok opname',
        ])->assertStatus(201)->assertJsonPath('stock_after', 4);

        $this->withToken($adminToken)->getJson('/api/dashboard/summary')
            ->assertStatus(200)
            ->assertJsonPath('kpis.total_products', 1)
            ->assertJsonPath('kpis.low_stock_count', 1);

        $this->withToken($adminToken)->getJson('/api/reports')
            ->assertStatus(200)
            ->assertJsonPath('summary.total_products', 1);

        $this->withToken($adminToken)->get('/api/reports/export?dataset=products')
            ->assertStatus(200)
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');

        $this->withToken($adminToken)->deleteJson("/api/products/{$productId}")
            ->assertStatus(200);
    }
}
