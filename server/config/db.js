const mongoose = require('mongoose');

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connect to MongoDB via Mongoose.
 * @param {string} mongoUri
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is required to establish a database connection.');
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  return connection;
}

/**
 * Close the active Mongoose connection.
 * @returns {Promise<void>}
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Return safe, sanitized database connection status.
 */
function getDBStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    status: READY_STATE_LABELS[readyState] || 'unknown',
    readyState,
  };
}

module.exports = {
  connectDB,
  disconnectDB,
  getDBStatus,
};
