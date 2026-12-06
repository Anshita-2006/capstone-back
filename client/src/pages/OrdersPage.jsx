import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { formatINR, formatDate } from '../utils/format';

const STATUS_BADGE = {
  Placed: 'bg-sky-50 text-sky-700 border-sky-200',
  Confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Packed: 'bg-violet-50 text-violet-700 border-violet-200',
  Shipped: 'bg-amber-50 text-amber-800 border-amber-200',
  'Out for Delivery': 'bg-orange-50 text-orange-700 border-orange-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get('/orders/my')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-stone-900">Order History & Tracking</h1>
        <p className="text-sm text-stone-500 mt-1">Track shipments, view invoices, or manage active orders</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-stone-200/60 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-4">
          <Package className="w-10 h-10 text-stone-300 mx-auto" />
          <p className="font-display font-bold text-lg text-stone-800">No orders placed yet</p>
          <Link
            to="/shop"
            className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 space-y-4 hover:border-indigo-200 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                <div className="space-y-0.5">
                  <p className="text-xs text-stone-400">Order #{order.orderNumber}</p>
                  <p className="text-sm font-semibold text-stone-900">
                    Placed on {formatDate(order.createdAt)} • {order.items.length} item(s)
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full border text-xs font-bold ${
                      STATUS_BADGE[order.status] || 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="font-extrabold text-stone-900">{formatINR(order.totalAmount)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-x-auto">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 bg-stone-50 rounded-xl p-2 pr-3 shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-10 h-10 object-contain rounded-lg"
                      />
                      <div>
                        <p className="text-xs font-semibold text-stone-800 max-w-[140px] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-stone-500">Qty: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <span className="text-xs text-stone-500 font-medium">
                      +{order.items.length - 3} more
                    </span>
                  )}
                </div>

                <Link
                  to={`/orders/${order._id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-indigo-600 text-white text-xs font-semibold transition shrink-0 self-start sm:self-center"
                >
                  Track & Invoice <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
