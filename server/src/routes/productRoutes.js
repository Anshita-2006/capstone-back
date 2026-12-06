import { Router } from 'express';
import { body } from 'express-validator';
import {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { getProductReviews, upsertReview } from '../controllers/reviewController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', getProducts);
router.get('/:idOrSlug', getProductByIdOrSlug);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Product name is required (2-120 chars).'),
    body('sku').trim().notEmpty().withMessage('SKU is required.'),
    body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters.'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a valid non-negative number.'),
    body('category').notEmpty().withMessage('Category is required.'),
    body('brand').trim().notEmpty().withMessage('Brand is required.'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),
  ],
  validateRequest,
  createProduct
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be non-negative.'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),
  ],
  validateRequest,
  updateProduct
);

router.delete('/:id', protect, authorize('admin'), deleteProduct);

// Product reviews
router.get('/:productId/reviews', getProductReviews);
router.post(
  '/:productId/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('title').trim().isLength({ min: 2, max: 100 }).withMessage('Review title is required.'),
    body('comment').trim().isLength({ min: 5, max: 1000 }).withMessage('Review comment must be at least 5 characters.'),
  ],
  validateRequest,
  upsertReview
);

export default router;
