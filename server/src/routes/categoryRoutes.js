import { Router } from 'express';
import { body } from 'express-validator';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', getCategories);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Category name must be 2-50 characters.'),
  ],
  validateRequest,
  createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Category name must be 2-50 characters.'),
  ],
  validateRequest,
  updateCategory
);

router.delete('/:id', protect, authorize('admin'), deleteCategory);

export default router;
