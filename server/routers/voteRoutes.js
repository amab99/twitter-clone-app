const express = require("express");
const router = express.Router();
const catchAsync = require("../utils/catchAsync");
const voteController = require("../controllers/voteController");
const { generalRateLimiter } = require("../apiLimiterConfiguration");

const { verifyUser } = require("../authenticate");

/**
 * @route POST /
 * @description Submit a vote for a message.
 * @middleware generalRateLimiter - Limits the rate of vote submissions.
 * @middleware verifyUser - Ensures the user is authenticated.
 * @middleware catchAsync - Handles errors in the voteController's `voteMessage` function.
 */
router.post(
  "/",
  generalRateLimiter,
  verifyUser,
  catchAsync(voteController.voteMessage)
);

module.exports = router;
