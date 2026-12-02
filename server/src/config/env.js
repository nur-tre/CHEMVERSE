import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const int = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: int(process.env.PORT, 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'classhub-dev-secret-change-in-production',
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  resetExpiresMinutes: int(process.env.RESET_EXPIRES_MINUTES, 30),
  verificationExpiresMinutes: int(process.env.VERIFICATION_EXPIRES_MINUTES, 15),
  geminiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  geminiVisionModel: process.env.GEMINI_VISION_MODEL || 'gemini-2.0-flash',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: int(process.env.SMTP_PORT, 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpFrom: process.env.SMTP_FROM || 'ClassHub <no-reply@classhub.local>',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@classhub.local',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
};

export const isDev = env.nodeEnv === 'development';
