import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CreditCard, Smartphone, Banknote, ShieldCheck, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/format';
import axiosClient from '../api/axiosClient';

export default function CheckoutPage() {
  const { cart, fetchCartAndWishlist, showToast } = useStore();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [address, setAddress] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    phone: defaultAddr?.phone || user?.phone || '',
    street: defaultAddr?.street || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    postalCode: defaultAddr?.postalCode || '',
    country: defaultAddr?.country || 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponCode, setCouponCode] = useState(location.state?.couponCode || '');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (couponCode && cart.subtotal > 0) {
      axiosClient
        .post('/coupons/validate', { code: couponCode, subtotal: cart.subtotal })
        .then((res) => setAppliedCoupon(res.data.coupon))
        .catch(() => setAppliedCoupon(null));
    }
  }, [couponCode, cart.subtotal]);

  const selectSavedAddress = (addr) => {
    setAddress({
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!cart.items.length) {
      showToast('Your cart is empty.', 'error');
      return;
    }

    setPlacing(true);
    try {
      const { data } = await axiosClient.post('/orders', {
        shippingAddress: address,
        paymentMethod,
        couponCode: appliedCoupon?.code || '',
        useCart: true,
      });
      await fetchCartAndWishlist();
      showToast(`Order ${data.order.orderNumber} placed successfully!`);
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  if (!cart.items.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-display font-bold">Nothing to Checkout</h1>
        <p className="text-sm text-stone-500">Add items to your cart first.</p>
        <Link to="/shop" className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">
          Browse Shop
        </Link>
      </div>
    );
  }

  const discount = appliedCoupon ? Math.min(appliedCoupon.discountAmount, cart.subtotal) : 0;
  const discountedSubtotal = Math.max(0, cart.subtotal - discount);
  const shippingFee = discountedSubtotal >= 999 ? 0 : 79;
  const taxAmount = Math.round(discountedSubtotal * 0.05);
  const total = discountedSubtotal + shippingFee + taxAmount;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-3xl font-display font-bold text-stone-900">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Saved addresses */}
          {user?.addresses?.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <MapPin className="w-4 h-4 text-indigo-600" /> Saved Addresses
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {user.addresses.map((addr) => (
                  <button
                    type="button"
                    key={addr._id}
                    onClick={() => selectSavedAddress(addr)}
                    className="text-left p-3.5 rounded-xl border border-stone-200 hover:border-indigo-500 hover:bg-indigo-50/40 transition cursor-pointer"
                  >
                    <p className="text-xs font-bold text-indigo-600 uppercase">{addr.label}</p>
                    <p className="text-sm font-semibold text-stone-900 mt-0.5">{addr.fullName}</p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-stone-900">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Phone Number</label>
                <input
                  required
                  type="tel"
                  minLength={7}
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">Street Address</label>
                <input
                  required
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  placeholder="House/Flat No, Building, Street"
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">City</label>
                <input
                  required
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">State</label>
                <input
                  required
                  type="text"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Postal Code</label>
                <input
                  required
                  type="text"
                  minLength={4}
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Country</label>
                <input
                  required
                  type="text"
                  value={address.country}
                  onChange={(e) => setAddress({ ...address, country: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-stone-900">Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'UPI', label: 'UPI Instant', sub: 'GPay / PhonePe / Paytm', icon: Smartphone },
                { id: 'CARD', label: 'Credit / Debit Card', sub: 'Visa / Mastercard', icon: CreditCard },
                { id: 'COD', label: 'Cash on Delivery', sub: 'Pay at doorstep', icon: Banknote },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                        : 'border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-2 ${active ? 'text-indigo-600' : 'text-stone-500'}`} />
                    <p className="text-sm font-bold text-stone-900">{opt.label}</p>
                    <p className="text-xs text-stone-500">{opt.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4 sticky top-24">
            <h2 className="font-display font-bold text-lg text-stone-900">Review Items</h2>
            <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto">
              {cart.items.map(({ product, quantity, lineTotal }) => (
                <div key={product._id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.images?.[0] || '/products/default.svg'}
                      alt={product.name}
                      className="w-12 h-12 rounded-lg bg-stone-50 object-contain p-1"
                    />
                    <div>
                      <p className="font-semibold text-stone-900 line-clamp-1">{product.name}</p>
                      <p className="text-xs text-stone-500">Qty: {quantity}</p>
                    </div>
                  </div>
                  <span className="font-semibold text-stone-900">{formatINR(lineTotal)}</span>
                </div>
              ))}
            </div>

            {/* Optional Promo input */}
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Promo code"
                className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm uppercase"
              />
            </div>

            <div className="space-y-2 text-sm pt-2 border-t border-stone-100">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatINR(cart.subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>GST (5%)</span>
                <span>{formatINR(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-stone-900 pt-2 border-t border-stone-100">
                <span>Total Payable</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {placing ? 'Placing Order...' : `Place Order • ${formatINR(total)}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
