import express from 'express';
import {
  createDonation,
  getDonations,
  getDonation,
  updateDonationStatus,
  getSuggestedReceivers
} from '../controllers/donationController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';

const router = express.Router();

router.post('/', protect, authorize('donor', 'admin'), validate(schemas.createDonation), createDonation);
router.get('/', getDonations);
router.get('/:id', getDonation);
router.patch('/:id/status', protect, updateDonationStatus);
router.get('/:id/suggestions', protect, getSuggestedReceivers);

export default router;
