# Management Inventory — Sistem Manajemen Inventori (Laravel 13 REST API + React)

Aplikasi portofolio Full Stack dengan arsitektur terpisah antara **Backend REST API (Laravel 13 + Sanctum + MySQL)** dan **Frontend SPA (React + Vite + Tailwind CSS)**.

## Fitur Utama
- **Autentikasi Token (Laravel Sanctum) & RBAC (`admin` vs `staff`):**
  - **Admin:** Dashboard Statistik & Alert Stok Menipis, CRUD Master Barang, Kategori & Supplier, Kelola User, Riwayat Stok, Stok Opname (`adjustment`), serta Laporan & Export (CSV/Excel & Cetak PDF).
  - **Staff:** Dashboard Staff (Daftar Stok), pencatatan transaksi **Barang Masuk (IN)** dan **Barang Keluar (OUT)** dengan validasi anti-stok minus, serta Riwayat Transaksi.
- **Pergerakan Stok Transaksional:** Menggunakan `DB::transaction()` + `lockForUpdate()` agar bebas *race condition* dan stok tidak pernah minus.
- **Audit Trail:** Mencatat waktu, stok awal, perubahan, stok akhir, nomor referensi, catatan, dan petugas.

## Cara Menjalankan Lokal
### Opsi 1: 1 Terminal (PowerShell)
```powershell
cd D:\Portofolio\inventory-system
.\start.ps1
```

### Opsi 2: 2 Terminal Terpisah
1. **Backend (`backend/`):**
   ```powershell
   cd D:\Portofolio\inventory-system\backend
   php artisan migrate --seed
   php artisan serve --port=8000
   ```
2. **Frontend (`frontend/`):**
   ```powershell
   cd D:\Portofolio\inventory-system\frontend
   npm install
   npm run dev
   ```

Buka `http://localhost:5173`.
- **Akun Admin:** `admin@inventory.test` / `password`
- **Akun Staff:** `staff@inventory.test` / `password`
