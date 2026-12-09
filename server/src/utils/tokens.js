import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

export const signAccess = (user) => jwt.sign({ id: user._id.toString(), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpires });
export const signRefresh = (user) => jwt.sign({ id: user._id.toString(), role: user.role, type: 'refresh' }, env.jwtSecret, { expiresIn: env.refreshExpires });
export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);
export const generateCode = () => String(crypto.randomInt(100000, 1000000));
export const hashCode = (code) => crypto.createHash('sha256').update(String(code)).digest('hex');
export const sanitize = (u) => ({
  id: u._id.toString(), fullName: u.fullName, email: u.email, phone: u.phone || null,
  role: u.role, avatar: u.avatar || null, level: u.level || 1, xp: u.xp || 0,
  streak: u.streak || 0,
  tier: (u.xp || 0) >= 1500 ? 'Pro Max' : (u.xp || 0) >= 500 ? 'Pro' : (u.xp || 0) >= 100 ? 'Plus' : 'Free',
  emailVerified: !!u.emailVerified, phoneVerified: !!u.phoneVerified,
  preferences: u.preferences || { language: 'en', theme: 'light' },
  createdAt: u.createdAt, lastLoginAt: u.lastLoginAt || null,
});
