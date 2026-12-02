import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

export const signToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpires }
  );

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

export const generateCode = () => String(crypto.randomInt(100000, 1000000));

export const hashCode = (code) =>
  crypto.createHash('sha256').update(code).digest('hex');

export const sanitizeUser = (user) => ({
  id: user._id.toString(),
  _id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  status: user.status,
  avatar: user.avatar || null,
  language: user.preferences?.language || 'en',
  theme: user.preferences?.theme || 'light',
  streak: user.streak || 0,
  xp: user.xp || 0,
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt || null,
});
