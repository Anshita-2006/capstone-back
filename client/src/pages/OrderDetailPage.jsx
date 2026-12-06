import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Printer,
  XCircle,
  Truck,
  MapPin,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { formatINR, formatDateTime, formatDate } from '../utils/format';
import { useStore } from '../context/StoreContext';

const PIPELINE_STEPS = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { showToast } = useStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      const { data } = await axiosClient.get(`/orders/${id}`);
      setOrder(data.order);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancel = async () => {
    const reason = window.prompt('Optional reason for cancelling this order:', 'Changed my mind');
    if (reason === null) return;
    setCancelling(true);
    try {
      const { data } = await axiosClient.patch(`/orders/${id}/cancel`, { reason });
      setOrder(data.order);
      showToast('Order cancelled and stock restored.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-80 rounded-2xl bg-stone-200/60 animate-pulse" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-display font-bold">Order Not Found</h1>
        <Link to="/orders" className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">
          Back to Orders
        </Link>
      </div>
    );
  }

  const currentStepIdx = PIPELINE_STEPS.indexOf(order.status);
  const canCancel = ['Placed', 'Confirmed'].includes(order.status);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-indigo-600">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>

        <div className="flex items-center gap-2.5">
          {canCancel && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-indigo-600 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Invoice
          </button>
        </div>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-5">
          <div>
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">CartAura Tax Invoice & Tracking</p>
            <h1 className="text-2xl font-display font-extrabold text-stone-900 mt-1">
              Order #{order.orderNumber}
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Placed on {formatDateTime(order.createdAt)} • Tracking ID: <span className="font-mono font-semibold text-stone-800">{order.trackingNumber}</span>
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span
              className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold ${
                order.status === 'Cancelled'
                  ? 'bg-rose-100 text-rose-700'
                  : order.status === 'Delivered'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-indigo-100 text-indigo-700'
              }`}
            >
              {order.status}
            </span>
            {order.status !== 'Cancelled' && order.estimatedDelivery && (
              <p className="text-xs text-stone-500 mt-1.5 flex items-center sm:justify-end gap-1">
                <Truck className="w-3.5 h-3.5" /> Est. Delivery: {formatDate(order.estimatedDelivery)}
              </p>
            )}
          </div>
        </div>

        {/* Live Visual Progress Bar */}
        {order.status !== 'Cancelled' ? (
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {PIPELINE_STEPS.map((step, idx) => {
              const reached = idx <= currentStepIdx;
              return (
                <div key={step} className="space-y-1.5">
                  <div
                    className={`h-2 rounded-full transition-colors ${
                      reached ? 'bg-indigo-600' : 'bg-stone-200'
                    }`}
                  />
                  <div className="flex items-center gap-1 text-xs font-semibold">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        reached ? 'text-indigo-600' : 'text-stone-300'
                      }`}
                    />
                    <span className={reached ? 'text-stone-900' : 'text-stone-400'}>{step}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
            <strong>Order Cancelled:</strong> {order.cancelledReason || 'Cancelled'}
          </div>
        )}

        {/* Shipping + Payment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="bg-stone-50 rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-bold text-stone-500 uppercase flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" /> Delivery Address
            </p>
            <p className="font-semibold text-sm text-stone-900">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-stone-600">{order.shippingAddress.street}</p>
            <p className="text-xs text-stone-600">
              {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.postalCode}
            </p>
            <p className="text-xs text-stone-600">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="bg-stone-50 rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-bold text-stone-500 uppercase">Payment & Billing</p>
            <p className="text-sm text-stone-800">
              Method: <span className="font-bold">{order.paymentMethod}</span>
            </p>
            <p className="text-sm text-stone-800">
              Status: <span className="font-bold">{order.paymentStatus}</span>
            </p>
            {order.couponCode && (
              <p className="text-xs text-emerald-700 font-semibold">
                Promo Code Applied: {order.couponCode}
              </p>
            )}
          </div>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs text-stone-500 uppercase">
                <th className="py-3">Item</th>
                <th className="py-3">SKU</th>
                <th className="py-3 text-right">Price</th>
                <th className="py-3 text-right">Qty</th>
                <th className="py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 font-medium text-stone-900 flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg bg-stone-50 object-contain p-1" />
                    <span>{item.name}</span>
                  </td>
                  <td className="py-3 text-stone-500 font-mono text-xs">{item.sku}</td>
                  <td className="py-3 text-right">{formatINR(item.price)}</td>
                  <td className="py-3 text-right">{item.quantity}</td>
                  <td className="py-3 text-right font-semibold">{formatINR(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end border-t border-stone-200 pt-4">
          <div className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatINR(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>{order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>GST (5%)</span>
              <span>{formatINR(order.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-stone-900 pt-2 border-t border-stone-200">
              <span>Total</span>
              <span>{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Activity Timeline */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4">
        <h2 className="font-display font-bold text-lg text-stone-900">Tracking Activity Log</h2>
        <div className="space-y-4">
          {[...(order.statusHistory || [])].reverse().map((ev, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
              <div>
                <p className="text-sm font-bold text-stone-900">
                  {ev.status}{' '}
                  <span className="text-xs font-normal text-stone-400 ml-2">
                    {formatDateTime(ev.updatedAt)}
                  </span>
                </p>
                {ev.note && <p className="text-xs text-stone-600 mt-0.5">{ev.note}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
