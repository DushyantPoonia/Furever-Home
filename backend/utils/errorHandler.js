import { HTTP_STATUS, ERROR_MESSAGES } from './constants.js';

/**
 * Custom API Error class
 */
export class APIError extends Error {
  constructor(message, status = HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    super(message);
    this.status = status;
    this.name = 'APIError';
  }
}

/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {*} data - Response data
 * @param {string} message - Success message
 * @param {number} status - HTTP status code
 */
export const sendSuccess = (res, data, message = 'Success', status = HTTP_STATUS.OK) => {
  res.status(status).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {number} status - HTTP status code
 * @param {*} error - Error details
 */
export const sendError = (res, message = ERROR_MESSAGES.INTERNAL_ERROR, status = HTTP_STATUS.INTERNAL_SERVER_ERROR, error = null) => {
  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && error && {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
        code: error.code,
      },
    }),
  });
};
