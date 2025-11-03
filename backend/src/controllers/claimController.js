import Claim from '../models/Claim.js';
import Donation from '../models/Donation.js';
import logger from '../utils/logger.js';

// @desc    Create claim for donation
// @route   POST /api/v1/donations/:id/claims
// @access  Private (receiver)
export const createClaim = async (req, res, next) => {
  try {
    const { orgId, notes } = req.body;
    const donationId = req.params.id;

    // Check if donation exists and is open
    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Donation not found'
        }
      });
    }

    if (donation.status !== 'open') {
      return res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: `Donation is already ${donation.status}`
        }
      });
    }

    // Check if user already claimed this donation
    const existingClaim = await Claim.findOne({
      donation: donationId,
      receiver: req.user.id
    });

    if (existingClaim) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'You have already claimed this donation'
        }
      });
    }

    // Create claim
    const claim = await Claim.create({
      donation: donationId,
      receiver: req.user.id,
      organization: orgId,
      notes,
      status: 'pending'
    });

    // Update donation status
    donation.status = 'claimed';
    donation.claimedAt = new Date();
    await donation.save();

    logger.info(`New claim created: ${claim._id} for donation ${donationId}`);

    // TODO: Emit socket event to donor
    // io.to(`user-${donation.donor}`).emit('claim:new', claim);

    res.status(201).json({
      success: true,
      data: claim
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get claims for donation
// @route   GET /api/v1/donations/:id/claims
// @access  Private (donor or admin)
export const getClaims = async (req, res, next) => {
  try {
    const donationId = req.params.id;

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Donation not found'
        }
      });
    }

    // Check authorization
    if (donation.donor.toString() !== req.user.id && !req.user.hasRole('admin')) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Not authorized to view claims for this donation'
        }
      });
    }

    const claims = await Claim.find({ donation: donationId })
      .populate('receiver', 'name phone email')
      .populate('organization', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: claims
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update claim status (approve/reject)
// @route   PATCH /api/v1/claims/:id
// @access  Private (donor or admin)
export const updateClaim = async (req, res, next) => {
  try {
    const { status } = req.body;

    const claim = await Claim.findById(req.params.id).populate('donation');
    if (!claim) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Claim not found'
        }
      });
    }

    // Check authorization
    if (claim.donation.donor.toString() !== req.user.id && !req.user.hasRole('admin')) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Not authorized to update this claim'
        }
      });
    }

    claim.status = status;
    
    if (status === 'approved') {
      claim.approvedAt = new Date();
      // Update donation status
      claim.donation.status = 'assigned';
      claim.donation.assignedAt = new Date();
      await claim.donation.save();
    } else if (status === 'rejected') {
      claim.rejectedAt = new Date();
      claim.rejectionReason = req.body.reason;
    }

    await claim.save();

    logger.info(`Claim ${claim._id} status updated to ${status}`);

    // TODO: Emit socket event
    // io.to(`user-${claim.receiver}`).emit('claim:status', { claimId: claim._id, status });

    res.status(200).json({
      success: true,
      data: claim
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's claims
// @route   GET /api/v1/claims/me
// @access  Private
export const getMyClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ receiver: req.user.id })
      .populate('donation')
      .populate('organization', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: claims
    });
  } catch (error) {
    next(error);
  }
};
