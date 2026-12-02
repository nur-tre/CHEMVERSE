import { verifyToken } from '../utils/tokens.js';
import { User } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const protect = asyncHandler(async (req, _res, next) => {
  let token = req.headers.authorization?.startsWith('Bearer')
    ? req.headers.authorization.split(' ')[1]
    : req.cookies?.token;

  if (!token) throw new AppError('Authentication required. Please log in.', 401);

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('+password');
    if (!user) throw new AppError('User no longer exists.', 401);
    if (user.status !== 'active') throw new AppError('Your account is suspended.', 403);
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError('Invalid or expired token.', 401);
  }
});

export const requireAdmin = (req, _res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Administrator access required.', 403));
  }
  next();
};

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = req.headers.authorization?.startsWith('Bearer')
    ? req.headers.authorization.split(' ')[1]
    : req.cookies?.token;
  if (token) {
    try {
      const decoded = verifyToken(token);
      req.user = await User.findById(decoded.id);
    } catch {
      // optional — ignore invalid tokens
    }
  }
  next();
});
