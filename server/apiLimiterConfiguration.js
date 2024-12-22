const rateLimit = require("express-rate-limit");

/**
 * Rate limiter configuration for user-specific actions such as login attempts.
 * Prevents excessive requests within a defined time window.
 *
 * @type {Function}
 * @property {number} windowMs - Time window in milliseconds (e.g., 5 minutes).
 * @property {number} max - Maximum number of requests allowed in the time window.
 * @property {string} message - Error message sent when the rate limit is exceeded.
 * @property {boolean} standardHeaders - Includes rate limit info in the `RateLimit-*` headers.
 * @property {boolean} legacyHeaders - Disables the deprecated `X-RateLimit-*` headers.
 */
module.exports.userRateLimiter = rateLimit({
  windowMs: parseInt(process.env.USER_RATE_LIMIT_TIME, 10) * 1000, // e.g., 5 minutes
  max: parseInt(process.env.USER_RATE_LIMIT_MAX), // e.g., 10 requests
  message: "Too many requests to user login, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * General rate limiter configuration for all other requests.
 * Prevents excessive requests within a broader time window to protect the server.
 *
 * @type {Function}
 * @property {number} windowMs - Time window in milliseconds (e.g., 15 minutes).
 * @property {number} max - Maximum number of requests allowed in the time window.
 * @property {string} message - Error message sent when the rate limit is exceeded.
 * @property {boolean} standardHeaders - Includes rate limit info in the `RateLimit-*` headers.
 * @property {boolean} legacyHeaders - Disables the deprecated `X-RateLimit-*` headers.
 */
module.exports.generalRateLimiter = rateLimit({
  windowMs: parseInt(process.env.GENERAL_RATE_LIMIT_TIME, 10) * 1000, // e.g., 15 minutes
  max: parseInt(process.env.GENERAL_RATE_LIMIT_MAX), // e.g., 100 requests
  message: "Too many requests, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});
