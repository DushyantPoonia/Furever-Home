import { sendError } from '../utils/errorHandler.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants.js';

/**
 * Global error handling middleware
 * Catches all errors from routes and controllers
 */
export const errorMiddleware = (error, req, res, next) => {
  console.error('Unhandled error:', {
    path: req.originalUrl,
    method: req.method,
    message: error.message,
    stack: error.stack,
    name: error.name,
    code: error.code,
  });

  if (error.code === 11000) {
    return sendError(res, 'User already exists with this email', HTTP_STATUS.CONFLICT, error);
  }

  if (error.name === 'ValidationError') {
    const validationMessage = Object.values(error.errors)
      .map((item) => item.message)
      .join(', ');

    return sendError(res, validationMessage || 'Validation failed', HTTP_STATUS.BAD_REQUEST, error);
  }

  const status = error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = error.message || ERROR_MESSAGES.INTERNAL_ERROR;

  sendError(res, message, status, error);
};

/**
 * 404 Not Found middleware
 * Handles undefined routes
 */
export const notFoundMiddleware = (req, res) => {
  sendError(res, ERROR_MESSAGES.ROUTE_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
};
