import { sendError } from './errorHandler.js';
import { HTTP_STATUS, ERROR_MESSAGES } from './constants.js';

/**
 * Global error handling middleware
 * Catches all errors from routes and controllers
 */
export const errorMiddleware = (error, req, res, next) => {
  console.error('Error:', error);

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
