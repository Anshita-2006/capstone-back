import Coupon from '../models/Coupon.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const getActiveCoupons = asyncHandler(async (_req, res) => {
  const now = new Date();
  const coupons = await Coupon.find({
    isActive: true,
    expiresAt: { $gte: now },
    $expr: { $lt: ['$usedCount', '$usageLimit'] },
  })
    .select('code description discountType discountValue minOrderAmount maxDiscountAmount expiresAt')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, coupons });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase().trim() });
  if (!coupon) {
    throw new AppError('Invalid promo code.', 404);
  }

  const result = coupon.calculateDiscount(Number(subtotal) || 0);
  if (!result.valid) {
    throw new AppError(result.reason, 400);
  }

  res.status(200).json({
    success: true,
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: result.discount,
    },
  });
});

export const getAllCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    description,
    discountType,
    discountValue,
    minOrderAmount,
    maxDiscountAmount,
    expiresAt,
    usageLimit,
    isActive,
  } = req.body;

  const coupon = await Coupon.create({
    code: code.toUpperCase().trim(),
    description,
    discountType,
    discountValue,
    minOrderAmount: minOrderAmount || 0,
    maxDiscountAmount: maxDiscountAmount || 0,
    expiresAt,
    usageLimit: usageLimit || 100,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({ success: true, coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found.', 404);
  }

  const fields = [
    'code',
    'description',
    'discountType',
    'discountValue',
    'minOrderAmount',
    'maxDiscountAmount',
    'expiresAt',
    'usageLimit',
    'isActive',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      coupon[field] = field === 'code' ? req.body[field].toUpperCase().trim() : req.body[field];
    }
  });

  await coupon.save();
  res.status(200).json({ success: true, coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found.', 404);
  }

  await coupon.deleteOne();
  res.status(200).json({ success: true, message: 'Coupon deleted.' });
});
