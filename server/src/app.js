import express from 'express';
import helmet from './utils/helmet.js';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
// HSTS/CSP headers break plain-HTTP local development (Chrome upgrades or
// blocks same-origin API calls). Keep helmet on in production only.
app.use(helmet(env.nodeEnv === 'production' ? { crossOriginResourcePolicy: { policy: 'cross-origin' } } : { contentSecurityPolicy: false, hsts: false, crossOriginResourcePolicy: false }));
app.use(cors({ origin: env.nodeEnv === 'production' ? env.clientUrl.split(',') : true, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60000, max: env.nodeEnv === 'production' ? 50 : 2000, standardHeaders: true, legacyHeaders: false }));
app.get('/health', (_req, res) => res.json({ success: true, service: 'CHEMVERSE API', status: 'ok' }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);
export default app;
