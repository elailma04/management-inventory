<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@inventory.test'],
            [
                'name' => 'Ela Admin Gudang',
                'password' => Hash::make('password'),
                'role' => 'admin',
            ]
        );

        $staff = User::updateOrCreate(
            ['email' => 'staff@inventory.test'],
            [
                'name' => 'Staff Operasional',
                'password' => Hash::make('password'),
                'role' => 'staff',
            ]
        );

        $catElektronik = Category::firstOrCreate(
            ['slug' => 'elektronik-kantor'],
            ['name' => 'Elektronik Kantor', 'description' => 'Perangkat keras komputer, monitor, dan printer']
        );
        $catAtk = Category::firstOrCreate(
            ['slug' => 'alat-tulis-kantor'],
            ['name' => 'Alat Tulis Kantor', 'description' => 'Kertas, tinta, dan perlengkapan administrasi']
        );
        $catJaringan = Category::firstOrCreate(
            ['slug' => 'perangkat-jaringan'],
            ['name' => 'Perangkat Jaringan', 'description' => 'Router, switch, dan kabel LAN']
        );

        $supNusantara = Supplier::firstOrCreate(
            ['code' => 'SUP-001'],
            [
                'name' => 'PT Nusantara Tech Supply',
                'contact_person' => 'Budi Santoso',
                'phone' => '081234567890',
                'email' => 'sales@nusantaratech.test',
                'address' => 'Surabaya, Jawa Timur',
            ]
        );
        $supMandiri = Supplier::firstOrCreate(
            ['code' => 'SUP-002'],
            [
                'name' => 'CV Mandiri Office Mart',
                'contact_person' => 'Rina Kartika',
                'phone' => '081298765432',
                'email' => 'order@mandirioffice.test',
                'address' => 'Malang, Jawa Timur',
            ]
        );

        $products = [
            ['sku' => 'ELK-MON-01', 'name' => 'Monitor LED 24 Inch IPS', 'category_id' => $catElektronik->id, 'supplier_id' => $supNusantara->id, 'unit' => 'unit', 'stock' => 14, 'min_stock' => 5, 'cost_price' => 1750000, 'selling_price' => 2100000],
            ['sku' => 'ELK-KEY-02', 'name' => 'Keyboard Mechanical Wireless', 'category_id' => $catElektronik->id, 'supplier_id' => $supNusantara->id, 'unit' => 'pcs', 'stock' => 4, 'min_stock' => 6, 'cost_price' => 420000, 'selling_price' => 550000],
            ['sku' => 'JAR-RTR-01', 'name' => 'Mikrotik RouterBoard RB750Gr3', 'category_id' => $catJaringan->id, 'supplier_id' => $supNusantara->id, 'unit' => 'unit', 'stock' => 3, 'min_stock' => 5, 'cost_price' => 890000, 'selling_price' => 1050000],
            ['sku' => 'JAR-KBL-02', 'name' => 'Kabel UTP Cat6 (Box 305m)', 'category_id' => $catJaringan->id, 'supplier_id' => $supNusantara->id, 'unit' => 'box', 'stock' => 9, 'min_stock' => 3, 'cost_price' => 1250000, 'selling_price' => 1490000],
            ['sku' => 'ATK-KRT-01', 'name' => 'Kertas HVS A4 80gsm (Rim)', 'category_id' => $catAtk->id, 'supplier_id' => $supMandiri->id, 'unit' => 'rim', 'stock' => 42, 'min_stock' => 15, 'cost_price' => 52000, 'selling_price' => 65000],
            ['sku' => 'ATK-TNT-02', 'name' => 'Tinta Printer Hitam 100ml', 'category_id' => $catAtk->id, 'supplier_id' => $supMandiri->id, 'unit' => 'botol', 'stock' => 5, 'min_stock' => 8, 'cost_price' => 75000, 'selling_price' => 95000],
        ];

        foreach ($products as $pData) {
            $product = Product::firstOrCreate(['sku' => $pData['sku']], $pData);
            if ($product->stockMovements()->count() === 0) {
                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $admin->id,
                    'type' => 'in',
                    'quantity' => $product->stock,
                    'stock_before' => 0,
                    'stock_after' => $product->stock,
                    'reference_no' => 'INIT-' . Str::upper(Str::random(5)),
                    'notes' => 'Stok awal gudang',
                ]);
            }
        }
    }
}
