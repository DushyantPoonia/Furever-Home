import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendError, APIError } from '../utils/errorHandler.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.js';

/**
 * Generate JWT token
 * @param {string} userId - User ID
 * @returns {string} JWT token
 */
const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new APIError('JWT_SECRET is not configured on the server', HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }

  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * Register a new user
 * POST /api/auth/register
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, location = '', avatar = '', role = 'adopter' } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  // Validate required fields
  if (!name?.trim() || !normalizedEmail || !password) {
    return sendError(res, 'Name, email, and password are required', HTTP_STATUS.BAD_REQUEST);
  }

  if (password.length < 6) {
    return sendError(res, 'Password must be at least 6 characters long', HTTP_STATUS.BAD_REQUEST);
  }

  // Validate role
  if (!['adopter', 'shelter'].includes(role)) {
    return sendError(res, 'Invalid role. Must be either "adopter" or "shelter"', HTTP_STATUS.BAD_REQUEST);
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return sendError(res, ERROR_MESSAGES.USER_EXISTS, HTTP_STATUS.CONFLICT);
  }

  // Create user (password will be hashed by User model pre-save hook)
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: password,
    phone: phone?.trim(),
    location: location?.trim(),
    avatar: avatar?.trim(),
    role: role || 'adopter'
  });

  // Generate token
  const token = generateToken(user._id);

  // Return user data (exclude password)
  const userResponse = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    avatar: user.avatar,
    role: user.role,
    createdAt: user.createdAt
  };

  sendSuccess(res, { user: userResponse, token }, 'User registered successfully', HTTP_STATUS.CREATED);
});

/**
 * Login user
 * POST /api/auth/login
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  // Validate required fields
  if (!normalizedEmail || !password) {
    return sendError(res, 'Email and password are required', HTTP_STATUS.BAD_REQUEST);
  }

  // Find user and select password
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    return sendError(res, 'Invalid credentials', HTTP_STATUS.UNAUTHORIZED);
  }

  // Compare passwords
  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    return sendError(res, 'Invalid credentials', HTTP_STATUS.UNAUTHORIZED);
  }

  // Generate token
  const token = generateToken(user._id);

  // Return user data (exclude password)
  const userResponse = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    avatar: user.avatar,
    role: user.role,
    createdAt: user.createdAt
  };

  sendSuccess(res, { user: userResponse, token }, 'Login successful');
});

/**
 * Forgot password
 * POST /api/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedEmail) {
    return sendError(res, 'Email is required', HTTP_STATUS.BAD_REQUEST);
  }

  // Check if user exists (don't reveal if email exists or not for security)
  const user = await User.findOne({ email: normalizedEmail });

  // In a real application, you would send a password reset email here
  // For now, we'll just return a success message
  sendSuccess(res, {
    message: 'If an account exists with this email, password reset instructions have been sent.'
  }, 'Password reset request processed');
});
