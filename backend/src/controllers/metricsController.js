import Donation from '../models/Donation.js';
import Delivery from '../models/Delivery.js';
import User from '../models/User.js';
import Organization from '../models/Organization.js';

// @desc    Get summary metrics
// @route   GET /api/v1/metrics/summary
// @access  Public
export const getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate, userId, orgId } = req.query;

    const query = {};
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (userId) query.donor = userId;

    // Total donations
    const totalDonations = await Donation.countDocuments(query);

    // Total kg saved
    const kgResult = await Donation.aggregate([
      { $match: { ...query, status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$quantityKg' } } }
    ]);
    const kgSaved = kgResult.length > 0 ? kgResult[0].total : 0;

    // People fed (estimate: 1kg = 2 servings)
    const servingsResult = await Donation.aggregate([
      { $match: { ...query, status: 'delivered' } },
      {
        $group: {
          _id: null,
          totalServings: { $sum: '$servings' },
          totalKg: { $sum: '$quantityKg' }
        }
      }
    ]);
    
    let peopleFed = 0;
    if (servingsResult.length > 0) {
      const { totalServings, totalKg } = servingsResult[0];
      peopleFed = totalServings || Math.round(totalKg * 2);
    }

    // CO2 reduced (estimate: 1kg food waste = 4.3kg CO2)
    const co2ReducedKg = Math.round(kgSaved * 4.3);

    // Delivery success rate
    const totalDeliveries = await Delivery.countDocuments();
    const successfulDeliveries = await Delivery.countDocuments({ status: 'delivered' });
    const deliverySuccessRate = totalDeliveries > 0 ? successfulDeliveries / totalDeliveries : 0;

    // Top donors
    const topDonors = await User.find({ 'stats.donationsCount': { $gt: 0 } })
      .select('name stats.donationsCount stats.kgDonated')
      .sort({ 'stats.donationsCount': -1 })
      .limit(10);

    // Top volunteers
    const topVolunteers = await User.find({ 'stats.deliveriesCount': { $gt: 0 } })
      .select('name stats.deliveriesCount')
      .sort({ 'stats.deliveriesCount': -1 })
      .limit(10);

    // User badges (if userId provided)
    let badges = [];
    if (userId) {
      const user = await User.findById(userId).select('badges');
      badges = user?.badges || [];
    }

    res.status(200).json({
      success: true,
      data: {
        totalDonations,
        kgSaved: Math.round(kgSaved * 10) / 10,
        peopleFed,
        co2ReducedKg,
        deliverySuccessRate: Math.round(deliverySuccessRate * 100) / 100,
        topDonors: topDonors.map(d => ({
          id: d._id,
          name: d.name,
          donationsCount: d.stats.donationsCount,
          kgDonated: d.stats.kgDonated
        })),
        topVolunteers: topVolunteers.map(v => ({
          id: v._id,
          name: v.name,
          deliveriesCount: v.stats.deliveriesCount
        })),
        badges
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get heatmap data
// @route   GET /api/v1/metrics/heatmap
// @access  Public
export const getHeatmap = async (req, res, next) => {
  try {
    const { lat, lng, radius = 50 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'lat and lng are required'
        }
      });
    }

    const radiusMeters = parseFloat(radius) * 1000;

    // Aggregate donations by location
    const heatmapData = await Donation.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          distanceField: 'distance',
          maxDistance: radiusMeters,
          spherical: true
        }
      },
      {
        $group: {
          _id: {
            lat: { $round: [{ $arrayElemAt: ['$location.coordinates', 1] }, 2] },
            lng: { $round: [{ $arrayElemAt: ['$location.coordinates', 0] }, 2] }
          },
          count: { $sum: 1 },
          kgSaved: { $sum: '$quantityKg' }
        }
      },
      {
        $project: {
          _id: 0,
          lat: '$_id.lat',
          lng: '$_id.lng',
          count: 1,
          kgSaved: { $round: ['$kgSaved', 1] }
        }
      },
      { $limit: 100 }
    ]);

    res.status(200).json({
      success: true,
      data: heatmapData
    });
  } catch (error) {
    next(error);
  }
};
