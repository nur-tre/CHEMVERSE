import app from './app.js';
import { connectDB, disconnectDB } from './config/database.js';
import { initializeAdmin } from './services/initAdmin.js';
import { env } from './config/env.js';

const start = async () => {
  try {
    await connectDB();
    await initializeAdmin();
    const server = app.listen(env.port, '0.0.0.0', () => {
      console.log(`[ClassHub] Backend running at http://localhost:${env.port}`);
      console.log(`[ClassHub] Environment: ${env.nodeEnv}`);
    });

    const shutdown = async (signal) => {
      console.log(`[ClassHub] ${signal} received — shutting down.`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[ClassHub] Failed to start server:', error);
    process.exit(1);
  }
};

start();
