import { verifyToken } from '../utils/tokens.js';
import { User } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { env } from '../config/env.js';

const getToken = (req) => req.headers.authorization?.startsWith('Bearer')
  ? req.headers.authorization.split(' ')[1]
  : req.cookies?.token;

export const protect = asyncHandler(async (req, _res, next) => {
  const token = getToken(req);
  if (!token) throw new AppError('Authentication required.', 401);
  try {
    const decoded = verifyToken(token);
    if (decoded.type === 'refresh') throw new Error('refresh');
    const user = await User.findById(decoded.id).select('+password');
    if (!user) throw new AppError('Account not found.', 401);
    if (user.status !== 'active') throw new AppError('Account suspended.', 403);
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError('Invalid or expired token.', 401);
  }
});

export const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== 'admin' || req.user?.email !== env.adminEmail) return next(new AppError('Administrator access required.', 403));
  next();
};

export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(new AppError('Validation failed', 400, result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))));
  }
  req.body = result.data;
  next();
};
