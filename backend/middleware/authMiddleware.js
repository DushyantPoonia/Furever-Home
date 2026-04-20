import jwt from 'jsonwebtoken';
import { sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.js';

import User from '../models/User.js';

/**
 * JWT verification middleware
 * Protects routes that require authentication
 */
export const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return sendError(res, 'Access token is required', HTTP_STATUS.UNAUTHORIZED);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch user from DB to ensure we have the latest roles and fields
    const user = await User.findById(decoded.id || decoded._id).select('-password');
    if (!user) {
      return sendError(res, 'User no longer exists', HTTP_STATUS.UNAUTHORIZED);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 'Token has expired', HTTP_STATUS.UNAUTHORIZED);
    }
    if (error.name === 'JsonWebTokenError') {
      return sendError(res, 'Invalid token', HTTP_STATUS.UNAUTHORIZED);
    }
    sendError(res, 'Authentication failed', HTTP_STATUS.UNAUTHORIZED);
  }
};


