import User from '../models/User.js';
import logger from '../utils/logger.js';

// @desc    Update current user
// @route   PATCH /api/v1/users/me
// @access  Private
export const updateMe = async (req, res, next) => {
  try {
    const { name, language, lastKnownLocation } = req.body;

    const updates = {};
    if (name) updates.name = name;
    if (language) updates.language = language;
    
    if (lastKnownLocation) {
      updates.lastKnownLocation = {
        type: 'Point',
        coordinates: [lastKnownLocation.lng, lastKnownLocation.lat],
        updatedAt: new Date()
      };
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    logger.info(`User updated: ${user._id}`);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/v1/users/:id
// @access  Public
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -otp')
      .populate('orgId');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};
