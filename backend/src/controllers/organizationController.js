import Organization from '../models/Organization.js';
import { toGeoJSON, calculateDistance } from '../utils/geoUtils.js';
import logger from '../utils/logger.js';

// @desc    Create organization
// @route   POST /api/v1/orgs
// @access  Private (receiver or admin)
export const createOrganization = async (req, res, next) => {
  try {
    const { name, address, geo, serviceAreaKm, capacityPerDay, foodTypes, contactPhone, contactEmail } = req.body;

    const organization = await Organization.create({
      name,
      address,
      location: toGeoJSON(geo.lat, geo.lng),
      serviceAreaKm,
      capacityPerDay,
      foodTypes,
      contactPhone,
      contactEmail,
      verified: false
    });

    logger.info(`New organization created: ${organization._id}`);

    res.status(201).json({
      success: true,
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get organizations with geo filter
// @route   GET /api/v1/orgs
// @access  Public
export const getOrganizations = async (req, res, next) => {
  try {
    const { lat, lng, radius, verified } = req.query;

    let query = { active: true };

    if (verified !== undefined) {
      query.verified = verified === 'true';
    }

    let organizations;

    if (lat && lng) {
      const radiusKm = radius ? parseFloat(radius) : 10;
      const radiusMeters = radiusKm * 1000;

      organizations = await Organization.find({
        ...query,
        location: {
          $near: {
            $geometry: toGeoJSON(parseFloat(lat), parseFloat(lng)),
            $maxDistance: radiusMeters
          }
        }
      }).limit(50);

      // Add distance to each org
      organizations = organizations.map(org => {
        const orgObj = org.toObject();
        orgObj.distanceKm = calculateDistance(
          { lat: parseFloat(lat), lng: parseFloat(lng) },
          org.geo
        );
        return orgObj;
      });
    } else {
      organizations = await Organization.find(query).limit(50);
    }

    res.status(200).json({
      success: true,
      data: organizations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single organization
// @route   GET /api/v1/orgs/:id
// @access  Public
export const getOrganization = async (req, res, next) => {
  try {
    const organization = await Organization.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Organization not found'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update organization
// @route   PATCH /api/v1/orgs/:id
// @access  Private (admin)
export const updateOrganization = async (req, res, next) => {
  try {
    const updates = req.body;

    // If geo is being updated, convert to GeoJSON
    if (updates.geo) {
      updates.location = toGeoJSON(updates.geo.lat, updates.geo.lng);
      delete updates.geo;
    }

    const organization = await Organization.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Organization not found'
        }
      });
    }

    logger.info(`Organization updated: ${organization._id}`);

    res.status(200).json({
      success: true,
      data: organization
    });
  } catch (error) {
    next(error);
  }
};
