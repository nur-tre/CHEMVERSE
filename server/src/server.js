import app from './app.js';
import { connectDB, disconnectDB } from './config/database.js';
import { seed } from './services/seed.js';
import { tick as reminderTick } from './controllers/reminderController.js';
import { env } from './config/env.js';

const start = async () => {
  try {
    await connectDB();
    await seed();
    setInterval(() => reminderTick().catch(() => {}), 60_000).unref();
    const server = app.listen(env.port, '0.0.0.0', () => {
      console.log(`[CHEMVERSE] Backend → http://localhost:${env.port}`);
    });
    const stop = async (signal) => {
      console.log(`[CHEMVERSE] ${signal} — shutting down`);
      server.close(async () => { await disconnectDB(); process.exit(0); });
    };
    process.on('SIGINT', () => stop('SIGINT'));
    process.on('SIGTERM', () => stop('SIGTERM'));
  } catch (e) {
    console.error('[CHEMVERSE] Startup failed:', e);
    process.exit(1);
  }
};
start();
