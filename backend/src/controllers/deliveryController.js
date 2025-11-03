import Delivery from '../models/Delivery.js';
import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';

// @desc    Create delivery (assign volunteer)
// @route   POST /api/v1/deliveries
// @access  Private (admin or auto-assign)
export const createDelivery = async (req, res, next) => {
  try {
    const { donationId, claimId, volunteerId } = req.body;

    // Verify claim is approved
    const claim = await Claim.findById(claimId);
    if (!claim || claim.status !== 'approved') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Claim must be approved before creating delivery'
        }
      });
    }

    // Verify volunteer exists and has volunteer role
    const volunteer = await User.findById(volunteerId);
    if (!volunteer || !volunteer.hasRole('volunteer')) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid volunteer'
        }
      });
    }

    // Check if delivery already exists
    const existingDelivery = await Delivery.findOne({ donation: donationId });
    if (existingDelivery) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'Delivery already exists for this donation'
        }
      });
    }

    // Create delivery
    const delivery = await Delivery.create({
      donation: donationId,
      claim: claimId,
      volunteer: volunteerId,
      status: 'assigned',
      assignedAt: new Date()
    });

    // Update donation status
    await Donation.findByIdAndUpdate(donationId, {
      status: 'assigned',
      assignedAt: new Date()
    });

    logger.info(`New delivery created: ${delivery._id}`);

    // TODO: Emit socket events
    // io.to(`user-${volunteerId}`).emit('delivery:assigned', delivery);

    res.status(201).json({
      success: true,
      data: delivery
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get delivery details
// @route   GET /api/v1/deliveries/:id
// @access  Private
export const getDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate({
        path: 'donation',
        populate: { path: 'donor', select: 'name phone' }
      })
      .populate('volunteer', 'name phone')
      .populate({
        path: 'claim',
        populate: { path: 'organization', select: 'name address location' }
      });

    if (!delivery) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Delivery not found'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: delivery
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update delivery status
// @route   PATCH /api/v1/deliveries/:id/status
// @access  Private (volunteer or admin)
export const updateDeliveryStatus = async (req, res, next) => {
  try {
    const { status, proofPhotos } = req.body;

    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Delivery not found'
        }
      });
    }

    // Check authorization
    if (delivery.volunteer.toString() !== req.user.id && !req.user.hasRole('admin')) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Not authorized to update this delivery'
        }
      });
    }

    delivery.status = status;

    // Update timestamps
    if (status === 'en_route') {
      delivery.enRouteAt = new Date();
    } else if (status === 'picked_up') {
      delivery.pickedUpAt = new Date();
      if (proofPhotos) {
        delivery.proofPhotos.push(...proofPhotos.map(url => ({ type: 'pickup', url, uploadedAt: new Date() })));
      }
    } else if (status === 'delivered') {
      delivery.deliveredAt = new Date();
      if (proofPhotos) {
        delivery.proofPhotos.push(...proofPhotos.map(url => ({ type: 'delivery', url, uploadedAt: new Date() })));
      }
      
      // Update donation status
      await Donation.findByIdAndUpdate(delivery.donation, {
        status: 'delivered',
        deliveredAt: new Date()
      });

      // Update volunteer stats
      const volunteer = await User.findById(delivery.volunteer);
      volunteer.stats.deliveriesCount += 1;
      await volunteer.save();

      // Update donor stats (people fed)
      const donation = await Donation.findById(delivery.donation);
      const donor = await User.findById(donation.donor);
      donor.stats.peopleFed += donation.servings || Math.round(donation.quantityKg * 2);
      await donor.save();
    } else if (status === 'failed') {
      delivery.failedAt = new Date();
      delivery.failureReason = req.body.reason;
    }

    await delivery.save();

    logger.info(`Delivery ${delivery._id} status updated to ${status}`);

    // TODO: Emit socket event
    // io.emit('delivery:status', { deliveryId: delivery._id, status });

    res.status(200).json({
      success: true,
      data: delivery
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update volunteer location
// @route   PATCH /api/v1/deliveries/:id/track
// @access  Private (volunteer)
export const updateLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;

    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Delivery not found'
        }
      });
    }

    // Check authorization
    if (delivery.volunteer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Not authorized to update this delivery'
        }
      });
    }

    // Add location to route
    delivery.addLocationUpdate(lat, lng);
    await delivery.save();

    // Update user's last known location
    req.user.lastKnownLocation = {
      type: 'Point',
      coordinates: [lng, lat],
      updatedAt: new Date()
    };
    await req.user.save();

    // TODO: Emit socket event
    // io.emit('delivery:location', { deliveryId: delivery._id, lat, lng, timestamp: new Date() });

    res.status(200).json({
      success: true,
      data: {
        id: delivery._id,
        lastLocation: { lat, lng },
        updatedAt: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get volunteer's deliveries
// @route   GET /api/v1/deliveries/me
// @access  Private (volunteer)
export const getMyDeliveries = async (req, res, next) => {
  try {
    const { status } = req.query;

    const query = { volunteer: req.user.id };
    if (status) {
      query.status = status;
    }

    const deliveries = await Delivery.find(query)
      .populate('donation', 'foodType quantityKg pickupAddress')
      .populate({
        path: 'claim',
        populate: { path: 'organization', select: 'name address' }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: deliveries
    });
  } catch (error) {
    next(error);
  }
};
