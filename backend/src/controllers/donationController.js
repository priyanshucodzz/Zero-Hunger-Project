import Donation from '../models/Donation.js';
import Organization from '../models/Organization.js';
import { toGeoJSON, calculateDistance, calculateMatchScore } from '../utils/geoUtils.js';
import logger from '../utils/logger.js';

// @desc    Create new donation
// @route   POST /api/v1/donations
// @access  Private (donor)
export const createDonation = async (req, res, next) => {
  try {
    const { foodType, veg, quantityKg, servings, readyAt, expiresAt, pickupAddress, geo, packaged, notes } = req.body;

    const donation = await Donation.create({
      donor: req.user.id,
      foodType,
      veg: veg !== undefined ? veg : true,
      quantityKg,
      servings,
      readyAt: readyAt || new Date(),
      expiresAt,
      pickupAddress,
      location: toGeoJSON(geo.lat, geo.lng),
      packaged: packaged || false,
      notes
    });

    // Update donor stats
    req.user.stats.donationsCount += 1;
    req.user.stats.kgDonated += quantityKg;
    await req.user.save();

    logger.info(`New donation created: ${donation._id} by user ${req.user.id}`);

    // TODO: Emit socket event for nearby receivers/volunteers
    // io.to('geo-room').emit('donation:new', donation);

    res.status(201).json({
      success: true,
      data: donation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get donations with filters
// @route   GET /api/v1/donations
// @access  Public
export const getDonations = async (req, res, next) => {
  try {
    const { status, lat, lng, radius, veg, donorId, limit = 10, offset = 0 } = req.query;

    const query = {};

    // Status filter
    if (status) {
      query.status = status;
    } else {
      query.status = { $in: ['open', 'claimed', 'assigned'] }; // Default to active donations
    }

    // Veg filter
    if (veg !== undefined) {
      query.veg = veg === 'true';
    }

    // Donor filter
    if (donorId) {
      query.donor = donorId;
    }

    let donations;
    let total;

    // Geo filter
    if (lat && lng) {
      const radiusKm = radius ? parseFloat(radius) : 10;
      const radiusMeters = radiusKm * 1000;

      donations = await Donation.find({
        ...query,
        location: {
          $near: {
            $geometry: toGeoJSON(parseFloat(lat), parseFloat(lng)),
            $maxDistance: radiusMeters
          }
        }
      })
        .populate('donor', 'name phone')
        .limit(parseInt(limit))
        .skip(parseInt(offset))
        .sort({ createdAt: -1 });

      total = await Donation.countDocuments({
        ...query,
        location: {
          $near: {
            $geometry: toGeoJSON(parseFloat(lat), parseFloat(lng)),
            $maxDistance: radiusMeters
          }
        }
      });

      // Add distance to each donation
      donations = donations.map(donation => {
        const donationObj = donation.toObject();
        donationObj.distanceKm = calculateDistance(
          { lat: parseFloat(lat), lng: parseFloat(lng) },
          donation.geo
        );
        return donationObj;
      });
    } else {
      donations = await Donation.find(query)
        .populate('donor', 'name phone')
        .limit(parseInt(limit))
        .skip(parseInt(offset))
        .sort({ createdAt: -1 });

      total = await Donation.countDocuments(query);
    }

    res.status(200).json({
      success: true,
      data: donations,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: offset + donations.length < total
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single donation
// @route   GET /api/v1/donations/:id
// @access  Public
export const getDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name phone email');

    if (!donation) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Donation not found'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: donation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update donation status
// @route   PATCH /api/v1/donations/:id/status
// @access  Private (donor or admin)
export const updateDonationStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;

    const donation = await Donation.findById(req.params.id);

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
          message: 'Not authorized to update this donation'
        }
      });
    }

    donation.status = status;
    if (status === 'cancelled') {
      donation.cancelReason = reason;
      donation.cancelledAt = new Date();
    }

    await donation.save();

    logger.info(`Donation ${donation._id} status updated to ${status}`);

    // TODO: Emit socket event
    // io.emit('donation:status', { donationId: donation._id, status });

    res.status(200).json({
      success: true,
      data: donation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get suggested receivers for donation
// @route   GET /api/v1/donations/:id/suggestions
// @access  Private
export const getSuggestedReceivers = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Donation not found'
        }
      });
    }

    const maxDistance = 50000; // 50km in meters

    // Find nearby organizations
    const organizations = await Organization.find({
      location: {
        $near: {
          $geometry: donation.location,
          $maxDistance: maxDistance
        }
      },
      active: true,
      verified: true
    }).limit(10);

    // Calculate match scores
    const suggestions = organizations.map(org => {
      const distance = calculateDistance(donation.geo, org.geo);
      const score = calculateMatchScore(donation, org, distance);

      return {
        organization: org,
        distanceKm: distance,
        matchScore: score
      };
    });

    // Sort by match score
    suggestions.sort((a, b) => b.matchScore - a.matchScore);

    res.status(200).json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    next(error);
  }
};
