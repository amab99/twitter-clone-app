/**
 * Configure environment variables in non-production environments.
 */
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}
  
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const passport = require("passport");
const mongoSanitize = require("express-mongo-sanitize");
const helmet = require("helmet");
  
// Import utility and strategy modules
require("./utils/connectdb");
require("./strategies/JwtStrategy");
require("./strategies/LocalStrategy");
require("./authenticate");
  
// Import route handlers
const userRouter = require("./routers/userRoutes");
const messageRouter = require("./routers/messageRoutes");
const voteRouter = require("./routers/voteRoutes");

const app = express();
  
/**
 * Sets the application to trust the first proxy in a deployment scenario,
 * typically required for rate limiting or handling secure cookies behind a reverse proxy.
*/
app.set("trust proxy", 1);
  
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET)); // Parse cookies with a signed secret
app.use(mongoSanitize()); // Sanitize inputs to prevent MongoDB injection attacks

/**
 * Generate a whitelist for CORS based on environment variables.
 * Provides CORS options to allow only specified domains.
*/
const whitelist = process.env.WHITELISTED_DOMAINS ? process.env.WHITELISTED_DOMAINS.split(","): [];
  
const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || whitelist.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
  
    credentials: true, // Allow credentials (e.g., cookies) in CORS requests
};
  
app.use(cors(corsOptions));
  
/**
 * Set up Helmet for enhanced security:
 * - Configure Content Security Policy (CSP) to limit resources to trusted origins.
 * - Enable Cross-Origin Embedder Policy (COEP) for additional resource isolation.
*/
app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", ...whitelist],
          styleSrc: ["'self'", "'unsafe-inline'", ...whitelist],
          imgSrc: ["'self'", "data:", ...whitelist],
          connectSrc: ["'self'", ...whitelist],
          fontSrc: ["'self'", "data:", ...whitelist],
          objectSrc: ["'none'"],
          frameSrc: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: true,
    })
);
  
app.use(passport.initialize()); // Initialize Passport for authentication
  
/**
 * Define the root route to indicate API usage.
*/
app.get("/", (req, res) => {
    res.status(200).json({
      message:
        "This is an API endpoint. Access is not available via a web browser.",
    });
}); 

/**
 * Mount API routers for different resources.
*/
app.use("/api/users", userRouter);
app.use("/api/messages", messageRouter);
app.use("/api/votes", voteRouter);
  
/**
 * Global error handler.
 * @param {Error} error - The error object.
 * @param {Request} req - The HTTP request object.
 * @param {Response} res - The HTTP response object.
 * @param {Function} next - The next middleware function.
*/
app.use((error, req, res, next) => {
    const { statusCode = 500 } = error;
    if (!error.message) error.message = "Oh No, Something Went Wrong!";
    res.statusCode = statusCode;
    res.send(error.message);
});
  
// Start the server
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Serving on port ${port}`);
});
