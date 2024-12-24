const Vote = require("../models/vote");

/**
 * Handles voting on a message.
 *
 * - If a vote by the user already exists for the message, updates the vote type.
 * - If no vote exists, creates a new vote document.
 * - Returns the updated count of upvotes and downvotes for the message.
 *
 * @param {Object} req - The HTTP request object.
 * @param {Object} req.body - The request body.
 * @param {string} req.body.messageId - The ID of the message being voted on.
 * @param {string} req.body.voteType - The type of vote ("up" or "down").
 * @param {Object} req.user - The authenticated user making the request.
 * @param {Object} res - The HTTP response object.
 * @returns {void}
 */
module.exports.voteMessage = async (req, res) => {
  if (!req.body.messageId || !req.body.voteType) {
    res.statusCode = 400;
    res.send({
      name: "messageId, voteType",
      message: "The messageId and voteType are required",
    });
  } else {
    try {
      const { messageId, voteType } = req.body;
      const userId = req.user._id;

      // Check if the user has already voted on this message
      let vote = await Vote.findOne({ userId, messageId });

      if (vote) {
        // Update the existing vote
        vote.voteType = voteType;
        await vote.save();
      } else {
        // Create a new vote
        vote = new Vote({ userId, messageId, voteType });
        await vote.save();
      }

      // Count the total upvotes and downvotes for the message
      const upVotes = await Vote.countDocuments({ messageId, voteType: "up" });
      const downVotes = await Vote.countDocuments({
        messageId,
        voteType: "down",
      });

      // Send the response with the updated vote counts
      res.send({ success: true, upVotes, downVotes });
    } catch (error) {
      // Handle server errors
      res.statusCode = 500;
      res.send({ message: error.message });
    }
  }
};