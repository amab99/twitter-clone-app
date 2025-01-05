const passport = require("passport");
const jwt = require("jsonwebtoken");
const dev = process.env.NODE_ENV !== "prodcution"; // Indicates if the environment is not production

/**
 * Options for cookies used in authentication.
 * @type {Object}
 * @property {boolean} httpOnly - Ensures cookies are not accessible via JavaScript.
 * @property {boolean} secure - Indicates cookies should only be sent over HTTPS.
 * @property {boolean} signed - Ensures cookies are signed for tamper-proofing.
 * @property {number} maxAge - Maximum age of the cookie in milliseconds.
 * @property {string} sameSite - Cross-site cookie policy ('none' allows cross-site cookies).
 */
exports.COOKIE_OPTIONS = {
  httpOnly: true,
  secure: false,
  signed: true,
  maxAge: parseInt(process.env.REFRESH_TOKEN_EXPIRY, 10) * 1000,
  sameSite: "Strict",
};

/**
 * Generates a JWT token for a user.
 * @param {Object} user - The user data to include in the token payload.
 * @returns {string} The generated JWT token.
 */
exports.getToken = (user) => {
  const token = jwt.sign(user, process.env.JWT_SECRET, {
    expiresIn: parseInt(process.env.SESSION_EXPIRY, 10),
  });
  return token;
};

/**
 * Generates a refresh token for a user.
 * @param {Object} user - The user data to include in the refresh token payload.
 * @returns {string} The generated refresh token.
 */
exports.getRefreshToken = (user) => {
  const refreshToken = jwt.sign(user, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: parseInt(process.env.REFRESH_TOKEN_EXPIRY, 10),
  });
  return refreshToken;
};

/**
 * Middleware to authenticate a user using the JWT strategy.
 * - Ensures that requests are authenticated without maintaining a session.
 */
exports.verifyUser = passport.authenticate("jwt", { session: false });
