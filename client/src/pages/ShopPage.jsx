import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const brand = searchParams.get('brand') || 'all';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    axiosClient
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'all') params.set('category', category);
    if (brand && brand !== 'all') params.set('brand', brand);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (minRating) params.set('minRating', minRating);
    if (inStock) params.set('inStock', 'true');
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '9');

    axiosClient
      .get(`/products?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.data.products || []);
        setPagination(res.data.pagination || { page: 1, total: 0, totalPages: 1 });
        setBrands(res.data.facets?.brands || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, brand, minPrice, maxPrice, minRating, inStock, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const submitSearch = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const FilterPanel = (
    <div className="space-y-6 bg-white rounded-2xl border border-stone-200/80 p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-stone-900 text-sm uppercase tracking-wider">
          Filters
        </h2>
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
        >
          Reset all
        </button>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-stone-600 uppercase">Category</label>
        <select
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
          className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.slug}>
              {cat.name} ({cat.productCount || 0})
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-stone-600 uppercase">Brand</label>
        <select
          value={brand}
          onChange={(e) => updateParam('brand', e.target.value)}
          className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-stone-600 uppercase">Price Range (₹)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-stone-600 uppercase">Minimum Rating</label>
        <select
          value={minRating}
          onChange={(e) => updateParam('minRating', e.target.value)}
          className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-indigo-500"
        >
          <option value="">Any Rating</option>
          <option value="4">4★ & above</option>
          <option value="3">3★ & above</option>
        </select>
      </div>

      {/* In Stock Only */}
      <label className="flex items-center gap-2.5 text-sm font-medium text-stone-700 cursor-pointer">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
          className="rounded border-stone-300 text-indigo-600 focus:ring-indigo-500"
        />
        In-stock items only
      </label>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-stone-900">Explore Products</h1>
          <p className="text-sm text-stone-500 mt-1">
            Showing {products.length} of {pagination.total} items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={submitSearch} className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search keyword or SKU..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:border-indigo-500"
            />
          </form>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="rounded-xl bg-white border border-stone-200 px-3 py-2 text-sm font-medium focus:outline-none focus:border-indigo-500"
          >
            <option value="newest">Sort: Newest</option>
            <option value="bestseller">Sort: Best Sellers</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      {/* Active filter pills */}
      {(search || category !== 'all' || brand !== 'all' || minPrice || maxPrice || minRating || inStock) && (
        <div className="flex flex-wrap items-center gap-2">
          {search && (
            <button
              onClick={() => updateParam('search', '')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold"
            >
              Search: "{search}" <X className="w-3.5 h-3.5" />
            </button>
          )}
          {category !== 'all' && (
            <button
              onClick={() => updateParam('category', '')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold"
            >
              Category: {category} <X className="w-3.5 h-3.5" />
            </button>
          )}
          {brand !== 'all' && (
            <button
              onClick={() => updateParam('brand', '')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold"
            >
              Brand: {brand} <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block lg:col-span-3`}>
          {FilterPanel}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-stone-200/60 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-3">
              <p className="text-lg font-display font-bold text-stone-800">No matching products found</p>
              <p className="text-sm text-stone-500">
                Try adjusting your search keywords, category, or price range.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      onClick={() => updateParam('page', num)}
                      className={`w-10 h-10 rounded-xl text-sm font-semibold transition cursor-pointer ${
                        num === pagination.page
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
