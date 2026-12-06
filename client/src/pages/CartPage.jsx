import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Tag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import axiosClient from '../api/axiosClient';

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart, showToast } = useStore();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [activeCoupons, setActiveCoupons] = useState([]);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    axiosClient
      .get('/coupons/active')
      .then((res) => setActiveCoupons(res.data.coupons || []))
      .catch(() => {});
  }, []);

  const applyPromo = async (codeToApply) => {
    const code = (codeToApply || promoInput).trim();
    if (!code) return;
    setValidating(true);
    try {
      const { data } = await axiosClient.post('/coupons/validate', {
        code,
        subtotal: cart.subtotal,
      });
      setAppliedCoupon(data.coupon);
      setPromoInput(data.coupon.code);
      showToast(`Promo ${data.coupon.code} applied! Saved ${formatINR(data.coupon.discountAmount)}.`);
    } catch (err) {
      setAppliedCoupon(null);
      showToast(err.message, 'error');
    } finally {
      setValidating(false);
    }
  };

  const discount = appliedCoupon ? Math.min(appliedCoupon.discountAmount, cart.subtotal) : 0;
  const discountedSubtotal = Math.max(0, cart.subtotal - discount);
  const shippingFee = discountedSubtotal === 0 ? 0 : discountedSubtotal >= 999 ? 0 : 79;
  const taxAmount = Math.round(discountedSubtotal * 0.05);
  const total = discountedSubtotal + shippingFee + taxAmount;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-stone-900">Shopping Cart</h1>
        <p className="text-sm text-stone-500 mt-1">{cart.itemCount} item(s) in your bag</p>
      </div>

      {cart.items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto" />
          <p className="font-display font-bold text-lg text-stone-800">Your cart is empty</p>
          <p className="text-sm text-stone-500">Add products from the catalog to start an order.</p>
          <Link
            to="/shop"
            className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {cart.items.map(({ product, quantity, lineTotal }) => (
              <div
                key={product._id}
                className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <Link to={`/products/${product.slug || product._id}`}>
                    <img
                      src={product.images?.[0] || '/products/default.svg'}
                      alt={product.name}
                      className="w-20 h-20 rounded-xl bg-stone-50 object-contain p-2 shrink-0"
                    />
                  </Link>
                  <div>
                    <span className="text-xs font-medium text-indigo-600">
                      {product.category?.name || product.brand}
                    </span>
                    <Link
                      to={`/products/${product.slug || product._id}`}
                      className="block font-semibold text-stone-900 hover:text-indigo-600"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm text-stone-500 mt-0.5">
                      {formatINR(product.price)} each • {product.stock} in stock
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="flex items-center border border-stone-200 rounded-xl bg-stone-50">
                    <button
                      onClick={() => updateCartQty(product._id, quantity - 1)}
                      className="px-3 py-1.5 font-bold text-stone-700 hover:bg-stone-100 rounded-l-xl cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3.5 text-sm font-bold">{quantity}</span>
                    <button
                      onClick={() => updateCartQty(product._id, quantity + 1)}
                      disabled={quantity >= product.stock}
                      className="px-3 py-1.5 font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-40 rounded-r-xl cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right min-w-[80px]">
                    <p className="font-bold text-stone-900">{formatINR(lineTotal)}</p>
                  </div>

                  <button
                    onClick={() => removeFromCart(product._id)}
                    className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 space-y-4">
            {/* Promo Code Card */}
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <Tag className="w-4 h-4 text-indigo-600" /> Apply Promo Code
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. WELCOME15)"
                  className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm uppercase focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  disabled={validating}
                  onClick={() => applyPromo()}
                  className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-indigo-600 text-white text-xs font-semibold transition cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-700 px-3 py-2 rounded-xl font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {appliedCoupon.code} applied
                  </span>
                  <button
                    onClick={() => {
                      setAppliedCoupon(null);
                      setPromoInput('');
                    }}
                    className="underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
              {activeCoupons.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCoupons.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => applyPromo(c.code)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 cursor-pointer"
                      title={c.description}
                    >
                      Try {c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-4">
              <h2 className="font-display font-bold text-lg text-stone-900">Order Summary</h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-stone-900">{formatINR(cart.subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo Discount</span>
                    <span className="font-semibold">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-stone-900">
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Estimated GST (5%)</span>
                  <span className="font-semibold text-stone-900">{formatINR(taxAmount)}</span>
                </div>
                <div className="border-t border-stone-100 pt-3 flex justify-between text-base font-bold text-stone-900">
                  <span>Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>

              <button
                onClick={() =>
                  navigate('/checkout', { state: { couponCode: appliedCoupon?.code || '' } })
                }
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
