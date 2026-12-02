import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env, isDev } from './env.js';

let memoryServer = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  mongoose.set('strictQuery', true);

  let uri = env.mongoUri;
  let mode = 'Atlas / external MongoDB';

  if (!uri) {
    if (!isDev && process.env.NODE_ENV === 'test') {
      // Tests set their own URI; fail loudly otherwise.
      throw new Error('MONGODB_URI is required outside development mode.');
    }
    memoryServer = await MongoMemoryServer.create({
      binary: { version: process.env.MONGO_BINARY_VERSION || '7.0.14' },
    });
    uri = memoryServer.getUri('classhub');
    mode = 'in-memory MongoDB (development fallback)';
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`[ClassHub] MongoDB connected — ${mode}`);
  return mongoose.connection;
};

export const disconnectDB = async () => {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect().catch(() => {});
  if (memoryServer) {
    await memoryServer.stop().catch(() => {});
    memoryServer = null;
  }
};
