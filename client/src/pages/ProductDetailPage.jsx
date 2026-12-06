import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingCart,
  CheckCircle2,
  ArrowLeft,
  BadgeCheck,
  Trash2,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { formatINR, formatDate, getDiscountPercent } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlistIds, showToast } = useStore();
  const { user, isAuthenticated, isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    try {
      const { data } = await axiosClient.get(`/products/${idOrSlug}`);
      setProduct(data.product);
      setReviews(data.reviews || []);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [idOrSlug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await addToCart(product._id, qty);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || comment.trim().length < 5) {
      showToast('Please enter a headline and at least 5 characters in your review.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      await axiosClient.post(`/products/${product._id}/reviews`, {
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      showToast('Review saved!');
      setTitle('');
      setComment('');
      await loadProduct();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await axiosClient.delete(`/reviews/${reviewId}`);
      showToast('Review deleted.', 'info');
      await loadProduct();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="h-96 rounded-3xl bg-stone-200/60 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-display font-bold">Product Not Found</h1>
        <Link to="/shop" className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistIds.has(product._id);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-10">
        {/* Image Showcase */}
        <div className="lg:col-span-5 bg-stone-50 rounded-2xl p-8 flex items-center justify-center relative">
          <img
            src={product.images?.[0] || '/products/default.svg'}
            alt={product.name}
            className="w-full max-h-80 object-contain"
          />
          {discount > 0 && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold">
              Save {discount}%
            </span>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
              {product.category?.name}
            </span>
            <span className="text-stone-400">•</span>
            <span className="font-semibold text-stone-600">{product.brand}</span>
            <span className="text-stone-400">•</span>
            <span className="text-stone-400">SKU: {product.sku}</span>
          </div>

          <h1 className="text-3xl font-display font-extrabold text-stone-900">{product.name}</h1>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
            </div>
            <span className="text-sm text-stone-500">{product.numReviews || 0} verified rating(s)</span>
            <span className="text-stone-300">|</span>
            <span
              className={`text-xs font-semibold ${
                product.stock > 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-stone-900">{formatINR(product.price)}</span>
            {product.compareAtPrice > product.price && (
              <span className="text-lg text-stone-400 line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="text-stone-600 text-sm leading-relaxed">{product.description}</p>

          {product.highlights?.length > 0 && (
            <ul className="space-y-2 pt-2">
              {product.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-stone-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-stone-200 rounded-xl bg-stone-50">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-stone-700 font-bold hover:bg-stone-100 rounded-l-xl cursor-pointer"
              >
                -
              </button>
              <span className="px-4 py-2 text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="px-3.5 py-2.5 text-stone-700 font-bold hover:bg-stone-100 rounded-r-xl cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-stone-900 hover:bg-indigo-600 disabled:bg-stone-300 text-white font-semibold text-sm transition cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>

            <button
              type="button"
              onClick={() => (isAuthenticated ? toggleWishlist(product._id) : navigate('/login'))}
              className={`px-4 py-3 rounded-xl border font-semibold text-sm inline-flex items-center gap-2 transition cursor-pointer ${
                isWishlisted
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
              {isWishlisted ? 'Saved' : 'Wishlist'}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4 h-fit">
          <h2 className="font-display font-bold text-lg text-stone-900">Write a Review</h2>
          {isAuthenticated ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">Your Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summarize your experience"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Review</label>
                <textarea
                  rows="3"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you like or dislike?"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="text-sm text-stone-600 space-y-3">
              <p>Sign in to share your product rating and review.</p>
              <Link
                to="/login"
                className="inline-block px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold"
              >
                Login to Review
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display font-bold text-lg text-stone-900">
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-8 text-center text-sm text-stone-500">
              No reviews yet. Be the first to review this product!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev._id}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-stone-900">
                        {rev.user?.name || 'Customer'}
                      </span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <BadgeCheck className="w-3 h-3" /> Verified Buyer
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }, (_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-200'
                          }`}
                        />
                      ))}
                      <span className="text-xs text-stone-400 ml-2">{formatDate(rev.createdAt)}</span>
                    </div>
                  </div>

                  {(user?._id === rev.user?._id || isAdmin) && (
                    <button
                      onClick={() => handleDeleteReview(rev._id)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 transition cursor-pointer"
                      title="Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <h4 className="font-semibold text-sm text-stone-900">{rev.title}</h4>
                <p className="text-sm text-stone-600 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
