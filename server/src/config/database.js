import mongoose from 'mongoose';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { env, isProd } from './env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, '../../.data/db');
const LOCAL_URI = `mongodb://127.0.0.1:${env.mongoPort}/chemverse`;
const TEST_URI = `mongodb://127.0.0.1:${env.mongoPort}/chemverse-test`;

let mongod = null;
let shuttingDown = false;

const portOpen = () => new Promise((resolve) => {
  const s = net.createConnection({ host: '127.0.0.1', port: env.mongoPort });
  const done = (v) => { s.removeAllListeners(); s.destroy(); resolve(v); };
  s.setTimeout(700);
  s.once('connect', () => done(true));
  s.once('timeout', () => done(false));
  s.once('error', () => done(false));
});

const ensureMongo = async () => {
  if (await portOpen()) return;
  if (!env.systemBinary) throw new Error('Set MONGODB_URI or MONGOMS_SYSTEM_BINARY for local MongoDB.');
  fs.mkdirSync(DB_PATH, { recursive: true });
  try { fs.rmSync(path.join(DB_PATH, 'mongod.lock'), { force: true }); } catch { /* locked */ }
  if (await portOpen()) return;
  mongod = spawn(env.systemBinary, ['--dbpath', DB_PATH, '--port', String(env.mongoPort), '--bind_ip', '127.0.0.1'], {
    detached: true, stdio: 'ignore', windowsHide: true,
  });
  mongod.unref();
  for (let i = 0; i < 60; i++) {
    if (await portOpen()) return;
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Local MongoDB failed to start.');
};

export const connectDB = async () => {
  shuttingDown = false;
  if (mongoose.connection.readyState === 1) return;
  if (!env.mongoUri && isProd) throw new Error('MONGODB_URI is required in production.');
  if (!env.mongoUri) await ensureMongo();
  const uri = env.mongoUri || (env.nodeEnv === 'test' ? TEST_URI : LOCAL_URI);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`[CHEMVERSE] MongoDB connected → ${env.mongoUri ? 'Atlas/external' : 'local persistent'} (${uri.split('/').pop()})`);
};

mongoose.connection.on('disconnected', async () => {
  if (shuttingDown || isProd || env.mongoUri) return;
  try { await ensureMongo(); await mongoose.connect(TEST_URI.replace('chemverse-test', 'chemverse')); } catch { /* retry on next restart */ }
});

export const disconnectDB = async () => {
  shuttingDown = true;
  if (env.nodeEnv === 'test') await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect().catch(() => {});
  // mongod stays alive: data must survive dev restarts.
  mongod = null;
};
