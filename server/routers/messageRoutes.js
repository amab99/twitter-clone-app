const express = require("express");
const router = express.Router();
const catchAsync = require("../utils/catchAsync");
const messageController = require("../controllers/messageController");
const { generalRateLimiter } = require("../apiLimiterConfiguration");

const { verifyUser } = require("../authenticate");

/**
 * @route GET /search
 * @description Search for messages based on query parameters.
 * @middleware verifyUser - Ensures the user is authenticated.
 * @middleware catchAsync - Handles errors in the messageController's `searchMessages` function.
 */
router.get("/search", verifyUser, catchAsync(messageController.searchMessages));

/**
 * @route GET /
 * @description Retrieve all messages for the authenticated user.
 * @middleware verifyUser - Ensures the user is authenticated.
 * @middleware catchAsync - Handles errors in the messageController's `getMessages` function.
 */
router.get("/", verifyUser, catchAsync(messageController.getMessages));

/**
 * @route POST /
 * @description Create a new message.
 * @middleware generalRateLimiter - Limits the rate of message creation.
 * @middleware verifyUser - Ensures the user is authenticated.
 * @middleware catchAsync - Handles errors in the messageController's `createMessage` function.
 */
router.post(
  "/",
  generalRateLimiter,
  verifyUser,
  catchAsync(messageController.createMessage)
);

/**
 * @route PUT /
 * @description Update an existing message.
 * @middleware generalRateLimiter - Limits the rate of message updates.
 * @middleware verifyUser - Ensures the user is authenticated.
 * @middleware catchAsync - Handles errors in the messageController's `updateMessage` function.
 */
router.put(
  "/",
  generalRateLimiter,
  verifyUser,
  catchAsync(messageController.updateMessage)
);

/**
 * @route POST /delete
 * @description Delete a message.
 * @middleware generalRateLimiter - Limits the rate of message deletions.
 * @middleware verifyUser - Ensures the user is authenticated.
 * @middleware catchAsync - Handles errors in the messageController's `deleteMessage` function.
 */
router.post(
  "/delete",
  generalRateLimiter,
  verifyUser,
  catchAsync(messageController.deleteMessage)
);

module.exports = router;
