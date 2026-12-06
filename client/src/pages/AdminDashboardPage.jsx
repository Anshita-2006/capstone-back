import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Package,
  Tags,
  ShoppingBag,
  TicketPercent,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { formatINR, formatDate } from '../utils/format';
import { useStore } from '../context/StoreContext';

const ORDER_STATUSES = [
  'Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const PRESET_IMAGES = [
  '/products/headphones.svg',
  '/products/keyboard.svg',
  '/products/smartwatch.svg',
  '/products/lamp.svg',
  '/products/backpack.svg',
  '/products/charger.svg',
  '/products/earbuds.svg',
  '/products/stand.svg',
  '/products/mug.svg',
  '/products/hub.svg',
  '/products/mouse.svg',
  '/products/organizer.svg',
  '/products/default.svg',
];

export default function AdminDashboardPage() {
  const { showToast } = useStore();
  const [tab, setTab] = useState('overview');

  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [productSearch, setProductSearch] = useState('');

  // Product Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    sku: '',
    description: '',
    highlights: '',
    price: '',
    compareAtPrice: '',
    category: '',
    brand: '',
    stock: '10',
    lowStockThreshold: '5',
    image: '/products/default.svg',
    featured: false,
    isActive: true,
  });

  // Category Form
  const [catForm, setCatForm] = useState({ name: '', description: '', accentColor: '#4f46e5' });

  // Coupon Form
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '10',
    minOrderAmount: '500',
    maxDiscountAmount: '500',
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    usageLimit: '100',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [anaRes, prodRes, catRes, ordRes, coupRes] = await Promise.all([
        axiosClient.get('/orders/analytics/summary'),
        axiosClient.get('/products?includeInactive=true&limit=50'),
        axiosClient.get('/categories?includeInactive=true'),
        axiosClient.get('/orders'),
        axiosClient.get('/coupons'),
      ]);
      setAnalytics(anaRes.data.analytics);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
      setOrders(ordRes.data.orders || []);
      setCoupons(coupRes.data.coupons || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Product Handlers
  const openCreateProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      sku: '',
      description: '',
      highlights: '',
      price: '',
      compareAtPrice: '',
      category: categories[0]?._id || '',
      brand: '',
      stock: '15',
      lowStockThreshold: '5',
      image: '/products/default.svg',
      featured: false,
      isActive: true,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      sku: p.sku,
      description: p.description,
      highlights: (p.highlights || []).join('\n'),
      price: String(p.price),
      compareAtPrice: String(p.compareAtPrice || ''),
      category: p.category?._id || p.category || '',
      brand: p.brand,
      stock: String(p.stock),
      lowStockThreshold: String(p.lowStockThreshold ?? 5),
      image: p.images?.[0] || '/products/default.svg',
      featured: Boolean(p.featured),
      isActive: p.isActive !== false,
    });
    setProductModalOpen(true);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      sku: productForm.sku,
      description: productForm.description,
      highlights: productForm.highlights
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      price: Number(productForm.price),
      compareAtPrice: Number(productForm.compareAtPrice) || 0,
      category: productForm.category,
      brand: productForm.brand,
      stock: Number(productForm.stock),
      lowStockThreshold: Number(productForm.lowStockThreshold) || 5,
      images: [productForm.image || '/products/default.svg'],
      featured: productForm.featured,
      isActive: productForm.isActive,
    };

    try {
      if (editingProduct) {
        await axiosClient.put(`/products/${editingProduct._id}`, payload);
        showToast('Product updated!');
      } else {
        await axiosClient.post('/products', payload);
        showToast('Product created!');
      }
      setProductModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await axiosClient.delete(`/products/${id}`);
      showToast('Product deleted.', 'info');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const quickRestock = async (prod) => {
    try {
      await axiosClient.put(`/products/${prod._id}`, { stock: prod.stock + 10 });
      showToast(`Restocked ${prod.name} (+10 units)`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Category Handlers
  const createCategory = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/categories', catForm);
      setCatForm({ name: '', description: '', accentColor: '#4f46e5' });
      showToast('Category created!');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await axiosClient.delete(`/categories/${id}`);
      showToast('Category deleted.', 'info');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Order Handlers
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axiosClient.patch(`/orders/${orderId}/status`, {
        status: newStatus,
        note: `Updated to ${newStatus} from Admin Console.`,
      });
      showToast(`Order marked as ${newStatus}`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Coupon Handlers
  const createCoupon = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/coupons', {
        ...couponForm,
        discountValue: Number(couponForm.discountValue),
        minOrderAmount: Number(couponForm.minOrderAmount) || 0,
        maxDiscountAmount: Number(couponForm.maxDiscountAmount) || 0,
        usageLimit: Number(couponForm.usageLimit) || 100,
      });
      setCouponForm({ ...couponForm, code: '', description: '' });
      showToast('Promo coupon created!');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleCouponActive = async (coupon) => {
    try {
      await axiosClient.put(`/coupons/${coupon._id}`, { isActive: !coupon.isActive });
      showToast(`Coupon ${coupon.code} ${!coupon.isActive ? 'activated' : 'paused'}`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteCoupon = async (id) => {
    try {
      await axiosClient.delete(`/coupons/${id}`);
      showToast('Coupon deleted.', 'info');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredOrders = orders.filter((o) =>
    orderStatusFilter === 'all' ? true : o.status === orderStatusFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-stone-900">Admin Console</h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage catalog inventory, categories, customer orders, promo codes, and revenue analytics
          </p>
        </div>
        <button
          onClick={loadAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'products', label: `Products (${products.length})`, icon: ShoppingBag },
          { id: 'categories', label: `Categories (${categories.length})`, icon: Tags },
          { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
          { id: 'coupons', label: `Coupons (${coupons.length})`, icon: TicketPercent },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5">
              <p className="text-xs font-semibold text-stone-500 uppercase">Net Revenue</p>
              <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
                {formatINR(analytics.totalRevenue)}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5">
              <p className="text-xs font-semibold text-stone-500 uppercase">Active Orders</p>
              <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
                {analytics.totalOrders}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5">
              <p className="text-xs font-semibold text-stone-500 uppercase">Avg. Order Value</p>
              <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
                {formatINR(analytics.avgOrderValue)}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5">
              <p className="text-xs font-semibold text-stone-500 uppercase">Customers / Products</p>
              <p className="text-2xl font-display font-extrabold text-stone-900 mt-1">
                {analytics.totalCustomers} / {analytics.totalProducts}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Low Stock Alerts */}
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-stone-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Low Stock Alerts
                </h2>
                <span className="text-xs text-stone-500">Threshold ≤ configured min</span>
              </div>
              {analytics.lowStockProducts?.length === 0 ? (
                <p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-xl">
                  All products are well stocked!
                </p>
              ) : (
                <div className="divide-y divide-stone-100">
                  {analytics.lowStockProducts.map((p) => (
                    <div key={p._id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{p.name}</p>
                        <p className="text-xs text-stone-500">
                          SKU: {p.sku} • Only <span className="font-bold text-rose-600">{p.stock}</span> left
                        </p>
                      </div>
                      <button
                        onClick={() => quickRestock(p)}
                        className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold cursor-pointer"
                      >
                        +10 Stock
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Top Selling Products */}
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4">
              <h2 className="font-display font-bold text-base text-stone-900">Top Selling Products</h2>
              <div className="divide-y divide-stone-100">
                {analytics.topProducts?.map((p) => (
                  <div key={p._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0] || '/products/default.svg'} alt={p.name} className="w-10 h-10 rounded-lg bg-stone-50 p-1 object-contain" />
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{p.name}</p>
                        <p className="text-xs text-stone-500">{p.category?.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-stone-900">{p.soldCount} sold</p>
                      <p className="text-xs text-stone-500">{formatINR(p.price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Filter products by name or SKU..."
              className="w-full sm:w-72 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm"
            />
            <button
              onClick={openCreateProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200/80 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-left text-xs text-stone-500 uppercase">
                  <th className="p-4">Product</th>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-stone-50/70">
                    <td className="p-4 flex items-center gap-3">
                      <img src={p.images?.[0] || '/products/default.svg'} alt={p.name} className="w-10 h-10 rounded-lg bg-stone-100 p-1 object-contain" />
                      <div>
                        <p className="font-semibold text-stone-900">{p.name}</p>
                        <p className="text-xs text-stone-500">{p.brand}</p>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs text-stone-600">{p.sku}</td>
                    <td className="p-4 text-stone-600">{p.category?.name}</td>
                    <td className="p-4 font-semibold">{formatINR(p.price)}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          p.stock <= (p.lowStockThreshold || 5)
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditProduct(p)}
                        className="p-2 rounded-lg text-stone-600 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(p._id)}
                        className="p-2 rounded-lg text-stone-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={createCategory}
            className="lg:col-span-4 bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4 h-fit"
          >
            <h2 className="font-display font-bold text-lg text-stone-900">Add Category</h2>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Name</label>
              <input
                required
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="e.g. Smart Home"
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Description</label>
              <textarea
                rows="2"
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Badge Color</label>
              <input
                type="color"
                value={catForm.accentColor}
                onChange={(e) => setCatForm({ ...catForm, accentColor: e.target.value })}
                className="h-10 w-20 rounded border border-stone-200"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              Create Category
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100">
            {categories.map((cat) => (
              <div key={cat._id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl text-white font-bold flex items-center justify-center text-sm"
                    style={{ backgroundColor: cat.accentColor || '#4f46e5' }}
                  >
                    {cat.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-stone-900">{cat.name}</p>
                    <p className="text-xs text-stone-500">
                      {cat.productCount || 0} product(s) • {cat.description}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => deleteCategory(cat._id)}
                  className="p-2 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Delete category"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="rounded-xl bg-white border border-stone-200 px-3.5 py-2 text-sm font-medium"
            >
              <option value="all">All Order Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200/80 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-left text-xs text-stone-500 uppercase">
                  <th className="p-4">Order #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredOrders.map((o) => (
                  <tr key={o._id} className="hover:bg-stone-50/70">
                    <td className="p-4 font-mono text-xs font-bold text-stone-800">{o.orderNumber}</td>
                    <td className="p-4">
                      <p className="font-semibold text-stone-900">{o.user?.name || o.shippingAddress?.fullName}</p>
                      <p className="text-xs text-stone-500">{o.paymentMethod} • {o.paymentStatus}</p>
                    </td>
                    <td className="p-4 text-xs text-stone-600">{formatDate(o.createdAt)}</td>
                    <td className="p-4 font-bold">{formatINR(o.totalAmount)}</td>
                    <td className="p-4">
                      <select
                        value={o.status}
                        disabled={o.status === 'Cancelled'}
                        onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                        className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold bg-white disabled:bg-stone-100"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        to={`/orders/${o._id}`}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        View Invoice →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: COUPONS */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={createCoupon}
            className="lg:col-span-4 bg-white rounded-2xl border border-stone-200/80 p-6 space-y-3 h-fit"
          >
            <h2 className="font-display font-bold text-lg text-stone-900">Create Promo Code</h2>
            <input
              required
              placeholder="Code (e.g. SAVE20)"
              value={couponForm.code}
              onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm uppercase"
            />
            <input
              placeholder="Short description"
              value={couponForm.description}
              onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={couponForm.discountType}
                onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
              <input
                required
                type="number"
                min="1"
                placeholder="Value"
                value={couponForm.discountValue}
                onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min Order (₹)"
                value={couponForm.minOrderAmount}
                onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
              <input
                type="date"
                required
                value={couponForm.expiresAt}
                onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              Create Coupon
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100">
            {coupons.map((c) => (
              <div key={c._id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded">
                      {c.code}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        c.isActive ? 'text-emerald-700' : 'text-stone-400'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    {c.discountType === 'percentage' ? `${c.discountValue}% off` : `₹${c.discountValue} off`} •
                    Min {formatINR(c.minOrderAmount)} • Used {c.usedCount}/{c.usageLimit} • Expires{' '}
                    {formatDate(c.expiresAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleCouponActive(c)}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
                  >
                    {c.isActive ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    onClick={() => deleteCoupon(c._id)}
                    className="p-2 text-stone-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRODUCT CREATE/EDIT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-stone-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setProductModalOpen(false)} className="p-1.5 text-stone-400 hover:text-stone-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveProduct} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Product Name"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="SKU (e.g. AUD-204)"
                  value={productForm.sku}
                  onChange={(e) => setProductForm({ ...productForm, sku: e.target.value.toUpperCase() })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm uppercase"
                />
                <select
                  required
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Brand"
                  value={productForm.brand}
                  onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Price (₹)"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Compare At Price (Optional)"
                  value={productForm.compareAtPrice}
                  onChange={(e) => setProductForm({ ...productForm, compareAtPrice: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Stock Quantity"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
                <select
                  value={productForm.image}
                  onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
                >
                  {PRESET_IMAGES.map((img) => (
                    <option key={img} value={img}>
                      Preset: {img.replace('/products/', '')}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                required
                rows="3"
                placeholder="Product description (min 10 chars)"
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />

              <textarea
                rows="2"
                placeholder="Key highlights (one per line)"
                value={productForm.highlights}
                onChange={(e) => setProductForm({ ...productForm, highlights: e.target.value })}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
              />

              <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                <input
                  type="checkbox"
                  checked={productForm.featured}
                  onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                />
                Mark as Featured on Home Page
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
