import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();

  const moveToCart = async (productId) => {
    const ok = await addToCart(productId, 1);
    if (ok) {
      await toggleWishlist(productId);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-stone-900">Saved Wishlist</h1>
        <p className="text-sm text-stone-500 mt-1">{wishlist.length} item(s) saved for later</p>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-4">
          <Heart className="w-10 h-10 text-stone-300 mx-auto" />
          <p className="font-display font-bold text-lg text-stone-800">Your wishlist is empty</p>
          <p className="text-sm text-stone-500">Save favorite gadgets and gear while browsing.</p>
          <Link
            to="/shop"
            className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 flex flex-col justify-between gap-4"
            >
              <Link to={`/products/${item.slug || item._id}`} className="flex items-center gap-4">
                <img
                  src={item.images?.[0] || '/products/default.svg'}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl bg-stone-50 object-contain p-2 shrink-0"
                />
                <div>
                  <span className="text-xs font-medium text-indigo-600">{item.category?.name}</span>
                  <h3 className="font-semibold text-sm text-stone-900 line-clamp-2">{item.name}</h3>
                  <p className="font-bold text-stone-900 mt-1">{formatINR(item.price)}</p>
                </div>
              </Link>

              <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
                <button
                  onClick={() => moveToCart(item._id)}
                  disabled={item.stock <= 0}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-stone-900 hover:bg-indigo-600 disabled:bg-stone-300 text-white text-xs font-semibold transition cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  {item.stock > 0 ? 'Move to Cart' : 'Out of Stock'}
                </button>
                <button
                  onClick={() => toggleWishlist(item._id)}
                  className="p-2 rounded-xl border border-stone-200 text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
