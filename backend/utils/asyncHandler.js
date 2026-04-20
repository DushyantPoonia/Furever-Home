/**
 * Async Handler Utility
 * Wraps async route handlers to catch errors and pass them to the error middleware
 * Eliminates the need for try-catch blocks in route handlers
 *
 * @param {Function} fn - The async function to wrap
 * @returns {Function} - Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;