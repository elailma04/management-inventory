import { useEffect, useState } from 'react';
import { apiRequest, downloadExport, getToken, setToken } from './lib/api';

const formatRupiah = (num) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(num || 0));

const formatDateTime = (iso) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

function NavIcon({ name }) {
  const cls = 'w-4 h-4 shrink-0';
  switch (name) {
    case 'dashboard':
    case 'staff_stock':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
        </svg>
      );
    case 'products':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      );
    case 'master':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      );
    case 'users':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case 'movements':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    case 'reports':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    default:
      return null;
  }
}

function BrandLogo({ size = 42 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="shrink-0 drop-shadow-md">
      <defs>
        <linearGradient id="la-brand-bg" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id="la-brand-shine" x1="32" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M32 3L57 17.5V46.5L32 61L7 46.5V17.5L32 3Z" fill="url(#la-brand-bg)" />
      <path d="M32 3L57 17.5L32 31.5L7 17.5L32 3Z" fill="url(#la-brand-shine)" />
      <path d="M32 5.5L54.8 18.7V45.3L32 58.5L9.2 45.3V18.7L32 5.5Z" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
      <path d="M17.5 23V40.5H27.5" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32.2" cy="40" r="2.6" fill="#FBBF24" />
      <path d="M36.5 40.5L42.5 23L48.5 40.5" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38.6 35.2H46.4" stroke="#93C5FD" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

function LoginScreen({ onSuccess }) {
  const [email, setEmail] = useState('admin@inventory.test');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setToken(res.token);
      onSuccess(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="mb-6 flex items-center gap-3.5">
          <BrandLogo size={48} />
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700">
              Laravel 13 REST API + React SPA
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1 leading-tight">Management Inventory</h1>
            <p className="text-xs text-slate-500 mt-0.5">Sistem Manajemen Inventori &amp; Pergerakan Stok</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Memproses...' : 'Masuk ke Sistem'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-500">Akun Demo:</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setEmail('admin@inventory.test'); setPassword('password'); }}
              className="px-2.5 py-1 rounded text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => { setEmail('staff@inventory.test'); setPassword('password'); }}
              className="px-2.5 py-1 rounded text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              Staff
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState('dashboard');
  const [toast, setToast] = useState({ type: '', text: '' });

  // Shared state
  const [summary, setSummary] = useState(null);
  const [productsData, setProductsData] = useState({ data: [], current_page: 1, last_page: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [movementsData, setMovementsData] = useState({ data: [], current_page: 1, last_page: 1 });
  const [movementTypeFilter, setMovementTypeFilter] = useState('');
  const [usersList, setUsersList] = useState([]);

  // Modals
  const [productModal, setProductModal] = useState(null); // null | { mode: 'create' | 'edit', item? }
  const [stockModal, setStockModal] = useState(null); // null | { product, defaultType? }
  const [userModal, setUserModal] = useState(null); // null | { mode: 'create' | 'edit', item? }

  function notify(text, type = 'success') {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 3500);
  }

  function applyAuthenticatedUser(u) {
    setUser(u);
    setTab(u.role === 'admin' ? 'dashboard' : 'staff_stock');
  }

  async function loadAll(page = 1, movPage = 1, activeUser = user) {
    if (!activeUser) return;
    try {
      const q = new URLSearchParams({ page: String(page) });
      if (search.trim()) q.set('search', search.trim());
      if (lowStockOnly) q.set('low_stock', '1');

      const mq = new URLSearchParams({ page: String(movPage) });
      if (movementTypeFilter) mq.set('type', movementTypeFilter);

      const requests = [
        apiRequest(`/products?${q.toString()}`),
        apiRequest('/categories'),
        apiRequest('/suppliers'),
        apiRequest(`/stock-movements?${mq.toString()}`),
      ];

      if (activeUser.role === 'admin') {
        requests.push(apiRequest('/dashboard/summary'));
        requests.push(apiRequest('/users'));
      }

      const [prodRes, catRes, supRes, movRes, sumRes, usersRes] = await Promise.all(requests);
      setProductsData(prodRes);
      setCategories(catRes);
      setSuppliers(supRes);
      setMovementsData(movRes);
      if (activeUser.role === 'admin') {
        setSummary(sumRes);
        setUsersList(usersRes);
      } else {
        setSummary(null);
        setUsersList([]);
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setBooting(false);
      return;
    }
    apiRequest('/auth/me')
      .then((u) => applyAuthenticatedUser(u))
      .catch(() => setToken(null))
      .finally(() => setBooting(false));
  }, []);

  useEffect(() => {
    if (user) {
      loadAll(1, 1, user);
    }
  }, [user, lowStockOnly, movementTypeFilter]);

  async function handleLogout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setToken(null);
    setUser(null);
    setSummary(null);
    setUsersList([]);
  }

  if (booting) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">Memuat aplikasi...</div>;
  }

  if (!user) {
    return <LoginScreen onSuccess={(u) => applyAuthenticatedUser(u)} />;
  }

  const isAdmin = user.role === 'admin';
  const navItems = isAdmin
    ? [
        ['dashboard', 'Dashboard Admin'],
        ['products', 'Master Barang'],
        ['master', 'Kategori & Supplier'],
        ['users', 'Kelola User'],
        ['movements', 'Riwayat Stok'],
        ['reports', 'Laporan & Export'],
      ]
    : [
        ['staff_stock', 'Dashboard Staff (Stok)'],
        ['movements', 'Riwayat Transaksi'],
      ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0 print:hidden">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <BrandLogo size={42} />
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-tight leading-tight">Management Inventory</div>
            <div className="text-[11px] text-slate-400 mt-0.5 truncate">
              {isAdmin ? 'Admin Control Panel' : 'Staff Warehouse Panel'}
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 text-sm font-semibold">
          {navItems.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`w-full flex items-center gap-3 text-left px-3.5 py-2.5 rounded-lg transition cursor-pointer ${
                tab === key ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <NavIcon name={key} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800 text-xs">
          <div className="font-bold text-white">{user.name}</div>
          <div className="text-slate-400 uppercase mt-0.5">{user.role}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full py-2 rounded-lg bg-slate-800 hover:bg-red-600 text-slate-200 font-semibold transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6 md:p-8 overflow-x-auto print:p-0">
        {toast.text && (
          <div
            className={`mb-4 px-4 py-3 rounded-lg text-sm font-semibold border print:hidden ${
              toast.type === 'error'
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* ADMIN: DASHBOARD STATISTIK & ALERT STOK */}
        {isAdmin && tab === 'dashboard' && summary && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Admin</h1>
              <p className="text-sm text-slate-500">Statistik inventori real-time dan peringatan stok menipis</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Total Produk</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.kpis.total_products}</div>
                <div className="text-xs text-slate-400 mt-1">{summary.kpis.total_categories} Kategori • {summary.kpis.total_suppliers} Supplier</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Total Unit Tersedia</div>
                <div className="text-2xl font-extrabold text-blue-700 mt-1">{summary.kpis.total_units}</div>
                <div className="text-xs text-slate-400 mt-1">Masuk: {summary.kpis.stock_in_tx} • Keluar: {summary.kpis.stock_out_tx}</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Valuasi Aset Stok</div>
                <div className="text-xl font-extrabold text-emerald-700 mt-1">{formatRupiah(summary.kpis.total_valuation)}</div>
                <div className="text-xs text-slate-400 mt-1">Berdasarkan harga modal</div>
              </div>
              <div className="bg-white p-5 rounded-xl border border-red-200 bg-red-50/40">
                <div className="text-xs font-bold text-red-600 uppercase">Stok Menipis</div>
                <div className="text-2xl font-extrabold text-red-700 mt-1">{summary.kpis.low_stock_count}</div>
                <div className="text-xs text-red-500 mt-1">Perlu restock segera</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-800">
                  Peringatan Stok Menipis
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Produk</th>
                      <th className="px-4 py-2.5 text-right">Stok</th>
                      <th className="px-4 py-2.5 text-right">Min</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summary.low_stock_products.length === 0 && (
                      <tr><td colSpan="3" className="px-4 py-6 text-center text-slate-400">Semua stok aman</td></tr>
                    )}
                    {summary.low_stock_products.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-slate-800">{p.name}</div>
                          <div className="text-xs text-slate-400 font-mono">{p.sku}</div>
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-red-600">{p.stock} {p.unit}</td>
                        <td className="px-4 py-2.5 text-right text-slate-500">{p.min_stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-800">
                  Aktivitas Stok Terbaru
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Barang</th>
                      <th className="px-4 py-2.5 text-center">Tipe</th>
                      <th className="px-4 py-2.5 text-right">Perubahan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summary.recent_movements.map((m) => (
                      <tr key={m.id}>
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-slate-800">{m.product?.name}</div>
                          <div className="text-xs text-slate-400">{m.user?.name} • {m.reference_no || '-'}</div>
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                            m.type === 'in' ? 'bg-emerald-100 text-emerald-700' :
                            m.type === 'out' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                          }`}>{m.type}</span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs">
                          {m.stock_before} → <strong>{m.stock_after}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* STAFF: DASHBOARD DAFTAR STOK + TRANSAKSI IN / OUT */}
        {!isAdmin && tab === 'staff_stock' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Staff — Daftar Stok Barang</h1>
              <p className="text-sm text-slate-500">Pilih barang lalu catat transaksi Barang Masuk (IN) atau Barang Keluar (OUT)</p>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <form
                onSubmit={(e) => { e.preventDefault(); loadAll(1, movementsData.current_page); }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Cari SKU atau nama barang..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm w-64"
                />
                <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-white text-sm font-semibold cursor-pointer">
                  Cari
                </button>
              </form>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lowStockOnly}
                  onChange={(e) => setLowStockOnly(e.target.checked)}
                />
                Hanya Stok Menipis
              </label>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left">SKU / Barang</th>
                    <th className="px-4 py-3 text-left">Kategori</th>
                    <th className="px-4 py-3 text-right">Stok Tersedia</th>
                    <th className="px-4 py-3 text-right">Min. Stok</th>
                    <th className="px-4 py-3 text-right">Transaksi Stok</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productsData.data.map((p) => {
                    const isLow = p.stock <= p.min_stock;
                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-xs text-slate-400 font-mono">{p.sku}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{p.category?.name || '-'}</td>
                        <td className={`px-4 py-3 text-right font-bold ${isLow ? 'text-red-600' : 'text-slate-800'}`}>
                          {p.stock} {p.unit}
                          {isLow && <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded bg-red-100 text-red-700">LOW</span>}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-500">{p.min_stock} {p.unit}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setStockModal({ product: p, defaultType: 'in' })}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                          >
                            + Barang Masuk (IN)
                          </button>
                          <button
                            type="button"
                            onClick={() => setStockModal({ product: p, defaultType: 'out' })}
                            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                          >
                            - Barang Keluar (OUT)
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {productsData.last_page > 1 && (
              <div className="flex justify-end gap-2">
                {Array.from({ length: productsData.last_page }, (_, i) => i + 1).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => loadAll(pg, movementsData.current_page)}
                    className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                      pg === productsData.current_page ? 'bg-blue-700 text-white' : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    {pg}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ADMIN: MASTER BARANG */}
        {isAdmin && tab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">Master Barang</h1>
                <p className="text-sm text-slate-500">Total {productsData.total} SKU terdaftar</p>
              </div>
              <button
                type="button"
                onClick={() => setProductModal({ mode: 'create' })}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold cursor-pointer"
              >
                + Tambah Produk
              </button>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <form
                onSubmit={(e) => { e.preventDefault(); loadAll(1, movementsData.current_page); }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Cari SKU atau nama produk..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm w-64"
                />
                <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-white text-sm font-semibold cursor-pointer">
                  Cari
                </button>
              </form>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lowStockOnly}
                  onChange={(e) => setLowStockOnly(e.target.checked)}
                />
                Hanya Stok Menipis
              </label>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left">SKU / Produk</th>
                    <th className="px-4 py-3 text-left">Kategori</th>
                    <th className="px-4 py-3 text-left">Supplier</th>
                    <th className="px-4 py-3 text-right">Stok</th>
                    <th className="px-4 py-3 text-right">Harga Jual</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productsData.data.map((p) => {
                    const isLow = p.stock <= p.min_stock;
                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-xs text-slate-400 font-mono">{p.sku}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{p.category?.name || '-'}</td>
                        <td className="px-4 py-3 text-slate-600">{p.supplier?.name || '-'}</td>
                        <td className={`px-4 py-3 text-right font-bold ${isLow ? 'text-red-600' : 'text-slate-800'}`}>
                          {p.stock} {p.unit}
                          {isLow && <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded bg-red-100 text-red-700">LOW</span>}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700">{formatRupiah(p.selling_price)}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setStockModal({ product: p, defaultType: 'in' })}
                            className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold cursor-pointer"
                          >
                            +/- Stok
                          </button>
                          <button
                            type="button"
                            onClick={() => setProductModal({ mode: 'edit', item: p })}
                            className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!confirm(`Hapus produk ${p.name}?`)) return;
                              try {
                                await apiRequest(`/products/${p.id}`, { method: 'DELETE' });
                                notify('Produk dihapus.');
                                loadAll(productsData.current_page, movementsData.current_page);
                              } catch (err) {
                                notify(err.message, 'error');
                              }
                            }}
                            className="px-2.5 py-1 rounded bg-red-50 text-red-600 border border-red-200 text-xs font-bold cursor-pointer"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {productsData.last_page > 1 && (
              <div className="flex justify-end gap-2">
                {Array.from({ length: productsData.last_page }, (_, i) => i + 1).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => loadAll(pg, movementsData.current_page)}
                    className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                      pg === productsData.current_page ? 'bg-blue-700 text-white' : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    {pg}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ADMIN: KATEGORI & SUPPLIER */}
        {isAdmin && tab === 'master' && (
          <MasterDataSection
            categories={categories}
            suppliers={suppliers}
            isAdmin={isAdmin}
            onChanged={() => loadAll(productsData.current_page, movementsData.current_page)}
            notify={notify}
          />
        )}

        {/* ADMIN: KELOLA USER */}
        {isAdmin && tab === 'users' && (
          <UsersSection
            users={usersList}
            currentUserId={user.id}
            onOpenModal={(modal) => setUserModal(modal)}
            onChanged={() => loadAll(productsData.current_page, movementsData.current_page)}
            notify={notify}
          />
        )}

        {/* SHARED: STOCK MOVEMENTS */}
        {tab === 'movements' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">Riwayat Pergerakan Stok</h1>
                <p className="text-sm text-slate-500">Catatan lengkap barang masuk, barang keluar, dan perubahan jumlah stok</p>
              </div>
              <select
                value={movementTypeFilter}
                onChange={(e) => setMovementTypeFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
              >
                <option value="">Semua Transaksi</option>
                <option value="in">Barang Masuk (IN)</option>
                <option value="out">Barang Keluar (OUT)</option>
                {isAdmin && <option value="adjustment">Stok Opname (ADJUSTMENT)</option>}
              </select>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left">Waktu</th>
                    <th className="px-4 py-3 text-left">Produk</th>
                    <th className="px-4 py-3 text-left">Jenis Transaksi</th>
                    <th className="px-4 py-3 text-right">Stok Awal</th>
                    <th className="px-4 py-3 text-right">Perubahan</th>
                    <th className="px-4 py-3 text-right">Stok Akhir</th>
                    <th className="px-4 py-3 text-left">Keterangan &amp; Ref</th>
                    <th className="px-4 py-3 text-left">Petugas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movementsData.data.length === 0 && (
                    <tr>
                      <td colSpan="8" className="px-4 py-8 text-center text-slate-400">
                        Belum ada riwayat pergerakan stok.
                      </td>
                    </tr>
                  )}
                  {movementsData.data.map((m) => {
                    const unit = m.product?.unit || '';
                    const isIn = m.type === 'in';
                    const isOut = m.type === 'out';
                    const typeLabel = isIn ? 'Barang Masuk' : isOut ? 'Barang Keluar' : 'Stok Opname';
                    const badgeClass = isIn
                      ? 'bg-emerald-100 text-emerald-800'
                      : isOut
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800';
                    const deltaText = isIn
                      ? `+${m.quantity} ${unit}`
                      : isOut
                        ? `-${m.quantity} ${unit}`
                        : `Set ${m.quantity} ${unit}`;
                    const deltaClass = isIn
                      ? 'text-emerald-700'
                      : isOut
                        ? 'text-amber-700'
                        : 'text-blue-700';

                    return (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTime(m.created_at)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{m.product?.name}</div>
                          <div className="text-xs text-slate-400 font-mono">{m.product?.sku}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold ${badgeClass}`}>
                            {typeLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-500 whitespace-nowrap">
                          {m.stock_before} {unit}
                        </td>
                        <td className={`px-4 py-3 text-right font-extrabold whitespace-nowrap ${deltaClass}`}>
                          {deltaText}
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-slate-900 whitespace-nowrap">
                          {m.stock_after} {unit}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {m.reference_no && (
                            <div className="font-mono text-xs font-bold text-slate-800">{m.reference_no}</div>
                          )}
                          <div className={`text-xs ${m.notes ? 'text-slate-600' : 'text-slate-400 italic'}`}>
                            {m.notes || 'Tanpa catatan'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{m.user?.name}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {movementsData.last_page > 1 && (
              <div className="flex justify-end gap-2">
                {Array.from({ length: movementsData.last_page }, (_, i) => i + 1).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => loadAll(productsData.current_page, pg)}
                    className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                      pg === movementsData.current_page ? 'bg-blue-700 text-white' : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    {pg}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ADMIN: LAPORAN & EXPORT */}
        {isAdmin && tab === 'reports' && <ReportsSection notify={notify} />}
      </main>

      {/* MODAL: PRODUCT CREATE / EDIT */}
      {isAdmin && productModal && (
        <ProductFormModal
          modal={productModal}
          categories={categories}
          suppliers={suppliers}
          onClose={() => setProductModal(null)}
          onSaved={() => {
            setProductModal(null);
            notify(productModal.mode === 'create' ? 'Produk ditambahkan.' : 'Produk diperbarui.');
            loadAll(productsData.current_page, movementsData.current_page);
          }}
          notify={notify}
        />
      )}

      {/* MODAL: STOCK MOVEMENT */}
      {stockModal && (
        <StockMovementModal
          product={stockModal.product}
          defaultType={stockModal.defaultType || 'in'}
          isAdmin={isAdmin}
          onClose={() => setStockModal(null)}
          onSaved={() => {
            setStockModal(null);
            notify('Pergerakan stok berhasil dicatat.');
            loadAll(productsData.current_page, movementsData.current_page);
          }}
          notify={notify}
        />
      )}

      {/* MODAL: USER CREATE / EDIT */}
      {isAdmin && userModal && (
        <UserFormModal
          modal={userModal}
          onClose={() => setUserModal(null)}
          onSaved={() => {
            setUserModal(null);
            notify(userModal.mode === 'create' ? 'User berhasil ditambahkan.' : 'User berhasil diperbarui.');
            loadAll(productsData.current_page, movementsData.current_page);
          }}
          notify={notify}
        />
      )}
    </div>
  );
}

function UsersSection({ users, currentUserId, onOpenModal, onChanged, notify }) {
  async function handleDelete(u) {
    if (!confirm(`Hapus user ${u.name} (${u.email})?`)) return;
    try {
      await apiRequest(`/users/${u.id}`, { method: 'DELETE' });
      notify('User berhasil dihapus.');
      onChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Kelola User</h1>
          <p className="text-sm text-slate-500">Atur akun Admin dan Staff yang dapat mengakses sistem</p>
        </div>
        <button
          type="button"
          onClick={() => onOpenModal({ mode: 'create' })}
          className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold cursor-pointer"
        >
          + Tambah User
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 text-left">Nama</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-center">Role</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-bold text-slate-900">{u.name}</td>
                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                    u.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => onOpenModal({ mode: 'edit', item: u })}
                    className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Ubah
                  </button>
                  {u.id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => handleDelete(u)}
                      className="px-2.5 py-1 rounded bg-red-50 text-red-600 border border-red-200 text-xs font-bold cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReportsSection({ notify }) {
  const [dataset, setDataset] = useState('products');
  const [lowStock, setLowStock] = useState(false);
  const [type, setType] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchReport() {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (lowStock) q.set('low_stock', '1');
      if (type) q.set('type', type);
      if (dateFrom) q.set('date_from', dateFrom);
      if (dateTo) q.set('date_to', dateTo);

      const res = await apiRequest(`/reports?${q.toString()}`);
      setReport(res);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReport();
  }, [lowStock, type, dateFrom, dateTo]);

  async function handleExportCsv() {
    try {
      const q = new URLSearchParams({ dataset });
      if (dataset === 'products' && lowStock) q.set('low_stock', '1');
      if (dataset === 'movements') {
        if (type) q.set('type', type);
        if (dateFrom) q.set('date_from', dateFrom);
        if (dateTo) q.set('date_to', dateTo);
      }
      const fname = dataset === 'products' ? 'laporan-stok-barang.csv' : 'laporan-pergerakan-stok.csv';
      await downloadExport(`/reports/export?${q.toString()}`, fname);
      notify('File CSV berhasil diunduh.');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Laporan &amp; Export</h1>
          <p className="text-sm text-slate-500">Lihat ringkasan laporan, unduh CSV (Excel), atau cetak PDF</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer"
          >
            Export CSV (Excel)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold cursor-pointer"
          >
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center gap-4 print:hidden">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDataset('products')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              dataset === 'products' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Laporan Stok Barang
          </button>
          <button
            type="button"
            onClick={() => setDataset('movements')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              dataset === 'movements' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Laporan Pergerakan Stok
          </button>
        </div>

        {dataset === 'products' ? (
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={lowStock} onChange={(e) => setLowStock(e.target.checked)} />
            Hanya Stok Menipis
          </label>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
            >
              <option value="">Semua Tipe</option>
              <option value="in">IN</option>
              <option value="out">OUT</option>
              <option value="adjustment">ADJUSTMENT</option>
            </select>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
            <span className="text-slate-400">s/d</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300" />
          </div>
        )}
      </div>

      {/* Print Header */}
      <div className="hidden print:block mb-4 border-b border-slate-300 pb-3">
        <h2 className="text-xl font-extrabold text-slate-900">
          Management Inventory — {dataset === 'products' ? 'Laporan Stok Barang' : 'Laporan Pergerakan Stok'}
        </h2>
        <p className="text-xs text-slate-500">Dicetak pada: {new Date().toLocaleString('id-ID')}</p>
      </div>

      {loading || !report ? (
        <div className="text-sm text-slate-500">Memuat data laporan...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-500 uppercase">Total Produk</div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">{report.summary.total_products}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-500 uppercase">Total Unit</div>
              <div className="text-xl font-extrabold text-blue-700 mt-1">{report.summary.total_units}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-500 uppercase">Valuasi Stok</div>
              <div className="text-lg font-extrabold text-emerald-700 mt-1">{formatRupiah(report.summary.total_valuation)}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-500 uppercase">Stok Menipis</div>
              <div className="text-xl font-extrabold text-red-600 mt-1">{report.summary.low_stock_count}</div>
            </div>
          </div>

          {dataset === 'products' ? (
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left">SKU</th>
                    <th className="px-4 py-3 text-left">Nama Produk</th>
                    <th className="px-4 py-3 text-left">Kategori</th>
                    <th className="px-4 py-3 text-right">Stok</th>
                    <th className="px-4 py-3 text-right">Harga Modal</th>
                    <th className="px-4 py-3 text-right">Valuasi</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.products.map((p) => {
                    const isLow = p.stock <= p.min_stock;
                    return (
                      <tr key={p.id}>
                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{p.sku}</td>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{p.name}</td>
                        <td className="px-4 py-2.5 text-slate-600">{p.category?.name || '-'}</td>
                        <td className="px-4 py-2.5 text-right font-bold">{p.stock} {p.unit}</td>
                        <td className="px-4 py-2.5 text-right">{formatRupiah(p.cost_price)}</td>
                        <td className="px-4 py-2.5 text-right font-semibold">{formatRupiah(p.stock * p.cost_price)}</td>
                        <td className="px-4 py-2.5 text-center">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {isLow ? 'Menipis' : 'Aman'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left">Produk</th>
                    <th className="px-4 py-3 text-center">Tipe</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3 text-right">Sebelum → Sesudah</th>
                    <th className="px-4 py-3 text-left">Referensi</th>
                    <th className="px-4 py-3 text-left">Petugas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.movements.map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-slate-900">{m.product?.name}</div>
                        <div className="text-xs text-slate-400 font-mono">{m.product?.sku}</div>
                      </td>
                      <td className="px-4 py-2.5 text-center uppercase font-bold text-xs">{m.type}</td>
                      <td className="px-4 py-2.5 text-right font-bold">{m.quantity} {m.product?.unit}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs">{m.stock_before} → {m.stock_after}</td>
                      <td className="px-4 py-2.5 text-slate-600">{m.reference_no || '-'}</td>
                      <td className="px-4 py-2.5 text-slate-700">{m.user?.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function MasterDataSection({ categories, suppliers, isAdmin, onChanged, notify }) {
  const [catName, setCatName] = useState('');
  const [supForm, setSupForm] = useState({ code: '', name: '' });

  async function addCategory(e) {
    e.preventDefault();
    try {
      await apiRequest('/categories', { method: 'POST', body: { name: catName } });
      setCatName('');
      notify('Kategori ditambahkan.');
      onChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function addSupplier(e) {
    e.preventDefault();
    try {
      await apiRequest('/suppliers', { method: 'POST', body: supForm });
      setSupForm({ code: '', name: '' });
      notify('Supplier ditambahkan.');
      onChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Kategori Produk</h2>
        <form onSubmit={addCategory} className="flex gap-2">
          <input
            type="text"
            required
            placeholder="Nama kategori baru..."
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-bold cursor-pointer">
            Tambah
          </button>
        </form>
        <ul className="divide-y divide-slate-100 text-sm">
          {categories.map((c) => (
            <li key={c.id} className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800">{c.name}</span>
                <span className="ml-2 text-xs text-slate-400">({c.products_count} produk)</span>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/categories/${c.id}`, { method: 'DELETE' });
                    notify('Kategori dihapus.');
                    onChanged();
                  }}
                  className="text-xs text-red-600 font-bold cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Data Supplier</h2>
        <form onSubmit={addSupplier} className="grid grid-cols-3 gap-2">
          <input
            type="text"
            required
            placeholder="Kode (SUP-003)"
            value={supForm.code}
            onChange={(e) => setSupForm({ ...supForm, code: e.target.value })}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Nama Supplier"
            value={supForm.name}
            onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-bold cursor-pointer">
            Tambah
          </button>
        </form>
        <ul className="divide-y divide-slate-100 text-sm">
          {suppliers.map((s) => (
            <li key={s.id} className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs text-blue-700 font-bold mr-2">{s.code}</span>
                <span className="font-semibold text-slate-800">{s.name}</span>
                <span className="ml-2 text-xs text-slate-400">({s.products_count} produk)</span>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/suppliers/${s.id}`, { method: 'DELETE' });
                    notify('Supplier dihapus.');
                    onChanged();
                  }}
                  className="text-xs text-red-600 font-bold cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ProductFormModal({ modal, categories, suppliers, onClose, onSaved, notify }) {
  const isEdit = modal.mode === 'edit';
  const [form, setForm] = useState({
    sku: modal.item?.sku || '',
    name: modal.item?.name || '',
    category_id: modal.item?.category_id || '',
    supplier_id: modal.item?.supplier_id || '',
    unit: modal.item?.unit || 'pcs',
    stock: modal.item?.stock ?? 0,
    min_stock: modal.item?.min_stock ?? 5,
    cost_price: modal.item?.cost_price ?? 0,
    selling_price: modal.item?.selling_price ?? 0,
  });

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        category_id: form.category_id || null,
        supplier_id: form.supplier_id || null,
      };
      if (isEdit) {
        await apiRequest(`/products/${modal.item.id}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/products', { method: 'POST', body: payload });
      }
      onSaved();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
        <h3 className="text-lg font-extrabold text-slate-900 mb-4">{isEdit ? 'Ubah Produk' : 'Tambah Produk Baru'}</h3>
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">SKU</label>
              <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Satuan</label>
              <input required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Nama Produk</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Kategori</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full px-3 py-2 border rounded-lg border-slate-300 bg-white">
                <option value="">-- Pilih --</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Supplier</label>
              <select value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })} className="w-full px-3 py-2 border rounded-lg border-slate-300 bg-white">
                <option value="">-- Pilih --</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {!isEdit && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Stok Awal</label>
                <input type="number" min="0" required value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Stok Minimum</label>
              <input type="number" min="0" required value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Harga Modal</label>
              <input type="number" min="0" required value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Harga Jual</label>
              <input type="number" min="0" required value={form.selling_price} onChange={(e) => setForm({ ...form, selling_price: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer">Batal</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-700 text-white font-bold cursor-pointer">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StockMovementModal({ product, defaultType = 'in', isAdmin, onClose, onSaved, notify }) {
  const [type, setType] = useState(defaultType);
  const [quantity, setQuantity] = useState(1);
  const [referenceNo, setReferenceNo] = useState('');
  const [notes, setNotes] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await apiRequest('/stock-movements', {
        method: 'POST',
        body: {
          product_id: product.id,
          type,
          quantity: Number(quantity),
          reference_no: referenceNo || null,
          notes: notes || null,
        },
      });
      onSaved();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
        <h3 className="text-lg font-extrabold text-slate-900">Catat Pergerakan Stok</h3>
        <p className="text-xs text-slate-500 mb-4">{product.name} (Stok tersedia: <strong>{product.stock} {product.unit}</strong>)</p>
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Jenis Transaksi</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full px-3 py-2 border rounded-lg border-slate-300 bg-white">
              <option value="in">Barang Masuk (IN)</option>
              <option value="out">Barang Keluar (OUT)</option>
              {isAdmin && <option value="adjustment">Stok Opname (SET TOTAL)</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              {type === 'adjustment' ? 'Jumlah Stok Akhir' : 'Jumlah'}
            </label>
            <input
              type="number"
              min="1"
              max={type === 'out' ? product.stock : undefined}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg border-slate-300"
            />
            {type === 'out' && (
              <p className="text-[11px] text-slate-500 mt-1">Maksimal keluar: {product.stock} {product.unit}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">No. Referensi (Opsional)</label>
            <input placeholder="PO-2026-001 / SJ-012" value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Catatan</label>
            <input placeholder="Keterangan transaksi..." value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer">Batal</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">Simpan Transaksi</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UserFormModal({ modal, onClose, onSaved, notify }) {
  const isEdit = modal.mode === 'edit';
  const [form, setForm] = useState({
    name: modal.item?.name || '',
    email: modal.item?.email || '',
    password: '',
    role: modal.item?.role || 'staff',
  });

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
      };
      if (form.password) {
        payload.password = form.password;
      }
      if (isEdit) {
        await apiRequest(`/users/${modal.item.id}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/users', { method: 'POST', body: payload });
      }
      onSaved();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
        <h3 className="text-lg font-extrabold text-slate-900 mb-4">{isEdit ? 'Ubah User' : 'Tambah User Baru'}</h3>
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Nama Lengkap</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border rounded-lg border-slate-300" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Password {isEdit && <span className="text-slate-400 font-normal">(kosongkan jika tidak diubah)</span>}
            </label>
            <input
              type="password"
              required={!isEdit}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 border rounded-lg border-slate-300 bg-white">
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer">Batal</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-700 text-white font-bold cursor-pointer">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  );
}
