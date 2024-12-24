const jwt = require("jsonwebtoken");
const ExpressError = require("../utils/ExpressError");
const User = require("../models/user");

const {
  getToken,
  COOKIE_OPTIONS,
  getRefreshToken,
} = require("../authenticate");

/**
 * Validates an email address format.
 * @param {string} email - The email address to validate.
 * @returns {boolean} `true` if the email is valid, otherwise `false`.
 */
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates a password against security criteria.
 * - Must be at least 8 characters long.
 * - Must contain an uppercase letter, a lowercase letter, a number, and a special character.
 * @param {string} password - The password to validate.
 * @returns {boolean} `true` if the password meets criteria, otherwise `false`.
 */
const validatePassword = (password) => {
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

/**
 * Handles user signup by creating a new user and returning tokens.
 * @param {Object} req - The HTTP request object.
 * @param {Object} req.body - The request body containing `username`, `email`, and `password`.
 * @param {Object} res - The HTTP response object.
 */
module.exports.signup = async (req, res) => {
  if (!req.body.username || !req.body.email || !req.body.password) {
    res.statusCode = 500;
    res.send({
      name: "username, email, password",
      message: "The username, email and password are required",
    });
  } else {
    if (!validateEmail(req.body.email)) {
      return res.status(400).send({
        name: "ValidationError",
        message: "Please provide a valid email address.",
      });
    }

    if (!validatePassword(req.body.password)) {
      return res.status(400).send({
        name: "ValidationError",
        message:
          "Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character.",
      });
    }
    try {
      const user = await new User({
        username: req.body.username,
        email: req.body.email,
      });
      const registeredUser = await User.register(user, req.body.password);
      const token = getToken({ _id: registeredUser._id });
      const refreshToken = getRefreshToken({ _id: registeredUser._id });
      registeredUser.refreshToken.push({ refreshToken });
      await registeredUser.save();
      res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);
      res.send({ success: true, token, userId: registeredUser._id });
    } catch (error) {
      res.statusCode = 500;
      res.send(error);
    }
  }
};

/**
 * Handles user login by generating tokens and setting the refresh token as a cookie.
 * @param {Object} req - The HTTP request object.
 * @param {Object} req.user - The authenticated user.
 * @param {Object} res - The HTTP response object.
 */
module.exports.login = async (req, res) => {
  try {
    const token = getToken({ _id: req.user._id });
    const refreshToken = getRefreshToken({ _id: req.user._id });
    const user = await User.findById(req.user._id);
    user.refreshToken.push({ refreshToken });
    await user.save();
    res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);
    res.send({ success: true, token, userId: req.user._id });
  } catch (error) {
    res.statusCode = 500;
    res.send(error);
  }
};

/**
 * Refreshes the access token using a valid refresh token.
 * @param {Object} req - The HTTP request object.
 * @param {Object} req.signedCookies - The signed cookies, including `refreshToken`.
 * @param {Object} res - The HTTP response object.
 */
module.exports.refreshToken = async (req, res) => {
  const { signedCookies = {} } = req;
  const { refreshToken } = signedCookies;
  if (refreshToken) {
    try {
      const payload = jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET
      );
      const userId = payload._id;
      const user = await User.findById({ _id: userId });
      const tokenIndex = user.refreshToken.findIndex(
        (item) => item.refreshToken === refreshToken
      );
      if (tokenIndex === -1) {
        res.statusCode = 401;
        res.send("Unauthorized");
      } else {
        const token = getToken({ _id: userId });
        // If the refresh token exists, replace it with a new one
        const newRefreshToken = getRefreshToken({ _id: userId });
        user.refreshToken[tokenIndex] = { refreshToken: newRefreshToken };
        await user.save();
        res.cookie("refreshToken", newRefreshToken, COOKIE_OPTIONS);
        res.send({ success: true, token, userId: userId });
      }
    } catch (error) {
      res.statusCode = 500;
      res.send(error);
    }
  } else {
    res.statusCode = 401;
    res.send("Unauthorized");
  }
};

/**
 * Handles user logout by removing the refresh token and clearing the cookie.
 * @param {Object} req - The HTTP request object.
 * @param {Object} req.signedCookies - The signed cookies, including `refreshToken`.
 * @param {Object} req.user - The authenticated user.
 * @param {Object} res - The HTTP response object.
 * @param {Function} next - The next middleware function.
 */
module.exports.logout = async (req, res, next) => {
  try {
    const { signedCookies = {} } = req;
    const { refreshToken } = signedCookies;
    const user = await User.findById(req.user._id);
    const tokenIndex = user.refreshToken.findIndex(
      (item) => item.refreshToken === refreshToken
    );

    if (tokenIndex !== -1) {
      await user.refreshToken.splice(tokenIndex, 1);
      await user.save();
      res.clearCookie("refreshToken", COOKIE_OPTIONS);
      res.send({ success: true });
    } else {
      next(new ExpressError("not logged in", 500));
    }
  } catch (error) {
    res.statusCode = 500;
    res.send(error);
  }
};
