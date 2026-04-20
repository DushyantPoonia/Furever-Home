import { sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS } from '../utils/constants.js';

/**
 * Generic role authorization middleware
 * @param {...string} roles - Allowed roles
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', HTTP_STATUS.UNAUTHORIZED);
    }

    if (!roles.includes(req.user.role)) {
      return sendError(res, 'Access denied: insufficient permissions', HTTP_STATUS.FORBIDDEN);
    }

    next();
  };
};

/**
 * Admin role verification middleware
 * Protects routes that require admin privileges
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 'Authentication required', HTTP_STATUS.UNAUTHORIZED);
  }

  if (req.user.role !== 'admin') {
    return sendError(res, 'Admin access required', HTTP_STATUS.FORBIDDEN);
  }

  next();
};

/**
 * Shelter role verification middleware
 * Protects routes that require shelter privileges
 */
export const requireShelter = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 'Authentication required', HTTP_STATUS.UNAUTHORIZED);
  }

  if (req.user.role !== 'shelter' && req.user.role !== 'admin') {
    return sendError(res, 'Shelter access required', HTTP_STATUS.FORBIDDEN);
  }

  next();
};

/**
 * Ownership verification middleware
 * Ensures users can only access their own resources
 */
export const requireOwnership = (resourceField = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', HTTP_STATUS.UNAUTHORIZED);
    }

    const resourceId = req.params.id || req.body[resourceField];

    if (req.user.role !== 'admin' && req.user.id !== resourceId) {
      return sendError(res, 'Access denied: resource ownership required', HTTP_STATUS.FORBIDDEN);
    }

    next();
  };
};
