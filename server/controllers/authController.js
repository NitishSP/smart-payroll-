/**
 * Authentication Controller
 * Production-grade authentication with proper logging and security
 */

const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const { generateToken, generateRefreshToken, verifyToken } = require('../utils/tokenUtils');
const { sendWelcomeEmail, sendPasswordResetEmail } = require('../utils/emailService');
const crypto = require('crypto');
const config = require('../config');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public (or Admin only - based on your requirement)
exports.register = asyncHandler(async (req, res) => {
  const { email, password, role, companyId } = req.body;
  
  // Check if user exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      status: 'error',
      message: 'User with this email already exists'
    });
  }
  
  // Create user
  const user = await User.create({
    email,
    password,
    role,
    companyId
  });
  
  // Generate tokens
  const token = generateToken(user._id, companyId);
  const refreshToken = generateRefreshToken(user._id);
  
  // Save refresh token
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  
  // Send welcome email
  if (config.features.enableEmailNotifications) {
    try {
      await sendWelcomeEmail(email, user.role);
    } catch (error) {
      console.error('Failed to send welcome email:', error.message);
    }
  }
  
  res.status(201).json({
    status: 'success',
    message: 'User registered successfully',
    data: {
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      },
      token,
      refreshToken
    }
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  
  // Validate input
  if (!email || !password) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide email and password'
    });
  }
  
  // Check user exists and get password
  const user = await User.findOne({ email }).select('+password').populate('companyId');
  
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid email or password'
    });
  }
  
  // Check if user is active
  if (!user.isActive) {
    return res.status(403).json({
      status: 'error',
      message: 'Your account has been deactivated. Please contact administrator.'
    });
  }
  
  // Generate tokens
  const token = generateToken(user._id, user.companyId);
  const refreshToken = generateRefreshToken(user._id);
  
  // Save refresh token and update last login
  user.refreshToken = refreshToken;
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });
  
  res.status(200).json({
    status: 'success',
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        companyId: user.companyId
      },
      token,
      refreshToken
    }
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res) => {
  // Clear refresh token
  await User.findByIdAndUpdate(req.user.id, { refreshToken: null });
  
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
    .populate('companyId')
    .populate('employeeId');
  
  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh-token
// @access  Public
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  
  if (!refreshToken) {
    return res.status(400).json({
      status: 'error',
      message: 'Refresh token is required'
    });
  }
  
  // Verify refresh token
  const decoded = verifyToken(refreshToken, config.jwt.refreshSecret);
  
  // Find user and check if refresh token matches
  const user = await User.findById(decoded.id).select('+refreshToken').populate('companyId');
  
  if (!user || user.refreshToken !== refreshToken) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid refresh token'
    });
  }
  
  // Generate new tokens
  const newToken = generateToken(user._id, user.companyId);
  const newRefreshToken = generateRefreshToken(user._id);
  
  // Save new refresh token
  user.refreshToken = newRefreshToken;
  await user.save({ validateBeforeSave: false });
  
  res.status(200).json({
    status: 'success',
    data: {
      token: newToken,
      refreshToken: newRefreshToken
    }
  });
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide current password and new password'
    });
  }
  
  // Get user with password
  const user = await User.findById(req.user.id).select('+password');
  
  // Verify current password
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(401).json({
      status: 'error',
      message: 'Current password is incorrect'
    });
  }
  
  // Update password
  user.password = newPassword;
  user.passwordChangedAt = Date.now();
  await user.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Password changed successfully'
  });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  
  const user = await User.findOne({ email });
  
  if (!user) {
    // Don't reveal if user exists or not
    return res.status(200).json({
      status: 'success',
      message: 'If an account exists with this email, you will receive a password reset link'
    });
  }
  
  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  user.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
  
  await user.save({ validateBeforeSave: false });
  
  // Send email
  const resetUrl = `${config.frontendUrl}/reset-password/${resetToken}`;
  
  try {
    if (config.features.enableEmailNotifications) {
      await sendPasswordResetEmail(user.email, resetUrl);
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Password reset link sent to your email'
    });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    
    return res.status(500).json({
      status: 'error',
      message: 'Error sending password reset email. Please try again later.'
    });
  }
});

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  
  if (!token || !newPassword) {
    return res.status(400).json({
      status: 'error',
      message: 'Token and new password are required'
    });
  }
  
  // Hash token
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
  
  // Find user with valid token
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });
  
  if (!user) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid or expired reset token'
    });
  }
  
  // Update password
  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.passwordChangedAt = Date.now();
  await user.save();
  
  res.status(200).json({
    status: 'success',
    message: 'Password has been reset successfully'
  });
});

module.exports = exports;
