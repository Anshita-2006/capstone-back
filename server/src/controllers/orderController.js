import crypto from 'crypto';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Coupon from '../models/Coupon.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

function generateOrderNumber() {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `CA-${datePart}-${randomPart}`;
}

function generateTrackingNumber() {
  return `TRK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items: requestedItems, shippingAddress, paymentMethod, couponCode, useCart = true } = req.body;

  const user = await User.findById(req.user._id);
  const sourceItems =
    Array.isArray(requestedItems) && requestedItems.length > 0
      ? requestedItems
      : user.cart.map((c) => ({ productId: c.product.toString(), quantity: c.quantity }));

  if (!sourceItems.length) {
    throw new AppError('Your cart is empty. Add products before placing an order.', 400);
  }

  const orderItems = [];
  let subtotal = 0;

  for (const entry of sourceItems) {
    const productId = entry.productId || entry.product;
    const quantity = Math.max(1, Number(entry.quantity) || 1);
    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      throw new AppError('One or more items in your cart are no longer available.', 404);
    }
    if (product.stock < quantity) {
      throw new AppError(
        `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
        400
      );
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      sku: product.sku,
      image: product.images[0] || '/products/default.svg',
      price: product.price,
      quantity,
    });
    subtotal += product.price * quantity;
  }

  let discountAmount = 0;
  let appliedCouponCode = '';
  let couponDoc = null;

  if (couponCode && couponCode.trim()) {
    couponDoc = await Coupon.findOne({ code: couponCode.toUpperCase().trim() });
    if (!couponDoc) {
      throw new AppError('Invalid promo code.', 404);
    }
    const validation = couponDoc.calculateDiscount(subtotal);
    if (!validation.valid) {
      throw new AppError(validation.reason, 400);
    }
    discountAmount = validation.discount;
    appliedCouponCode = couponDoc.code;
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingFee = discountedSubtotal >= 999 ? 0 : 79;
  const taxAmount = Math.round(discountedSubtotal * 0.05);
  const totalAmount = discountedSubtotal + shippingFee + taxAmount;

  // Decrement stock atomically per item; roll back earlier items if any fails
  const decremented = [];
  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, soldCount: item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new AppError(`"${item.name}" just went out of stock.`, 409);
      }
      decremented.push(item);
    }
  } catch (err) {
    for (const item of decremented) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      });
    }
    throw err;
  }

  if (couponDoc) {
    await Coupon.findByIdAndUpdate(couponDoc._id, { $inc: { usedCount: 1 } });
  }

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 4);

  const initialStatus = paymentMethod === 'COD' ? 'Placed' : 'Confirmed';
  const paymentStatus = paymentMethod === 'COD' ? 'Pending' : 'Paid';

  const statusHistory = [
    {
      status: 'Placed',
      note: 'Order placed by customer.',
      updatedAt: new Date(),
      updatedBy: req.user._id,
    },
  ];
  if (initialStatus === 'Confirmed') {
    statusHistory.push({
      status: 'Confirmed',
      note: `Payment verified via ${paymentMethod}. Preparing order.`,
      updatedAt: new Date(),
      updatedBy: req.user._id,
    });
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    paymentStatus,
    subtotal,
    discountAmount,
    couponCode: appliedCouponCode,
    shippingFee,
    taxAmount,
    totalAmount,
    status: initialStatus,
    statusHistory,
    trackingNumber: generateTrackingNumber(),
    estimatedDelivery,
  });

  if (useCart) {
    user.cart = [];
    await user.save();
  }

  res.status(201).json({ success: true, order });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isOwner = order.user._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('Access denied to this order.', 403);
  }

  res.status(200).json({ success: true, order });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Access denied to cancel this order.', 403);
  }

  if (!['Placed', 'Confirmed'].includes(order.status)) {
    throw new AppError(
      `Order cannot be cancelled once it is "${order.status}".`,
      400
    );
  }

  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, soldCount: -item.quantity },
    });
  }

  order.status = 'Cancelled';
  order.cancelledReason = req.body.reason || 'Cancelled by customer';
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: order.cancelledReason,
    updatedAt: new Date(),
    updatedBy: req.user._id,
  });

  await order.save();
  res.status(200).json({ success: true, order });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: regex },
      { trackingNumber: regex },
      { 'shippingAddress.fullName': regex },
    ];
  }

  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    throw new AppError('Invalid order status.', 400);
  }

  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (order.status === 'Cancelled') {
    throw new AppError('Cancelled orders cannot be transitioned to another status.', 400);
  }

  if (status === 'Cancelled' && order.status !== 'Cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      });
    }
    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refunded';
    }
    order.cancelledReason = note || 'Cancelled by admin';
  }

  if (status === 'Delivered' && order.paymentStatus === 'Pending') {
    order.paymentStatus = 'Paid';
  }

  order.status = status;
  order.statusHistory.push({
    status,
    note: note || `Order status updated to ${status}.`,
    updatedAt: new Date(),
    updatedBy: req.user._id,
  });

  await order.save();
  res.status(200).json({ success: true, order });
});

export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const [orderSummary, statusBreakdown, topProducts, lowStockProducts, totalUsers, totalProducts] =
    await Promise.all([
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            totalOrders: { $sum: 1 },
            avgOrderValue: { $avg: '$totalAmount' },
          },
        },
      ]),
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Product.find({ isActive: true })
        .sort({ soldCount: -1 })
        .limit(5)
        .select('name sku price soldCount stock images category')
        .populate('category', 'name'),
      Product.find({
        isActive: true,
        $expr: { $lte: ['$stock', '$lowStockThreshold'] },
      })
        .sort({ stock: 1 })
        .limit(10)
        .select('name sku stock lowStockThreshold price category')
        .populate('category', 'name'),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ isActive: true }),
    ]);

  const summary = orderSummary[0] || {
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
  };

  res.status(200).json({
    success: true,
    analytics: {
      totalRevenue: Math.round(summary.totalRevenue),
      totalOrders: summary.totalOrders,
      avgOrderValue: Math.round(summary.avgOrderValue || 0),
      totalCustomers: totalUsers,
      totalProducts,
      statusBreakdown,
      topProducts,
      lowStockProducts,
    },
  });
});
