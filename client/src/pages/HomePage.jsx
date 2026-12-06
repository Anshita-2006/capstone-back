import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Tag,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useStore();

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [catRes, prodRes, couponRes] = await Promise.all([
          axiosClient.get('/categories'),
          axiosClient.get('/products?featured=true&limit=4'),
          axiosClient.get('/coupons/active'),
        ]);
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setFeaturedProducts(prodRes.data.products || []);
        setCoupons(couponRes.data.coupons || []);
      } catch {
        // Silent fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    showToast(`Promo code ${code} copied!`);
  };

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-stone-950 via-indigo-950 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Curated Tech & Everyday Essentials
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight leading-[1.08]">
              Smart gear designed for how you{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-amber-200">
                work & move.
              </span>
            </h1>

            <p className="text-stone-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Explore studio-grade audio, ergonomic workspace tools, and travel-ready essentials—backed
              by live order tracking, verified reviews, and instant promo savings.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-900/40 transition"
              >
                Explore Catalog <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition"
              >
                Track Your Order
              </Link>
            </div>

            {coupons.length > 0 && (
              <div className="pt-3 flex flex-wrap items-center gap-2.5">
                <span className="text-xs text-stone-400 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-amber-300" /> Active Offers:
                </span>
                {coupons.slice(0, 2).map((c) => (
                  <button
                    key={c._id}
                    onClick={() => copyCode(c.code)}
                    className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-amber-200 transition cursor-pointer"
                    title={c.description}
                  >
                    {c.code} •{' '}
                    {c.discountType === 'percentage'
                      ? `${c.discountValue}% OFF`
                      : `₹${c.discountValue} OFF`}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-2">
              <img src="/products/headphones.svg" alt="Headphones" className="w-full h-28 object-contain" />
              <p className="text-xs font-semibold text-indigo-200">Audio</p>
              <p className="text-sm font-bold">AeroPulse ANC</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-2 translate-y-4">
              <img src="/products/keyboard.svg" alt="Keyboard" className="w-full h-28 object-contain" />
              <p className="text-xs font-semibold text-sky-200">Workspace</p>
              <p className="text-sm font-bold">KeyCraft 75%</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-2">
              <img src="/products/smartwatch.svg" alt="Smartwatch" className="w-full h-28 object-contain" />
              <p className="text-xs font-semibold text-teal-200">Wearables</p>
              <p className="text-sm font-bold">ChronoFit Pro</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-2 translate-y-4">
              <img src="/products/backpack.svg" alt="Backpack" className="w-full h-28 object-contain" />
              <p className="text-xs font-semibold text-purple-200">Carry</p>
              <p className="text-sm font-bold">NomadShield 22L</p>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-stone-900 text-sm">Free Express Shipping</h3>
              <p className="text-xs text-stone-500 mt-1">
                Complimentary tracked delivery on all orders above ₹999 across India.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-stone-900 text-sm">Live Status & Invoices</h3>
              <p className="text-xs text-stone-500 mt-1">
                Follow every milestone from confirmation to dispatch with printable receipts.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-stone-900 text-sm">Instant Order Cancellation</h3>
              <p className="text-xs text-stone-500 mt-1">
                Cancel any pending or confirmed order anytime with automatic stock & refund sync.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-stone-900">Shop by Category</h2>
            <p className="text-sm text-stone-500 mt-1">Browse curated collections across every setup</p>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-2xl border border-stone-200/80 p-4 hover:border-indigo-300 hover:shadow-md transition flex flex-col justify-between"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm mb-3"
                style={{ backgroundColor: cat.accentColor || '#4f46e5' }}
              >
                {cat.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-semibold text-sm text-stone-900 group-hover:text-indigo-600 transition">
                  {cat.name}
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">{cat.productCount || 0} products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-stone-900">Featured Picks</h2>
            <p className="text-sm text-stone-500 mt-1">Top-rated essentials loved by customers</p>
          </div>
          <Link to="/shop?sort=bestseller" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            Best sellers →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-2xl bg-stone-200/60 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
