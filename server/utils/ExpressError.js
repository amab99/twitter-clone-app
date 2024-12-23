/**
 * A custom error class for handling errors in an Express application.
 * Extends the built-in JavaScript `Error` class.
 */
class ExpressError extends Error {
    /**
     * Constructs an ExpressError instance.
     * @param {string} message - The error message.
     * @param {number} statusCode - The HTTP status code associated with the error.
     */
    constructor(message, statusCode) {
      super();
      this.message = message;
      this.statusCode = statusCode;
    }
  }
  
  module.exports = ExpressError;
  