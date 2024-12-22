const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const User = require("./user");

/**
 * Schema for a message in the database.
 *
 * @typedef {Object} Message
 * @property {string} content - The text content of the message.
 * @property {mongoose.ObjectId} userId - The ID of the user who created the message (referenced from the User model).
 * @property {Date} createdAt - The timestamp when the message was created. Defaults to the current date and time.
 * @property {Date} [updatedAt] - The timestamp when the message was last updated.
 */
const MessageSchema = new Schema({
  content: {
    type: String,
    required: true, // Message content is mandatory
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User", // Reference to the User model
    required: true, // The associated user ID is mandatory
  },
  createdAt: {
    type: Date,
    default: Date.now, // Default to the current date and time
  },
  updatedAt: Date, // Optional: Tracks when the message was last updated
});

module.exports = mongoose.model("Message", MessageSchema);
