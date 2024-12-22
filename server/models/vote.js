const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const User = require("./user");
const Message = require("./message");

/**
 * Schema for a vote in the database.
 *
 * @typedef {Object} Vote
 * @property {mongoose.ObjectId} userId - The ID of the user who cast the vote (referenced from the User model).
 * @property {mongoose.ObjectId} messageId - The ID of the message being voted on (referenced from the Message model).
 * @property {string} voteType - The type of vote, either "up" or "down".
 */
const VoteSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User", // Reference to the User model
    required: true, // User ID is mandatory
  },
  messageId: {
    type: Schema.Types.ObjectId,
    ref: "Message", // Reference to the Message model
    required: true, // Message ID is mandatory
  },
  voteType: {
    type: String,
    enum: ["up", "down"], // Restrict values to "up" or "down"
    required: true, // Vote type is mandatory
  },
});

module.exports = mongoose.model("Vote", VoteSchema);
