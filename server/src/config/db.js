import mongoose from 'mongoose';
import env from './env.js';
import logger from './logger.js';

/**
 * Connect to MongoDB Atlas (fitzone database).
 */
export async function connectDB(uri = env.mongoUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }
  const conn = await mongoose.connect(uri, {
    dbName: 'fitzone',
  });
  logger.info('MongoDB connected', {
    host: conn.connection.host,
    dbName: conn.connection.name,
  });
  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected');
  }
}
