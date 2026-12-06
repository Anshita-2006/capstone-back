import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Coupon code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Coupon code must be at least 3 characters'],
      maxlength: [24, 'Coupon code cannot exceed 24 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
    },
    discountValue: {
      type: Number,
      required: true,
      min: [1, 'Discount value must be at least 1'],
    },
    minOrderAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    maxDiscountAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },
    usageLimit: {
      type: Number,
      min: 1,
      default: 100,
    },
    usedCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

couponSchema.methods.calculateDiscount = function calculateDiscount(subtotal) {
  if (!this.isActive) {
    return { valid: false, reason: 'This promo code is currently inactive.' };
  }
  if (new Date(this.expiresAt) < new Date()) {
    return { valid: false, reason: 'This promo code has expired.' };
  }
  if (this.usedCount >= this.usageLimit) {
    return { valid: false, reason: 'This promo code has reached its redemption limit.' };
  }
  if (subtotal < this.minOrderAmount) {
    return {
      valid: false,
      reason: `Minimum order of ₹${this.minOrderAmount.toLocaleString('en-IN')} required for ${this.code}.`,
    };
  }

  let discount = 0;
  if (this.discountType === 'percentage') {
    discount = Math.round((subtotal * this.discountValue) / 100);
    if (this.maxDiscountAmount > 0) {
      discount = Math.min(discount, this.maxDiscountAmount);
    }
  } else {
    discount = Math.min(this.discountValue, subtotal);
  }

  return { valid: true, discount };
};

const Coupon = mongoose.model('Coupon', couponSchema);
export default Coupon;
