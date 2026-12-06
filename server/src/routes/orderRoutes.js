import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
  getAdminAnalytics,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/analytics/summary', authorize('admin'), getAdminAnalytics);
router.get('/my', getMyOrders);
router.get('/', authorize('admin'), getAllOrders);

router.post(
  '/',
  [
    body('shippingAddress.fullName').trim().notEmpty().withMessage('Recipient name is required.'),
    body('shippingAddress.phone').trim().isLength({ min: 7, max: 15 }).withMessage('Valid phone number is required.'),
    body('shippingAddress.street').trim().notEmpty().withMessage('Street address is required.'),
    body('shippingAddress.city').trim().notEmpty().withMessage('City is required.'),
    body('shippingAddress.state').trim().notEmpty().withMessage('State is required.'),
    body('shippingAddress.postalCode').trim().isLength({ min: 4, max: 12 }).withMessage('Valid postal code is required.'),
    body('paymentMethod').isIn(['CARD', 'UPI', 'COD']).withMessage('Payment method must be CARD, UPI, or COD.'),
  ],
  validateRequest,
  createOrder
);

router.get('/:id', getOrderById);
router.patch('/:id/cancel', cancelMyOrder);
router.patch(
  '/:id/status',
  authorize('admin'),
  [body('status').notEmpty().withMessage('Order status is required.')],
  validateRequest,
  updateOrderStatus
);

export default router;
