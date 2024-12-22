const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const passportLocalMongoose = require("passport-local-mongoose");

/**
 * Schema for a session used to store refresh tokens.
 *
 * @typedef {Object} Session
 * @property {string} refreshToken - The refresh token for the session.
 * @property {Date} lastModified - The timestamp when the session was last modified.
 */
const SessionSchema = new Schema({
  refreshToken: {
    type: String,
    default: "", // Default to an empty string if not provided
  },
  lastModified: {
    type: Date,
    default: Date.now, // Default to the current date and time
  },
});

/**
 * Pre-save hook for the Session schema to update the `lastModified` timestamp.
 */
SessionSchema.pre("save", function () {
  this.lastModified = Date.now();
});

/**
 * Schema for a user in the database.
 *
 * @typedef {Object} User
 * @property {string} username - The unique username of the user.
 * @property {string} email - The user's unique email address, which must match a valid email format.
 * @property {Date} createdAt - The timestamp when the user account was created. Defaults to the current date and time.
 * @property {string} authStrategy - The authentication strategy used (e.g., "local"). Defaults to "local".
 * @property {Session[]} refreshToken - An array of sessions associated with the user for refresh tokens.
 */
const UserSchema = new Schema({
  username: {
    type: String,
    unique: true, // Username must be unique
    required: true, // Username is mandatory
  },
  email: {
    type: String,
    unique: true, // Email must be unique
    required: true, // Email is mandatory
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      "Please enter a valid email address.", // Validation error message for invalid email
    ],
  },
  createdAt: {
    type: Date,
    default: Date.now, // Default to the current date and time
  },
  authStrategy: {
    type: String,
    default: "local", // Default authentication strategy
  },
  refreshToken: {
    type: [SessionSchema], // Array of sessions for refresh tokens
  },
});

/**
 * Transform the JSON representation of the user to omit sensitive information.
 */
UserSchema.set("toJSON", {
  transform: function (doc, ret, options) {
    delete ret.refreshToken; // Remove refresh tokens from the JSON output
    return ret;
  },
});

/**
 * Integrate `passport-local-mongoose` plugin for username/password authentication.
 *
 * @plugin passportLocalMongoose
 * @option {string} usernameField - Specifies the field to be used as the username.
 */
UserSchema.plugin(passportLocalMongoose, {
  usernameField: "username",
});

module.exports = mongoose.model("User", UserSchema);
