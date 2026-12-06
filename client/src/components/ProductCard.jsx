import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Sparkles } from 'lucide-react';
import { formatINR, getDiscountPercent } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlistIds, busyProductId } = useStore();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const isWishlisted = wishlistIds.has(product._id);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold || 5);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await addToCart(product._id, 1);
  };

  const handleWish = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product._id);
  };

  return (
    <div className="group bg-white rounded-2xl border border-stone-200/80 overflow-hidden hover:shadow-lg hover:border-indigo-200 transition-all duration-300 flex flex-col">
      <Link to={`/products/${product.slug || product._id}`} className="relative block bg-stone-50 p-4">
        <img
          src={product.images?.[0] || '/products/default.svg'}
          alt={product.name}
          className="w-full h-48 object-contain group-hover:scale-[1.03] transition-transform duration-300"
          loading="lazy"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-600 text-white shadow-sm">
              {discount}% OFF
            </span>
          )}
          {product.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
              <Sparkles className="w-3 h-3" /> Featured
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWish}
          aria-label="Toggle wishlist"
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border transition shadow-sm ${
            isWishlisted
              ? 'bg-rose-50 border-rose-200 text-rose-600'
              : 'bg-white/90 border-stone-200 text-stone-500 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
          <span className="font-medium text-indigo-600">
            {product.category?.name || 'Collection'}
          </span>
          <span className="font-medium">{product.brand}</span>
        </div>

        <Link
          to={`/products/${product.slug || product._id}`}
          className="font-semibold text-stone-900 line-clamp-2 hover:text-indigo-600 transition mb-2"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center gap-0.5 text-amber-500">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span className="text-xs font-bold text-stone-800">
              {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
            </span>
          </div>
          <span className="text-xs text-stone-400">
            ({product.numReviews || 0} {product.numReviews === 1 ? 'review' : 'reviews'})
          </span>
          {isLowStock && (
            <span className="ml-auto text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
              Only {product.stock} left
            </span>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-lg font-bold text-stone-900">{formatINR(product.price)}</div>
            {product.compareAtPrice > product.price && (
              <div className="text-xs text-stone-400 line-through">
                {formatINR(product.compareAtPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock || busyProductId === product._id}
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-indigo-600 disabled:bg-stone-300 text-white text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            {busyProductId === product._id ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
