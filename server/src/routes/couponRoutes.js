import { Router } from 'express';
import { body } from 'express-validator';
import {
  getActiveCoupons,
  validateCoupon,
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/active', getActiveCoupons);
router.post(
  '/validate',
  protect,
  [
    body('code').trim().notEmpty().withMessage('Promo code is required.'),
    body('subtotal').isFloat({ min: 0 }).withMessage('Valid subtotal is required.'),
  ],
  validateRequest,
  validateCoupon
);

router.get('/', protect, authorize('admin'), getAllCoupons);
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('code').trim().isLength({ min: 3, max: 24 }).withMessage('Code must be 3-24 characters.'),
    body('discountType').isIn(['percentage', 'fixed']).withMessage('Discount type must be percentage or fixed.'),
    body('discountValue').isFloat({ min: 1 }).withMessage('Discount value must be at least 1.'),
    body('expiresAt').isISO8601().withMessage('Valid expiry date is required.'),
  ],
  validateRequest,
  createCoupon
);
router.put('/:id', protect, authorize('admin'), updateCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

export default router;
