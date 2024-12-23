const mongoose = require("mongoose");
const url = process.env.MONGO_DB_CONNECTION_STRING; // MongoDB connection string from environment variables

/**
 * Connect to the MongoDB database using Mongoose.
 * Logs a success message upon successful connection or an error message if the connection fails.
 *
 * @type {Promise} Represents the connection attempt.
 */
const connect = mongoose.connect(url);

connect
  .then((db) => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB", err);
  });
