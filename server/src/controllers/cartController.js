import User from '../models/User.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

async function getFormattedCart(userId) {
  const user = await User.findById(userId).populate({
    path: 'cart.product',
    select: 'name slug price compareAtPrice images stock brand isActive category',
    populate: { path: 'category', select: 'name slug' },
  });

  const validItems = user.cart.filter((item) => item.product && item.product.isActive);
  if (validItems.length !== user.cart.length) {
    user.cart = validItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));
    await user.save();
  }

  const subtotal = validItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return {
    items: validItems.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      lineTotal: item.product.price * item.quantity,
    })),
    itemCount: validItems.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
  };
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getFormattedCart(req.user._id);
  res.status(200).json({ success: true, cart });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Math.max(1, Number(quantity) || 1);

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Product not found or unavailable.', 404);
  }
  if (product.stock < 1) {
    throw new AppError('This product is currently out of stock.', 400);
  }

  const user = await User.findById(req.user._id);
  const existingItem = user.cart.find((item) => item.product.toString() === productId);
  const newQty = (existingItem ? existingItem.quantity : 0) + qty;

  if (newQty > product.stock) {
    throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
  }

  if (existingItem) {
    existingItem.quantity = newQty;
  } else {
    user.cart.push({ product: product._id, quantity: qty });
  }

  await user.save();
  const cart = await getFormattedCart(req.user._id);
  res.status(200).json({ success: true, cart });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const quantity = Number(req.body.quantity);

  const user = await User.findById(req.user._id);
  const itemIndex = user.cart.findIndex((item) => item.product.toString() === productId);
  if (itemIndex === -1) {
    throw new AppError('Item not found in cart.', 404);
  }

  if (quantity <= 0) {
    user.cart.splice(itemIndex, 1);
  } else {
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      throw new AppError('Product is no longer available.', 404);
    }
    if (quantity > product.stock) {
      throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
    }
    user.cart[itemIndex].quantity = quantity;
  }

  await user.save();
  const cart = await getFormattedCart(req.user._id);
  res.status(200).json({ success: true, cart });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.cart = user.cart.filter((item) => item.product.toString() !== req.params.productId);
  await user.save();
  const cart = await getFormattedCart(req.user._id);
  res.status(200).json({ success: true, cart });
});

export const clearCart = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });
  res.status(200).json({
    success: true,
    cart: { items: [], itemCount: 0, subtotal: 0 },
  });
});

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    match: { isActive: true },
    populate: { path: 'category', select: 'name slug' },
  });

  res.status(200).json({ success: true, wishlist: user.wishlist || [] });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Product not found.', 404);
  }

  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some((id) => id.toString() === productId);

  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  } else {
    user.wishlist.push(product._id);
  }

  await user.save();
  const updated = await User.findById(req.user._id).populate({
    path: 'wishlist',
    match: { isActive: true },
    populate: { path: 'category', select: 'name slug' },
  });

  res.status(200).json({
    success: true,
    added: !exists,
    wishlist: updated.wishlist || [],
  });
});
