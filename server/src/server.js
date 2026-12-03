import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import env, { validateEnv } from './config/env.js';
import logger from './config/logger.js';
import { startExpiryJob, stopExpiryJob } from './jobs/expiryJob.js';

async function startServer() {
  try {
    validateEnv();
    await connectDB();
    startExpiryJob();

    const server = app.listen(env.port, () => {
      logger.info('FITZONE API server listening', {
        port: env.port,
        env: env.nodeEnv,
      });
    });

    const shutdown = async (signal) => {
      logger.info('Graceful shutdown initiated', { signal });
      stopExpiryJob();
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    logger.error('Failed to start server', { error: err.message });
    process.exit(1);
  }
}

startServer();
