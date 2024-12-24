const express = require("express");
const router = express.Router();
const catchAsync = require("../utils/catchAsync");
const passport = require("passport");
const userControllers = require("../controllers/userController");
const {
  generalRateLimiter,
  userRateLimiter,
} = require("../apiLimiterConfiguration");

const { verifyUser } = require("../authenticate");

/**
 * @route POST /signup
 * @description Handle user registration.
 * @middleware userRateLimiter - Limits the rate of signup requests.
 * @middleware catchAsync - Handles errors in the userControllers' `signup` function.
 */
router.post("/signup", userRateLimiter, catchAsync(userControllers.signup));

/**
 * @route POST /login
 * @description Authenticate user credentials and log in.
 * @middleware userRateLimiter - Limits the rate of login requests.
 * @middleware passport.authenticate - Authenticates using the local strategy.
 * @middleware catchAsync - Handles errors in the userControllers' `login` function.
 */
router.post(
  "/login",
  userRateLimiter,
  passport.authenticate("local", { session: false }),
  catchAsync(userControllers.login)
);

/**
 * @route POST /refreshToken
 * @description Issue a new access token using a refresh token.
 * @middleware catchAsync - Handles errors in the userControllers' `refreshToken` function.
 */
router.post("/refreshToken", catchAsync(userControllers.refreshToken));

/**
 * @route GET /logout
 * @description Log out the user and clear authentication-related cookies.
 * @middleware generalRateLimiter - Limits the rate of logout requests.
 * @middleware verifyUser - Ensures the user is authenticated.
 * @middleware catchAsync - Handles errors in the userControllers' `logout` function.
 */
router.get(
  "/logout",
  generalRateLimiter,
  verifyUser,
  catchAsync(userControllers.logout)
);

module.exports = router;
