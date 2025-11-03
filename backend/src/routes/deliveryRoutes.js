import express from 'express';
import {
  createDelivery,
  getDelivery,
  updateDeliveryStatus,
  updateLocation,
  getMyDeliveries
} from '../controllers/deliveryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('admin'), createDelivery);
router.get('/me', protect, authorize('volunteer'), getMyDeliveries);
router.get('/:id', protect, getDelivery);
router.patch('/:id/status', protect, authorize('volunteer', 'admin'), updateDeliveryStatus);
router.patch('/:id/track', protect, authorize('volunteer'), updateLocation);

export default router;
