import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, reviews });
});

export const upsertReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const hasPurchased = await Order.exists({
    user: req.user._id,
    'items.product': product._id,
    status: { $ne: 'Cancelled' },
  });

  const review = await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    {
      rating: Number(rating),
      title,
      comment,
      verifiedPurchase: Boolean(hasPurchased),
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).populate('user', 'name');

  await Review.recalculateProductRating(product._id);

  res.status(201).json({ success: true, review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new AppError('Review not found.', 404);
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to delete this review.', 403);
  }

  const productId = review.product;
  await review.deleteOne();
  await Review.recalculateProductRating(productId);

  res.status(200).json({ success: true, message: 'Review removed.' });
});
