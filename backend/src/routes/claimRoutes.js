import express from 'express';
import { createClaim, getClaims, updateClaim, getMyClaims } from '../controllers/claimController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Claim-specific routes
router.get('/me', protect, authorize('receiver'), getMyClaims);
router.patch('/:id', protect, updateClaim);

// Donation-specific claim routes (mounted under /donations/:id/claims)
export const donationClaimRoutes = express.Router({ mergeParams: true });
donationClaimRoutes.post('/', protect, authorize('receiver', 'admin'), createClaim);
donationClaimRoutes.get('/', protect, getClaims);

export default router;
