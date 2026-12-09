import mongoose from 'mongoose';
import { isProd } from '../config/env.js';

export const notFound = (req, _res, next) => {
  const e = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  e.statusCode = 404;
  next(e);
};

export const errorHandler = (err, _req, res, _next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join('; ');
  } else if (err.code === 11000) {
    status = 409;
    message = `${Object.keys(err.keyPattern || {})[0] || 'value'} already exists.`;
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'File too large (max 10 MB).';
  } else if (err.name === 'MulterError') status = 400;
  if (status >= 500 && !err.isOperational) console.error('[CHEMVERSE Error]', err);
  res.status(status).json({ success: false, message, ...(err.details ? { details: err.details } : {}), ...(isProd ? {} : {}) });
};
