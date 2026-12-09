const ApiError = require('../utils/ApiError');

/**
 * Catch-all middleware for unmatched API routes.
 */
function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
}

module.exports = notFoundHandler;
