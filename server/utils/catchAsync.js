/**
 * Wraps an asynchronous route handler to catch errors and pass them to the next middleware.
 *
 * This utility helps avoid repetitive try-catch blocks in route handlers.
 *
 * @param {Function} func - The asynchronous function to wrap. It receives `req`, `res`, and `next` as arguments.
 * @returns {Function} A middleware function that wraps the given async function and handles errors by passing them to the `next` middleware.
 */
module.exports = (func) => {
    return (req, res, next) => {
      func(req, res, next).catch(next);
    };
  };
  