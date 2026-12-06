import { Router } from 'express';
import { body } from 'express-validator';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getCart);
router.post(
  '/',
  [
    body('productId').notEmpty().withMessage('Product ID is required.'),
    body('quantity').optional().isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50.'),
  ],
  validateRequest,
  addToCart
);
router.put(
  '/:productId',
  [body('quantity').isInt({ min: 0, max: 50 }).withMessage('Quantity must be between 0 and 50.')],
  validateRequest,
  updateCartItem
);
router.delete('/:productId', removeCartItem);
router.delete('/', clearCart);

export default router;
