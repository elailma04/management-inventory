# Management Inventory — Sistem Manajemen Inventori (Laravel 13 REST API + React)

Aplikasi portofolio Full Stack dengan arsitektur terpisah antara **Backend REST API (Laravel 13 + Sanctum + MySQL)** dan **Frontend SPA (React + Vite + Tailwind CSS)**.

> **Status Proyek (Mode Demo):** Aplikasi ini berjalan dalam **mode demo** untuk keperluan portofolio & simulasi alur gudang. Database sudah dilengkapi *seeder* data awal (kategori, supplier, produk, riwayat stok) serta tombol cepat akun demo di halaman login.

## Fitur Utama
- **Autentikasi Token (Laravel Sanctum) & RBAC (`admin` vs `staff`):**
  - **Admin:** Dashboard Statistik & Alert Stok Menipis, CRUD Master Barang, Kategori & Supplier, Kelola User, Riwayat Stok, Stok Opname (`adjustment`), serta Laporan & Export (CSV/Excel & Cetak PDF).
  - **Staff:** Dashboard Staff (Daftar Stok), pencatatan transaksi **Barang Masuk (IN)** dan **Barang Keluar (OUT)** dengan validasi anti-stok minus, serta Riwayat Transaksi.
- **Pergerakan Stok Transaksional:** Menggunakan `DB::transaction()` + `lockForUpdate()` agar bebas *race condition* dan stok tidak pernah minus.
- **Audit Trail:** Mencatat waktu, stok awal, perubahan, stok akhir, nomor referensi, catatan, dan petugas.

## Dokumentasi Diagram (`docs/`)
Seluruh diagram arsitektur (format **draw.io**) tersedia di folder `docs/` dan dapat dibuka melalui [app.diagrams.net](https://app.diagrams.net) atau ekstensi *Draw.io Integration* di VS Code:
- [`docs/flowchart-sistem.drawio`](docs/flowchart-sistem.drawio) — Flowchart alur login, RBAC Admin vs Staff, dan transaksi.
- [`docs/usecase-diagram.drawio`](docs/usecase-diagram.drawio) — Use Case Diagram untuk Admin & Staff Gudang.
- [`docs/erd-management-inventory.drawio`](docs/erd-management-inventory.drawio) — ERD Database MySQL (`users`, `categories`, `suppliers`, `products`, `stock_movements`).
- [`docs/activity-diagram.drawio`](docs/activity-diagram.drawio) — Activity Diagram transaksi Barang Masuk (`IN`) & Barang Keluar (`OUT`).
- [`docs/sequence-diagram.drawio`](docs/sequence-diagram.drawio) — Sequence Diagram autentikasi Sanctum & transaksi stok.

## Panduan Singkat Penggunaan (Mode Demo)
1. Buka `http://localhost:5173` setelah server backend & frontend berjalan.
2. Di halaman **Login**, pilih salah satu tombol **Akun Demo** di bagian bawah form:
   - **Admin (`admin@inventory.test` / `password`):**
     - Masuk ke **Dashboard Admin** untuk melihat KPI, valuasi stok, dan peringatan stok menipis.
     - Kelola data melalui menu **Master Barang**, **Kategori & Supplier**, dan **Kelola User**.
     - Lakukan pencatatan **Stok Masuk / Keluar / Stok Opname** dari tombol `+/- Stok` di Master Barang.
     - Buka **Laporan & Export** untuk memfilter laporan dan mengunduh **CSV (Excel)** atau **Cetak / Simpan PDF**.
   - **Staff (`staff@inventory.test` / `password`):**
     - Langsung diarahkan ke **Dashboard Staff (Daftar Stok)**.
     - Gunakan tombol **`+ Barang Masuk (IN)`** untuk menambah stok atau **`- Barang Keluar (OUT)`** untuk mengurangi stok (sistem otomatis menolak jika jumlah keluar melebihi stok tersedia).
     - Pantau log transaksi pada menu **Riwayat Transaksi**.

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
