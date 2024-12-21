const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("../models/user");

/**
 * Configures Passport to use the local strategy for authentication.
 *
 * - The local strategy uses a username and password for authentication.
 * - The `User.authenticate()` method is provided by the `passport-local-mongoose` plugin
 *   in the User model to handle the authentication process.
 */
passport.use(new LocalStrategy(User.authenticate()));

/**
 * Configures Passport to serialize user information into the session.
 *
 * - After successful authentication, Passport stores user details in the session
 *   using `User.serializeUser()`, which is also provided by the `passport-local-mongoose` plugin.
 */
passport.serializeUser(User.serializeUser());
