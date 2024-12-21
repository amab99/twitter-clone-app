const passport = require("passport");
const JwtStrategy = require("passport-jwt").Strategy;
const ExtractJwt = require("passport-jwt").ExtractJwt;
const User = require("../models/user");

// Configuration options for the JWT strategy
const opts = {};
opts.jwtFromRequest = ExtractJwt.fromAuthHeaderAsBearerToken(); // Extract JWT from Authorization header as a Bearer token
opts.secretOrKey = process.env.JWT_SECRET; // Secret key for verifying the JWT

/**
 * Configures Passport to use the JWT strategy for authenticating requests.
 *
 * - The JWT is extracted from the Authorization header.
 * - The user is deserialized by looking up their details in the database using the payload from the JWT.
 */
passport.use(
  new JwtStrategy(opts, async (jwt_payload, done) => {
    try {
      // Attempt to find the user in the database by the ID in the JWT payload
      const user = await User.findOne({ _id: jwt_payload._id });
      if (user) {
        return done(null, user); // Pass the user to the next middleware
      } else {
        return done(null, false); // No user found, authentication fails
      }
    } catch (error) {
      return done(error, false); // Handle errors during database access
    }
  })
);
