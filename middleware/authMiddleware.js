import jwt from 'jsonwebtoken';
import { sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.js';

/**
 * JWT verification middleware
 * Protects routes that require authentication
 */
export const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return sendError(res, 'Token not provided', HTTP_STATUS.UNAUTHORIZED);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    sendError(res, 'Invalid or expired token', HTTP_STATUS.UNAUTHORIZED);
  }
};
