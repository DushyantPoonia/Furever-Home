import jwt from 'jsonwebtoken';
import { sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';
import User from '../models/User.js';

const resolveUserFromToken = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id || decoded._id).select('-password');
  return user;
};

export const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return sendError(res, 'Access token is required', HTTP_STATUS.UNAUTHORIZED);
    }

    const user = await resolveUserFromToken(token);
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
    return sendError(res, 'Authentication failed', HTTP_STATUS.UNAUTHORIZED);
  }
};

export const optionalVerifyToken = async (req, _res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      req.user = null;
      return next();
    }

    const user = await resolveUserFromToken(token);
    req.user = user || null;
    return next();
  } catch (_error) {
    req.user = null;
    return next();
  }
};
