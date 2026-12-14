import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';

// Works both from source (server/src/config) and from a bundled serverless file.
const candidates = [path.resolve(process.cwd(), '.env'), path.resolve(process.cwd(), 'server/.env')];
const envFile = candidates.find((f) => fs.existsSync(f)) || candidates[0];
dotenv.config({ path: envFile });

const int = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: int(process.env.PORT, 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || '',
  systemBinary: process.env.MONGOMS_SYSTEM_BINARY || '',
  mongoPort: int(process.env.MONGO_LOCAL_PORT, 27017),
  jwtSecret: process.env.JWT_SECRET || 'chemverse-dev-secret',
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  refreshExpires: process.env.JWT_REFRESH_EXPIRES || '30d',
  geminiKey: process.env.GEMINI_API_KEY || '',
  // OAuth Client IDs are public by design; keep a fallback so any deployment
  // works even if the env var was not set.
  googleClientId: process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '712008020209-fa02a866qlrdv7do9o30ask1bi0vck31.apps.googleusercontent.com',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  geminiVisionModel: process.env.GEMINI_VISION_MODEL || 'gemini-3.5-flash-lite',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: int(process.env.SMTP_PORT, 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpFrom: process.env.SMTP_FROM || 'CHEMVERSE <no-reply@chemverse.local>',
  smsProvider: process.env.SMS_PROVIDER || 'console',
  twilioSid: process.env.TWILIO_ACCOUNT_SID || '',
  twilioToken: process.env.TWILIO_AUTH_TOKEN || '',
  twilioPhone: process.env.TWILIO_PHONE_NUMBER || '',
  adminEmail: process.env.ADMIN_EMAIL || 'nuurtren@gmail.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
  codeExpiryMinutes: 15,
};

export const isProd = env.nodeEnv === 'production';
