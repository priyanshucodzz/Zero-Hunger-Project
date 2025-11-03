import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import logger from '../utils/logger.js';

// @desc    Register new user
// @route   POST /api/v1/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, phone, email, password, role, language, orgId } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'User with this phone number already exists'
        }
      });
    }

    // Create user
    const user = await User.create({
      name,
      phone,
      email,
      password,
      roles: role ? [role] : ['donor'],
      language: language || 'en',
      orgId
    });

    // Generate token
    const token = generateToken(user._id);

    logger.info(`New user registered: ${user._id}`);

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          roles: user.roles,
          language: user.language
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { emailOrPhone, password } = req.body;

    // Find user by email or phone
    const user = await User.findOne({
      $or: [
        { email: emailOrPhone },
        { phone: emailOrPhone }
      ]
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials'
        }
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials'
        }
      });
    }

    // Check if user is active
    if (!user.active) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Account is deactivated'
        }
      });
    }

    // Generate token
    const token = generateToken(user._id);

    logger.info(`User logged in: ${user._id}`);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          roles: user.roles,
          language: user.language
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request OTP
// @route   POST /api/v1/auth/otp/request
// @access  Public
export const requestOTP = async (req, res, next) => {
  try {
    const { phone } = req.body;

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Find or create user
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({
        name: 'User', // Temporary name
        phone,
        roles: ['donor'],
        otp: { code: otp, expiresAt }
      });
    } else {
      user.otp = { code: otp, expiresAt };
      await user.save();
    }

    // TODO: Send OTP via SMS (integrate Twilio or similar)
    logger.info(`OTP requested for ${phone}: ${otp}`);
    
    // In development, return OTP (REMOVE IN PRODUCTION!)
    const responseData = {
      success: true,
      message: `OTP sent to ${phone}`,
      expiresIn: 300
    };

    if (process.env.NODE_ENV === 'development') {
      responseData.otp = otp; // Only for testing
    }

    res.status(200).json(responseData);
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP and login
// @route   POST /api/v1/auth/otp/verify
// @access  Public
export const verifyOTP = async (req, res, next) => {
  try {
    const { phone, otp } = req.body;

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    // Check OTP
    if (!user.otp || user.otp.code !== otp) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid OTP'
        }
      });
    }

    // Check expiry
    if (user.otp.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'OTP expired'
        }
      });
    }

    // Clear OTP and verify user
    user.otp = undefined;
    user.verified = true;
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    logger.info(`User verified via OTP: ${user._id}`);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          roles: user.roles,
          language: user.language
        },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('orgId');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};
