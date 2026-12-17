const mongoose = require('mongoose');

let cachedPromise = null;

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Reuses an existing connection across serverless function invocations.
 */
const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        if (process.env.NODE_ENV !== 'test') {
          console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        }
        return conn;
      })
      .catch((err) => {
        cachedPromise = null;
        throw err;
      });
  }

  return cachedPromise;
};

module.exports = connectDB;
