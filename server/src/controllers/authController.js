import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { signToken, generateCode, hashCode, sanitizeUser } from '../utils/tokens.js';
import { env, isDev } from '../config/env.js';
import { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail, isMailConfigured } from '../services/mail.js';
import { logActivity } from '../services/activity.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const devCodePayload = (code) => (isDev && !isMailConfigured() ? { devCode: code } : {});

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, language } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new AppError('An account with this email already exists.', 409);

  const code = generateCode();
  const user = await User.create({
    fullName,
    email,
    password: await bcrypt.hash(password, 12),
    role: 'student',
    preferences: { language: language || 'en', theme: 'light' },
    verification: {
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + env.verificationExpiresMinutes * 60 * 1000),
      attempts: 0,
    },
  });

  await sendVerificationEmail(email, code).catch((error) =>
    console.error('[ClassHub] Verification email failed:', error.message)
  );
  await logActivity({ user, action: 'register', category: 'auth', details: { email }, ip: req.ip });

  sendSuccess(
    res,
    { userId: user._id.toString(), email: user.email, expiresInMinutes: env.verificationExpiresMinutes, ...devCodePayload(code) },
    'Account created. Check your email for the 6-digit verification code.',
    201
  );
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, code } = req.body;
  const user = await User.findOne({ email, role: 'student' }).select('+password');
  if (!user) throw new AppError('Account not found.', 404);
  if (user.isEmailVerified) throw new AppError('Email is already verified. Please log in.', 400);
  if (!user.verification?.codeHash || !user.verification.expiresAt) {
    throw new AppError('No verification code found. Request a new one.', 400);
  }
  if (new Date(user.verification.expiresAt) < new Date()) {
    throw new AppError('Verification code has expired. Request a new one.', 400);
  }
  if (user.verification.attempts >= 5) {
    throw new AppError('Too many failed attempts. Request a new code.', 429);
  }
  if (hashCode(code) !== user.verification.codeHash) {
    user.verification.attempts += 1;
    await user.save({ validateBeforeSave: false });
    throw new AppError('Incorrect verification code.', 400);
  }

  user.isEmailVerified = true;
  user.verification = { codeHash: null, expiresAt: null, attempts: 0 };
  await user.save({ validateBeforeSave: false });
  sendWelcomeEmail(user.email, user.fullName).catch(() => {});
  await logActivity({ user, action: 'email_verified', category: 'auth', ip: req.ip });

  const token = signToken(user);
  res.cookie('token', token, cookieOptions);
  sendSuccess(res, { token, user: sanitizeUser(user) }, 'Email verified successfully. Welcome to ClassHub!');
});

export const resendCode = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email, role: 'student' });
  if (!user) throw new AppError('Account not found.', 404);
  if (user.isEmailVerified) throw new AppError('Email is already verified.', 400);

  const code = generateCode();
  user.verification = {
    codeHash: hashCode(code),
    expiresAt: new Date(Date.now() + env.verificationExpiresMinutes * 60 * 1000),
    attempts: 0,
  };
  await user.save({ validateBeforeSave: false });
  await sendVerificationEmail(email, code).catch((error) =>
    console.error('[ClassHub] Verification email failed:', error.message)
  );
  await logActivity({ user, action: 'verification_code_resent', category: 'auth', ip: req.ip });

  sendSuccess(res, { email, expiresInMinutes: env.verificationExpiresMinutes, ...devCodePayload(code) }, 'New verification code sent.');
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    await logActivity({ action: 'login_failed', category: 'auth', details: { email }, ip: req.ip, status: 'failure' });
    throw new AppError('Invalid email or password.', 401);
  }
  if (!user.isEmailVerified) {
    throw new AppError('Please verify your email before logging in.', 403, { code: 'EMAIL_NOT_VERIFIED', email });
  }
  if (user.status !== 'active') throw new AppError('Your account is suspended. Contact support.', 403);

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  await logActivity({ user, action: 'login', category: 'auth', ip: req.ip });

  const token = signToken(user);
  res.cookie('token', token, cookieOptions);
  sendSuccess(res, { token, user: sanitizeUser(user) }, 'Welcome back!');
});

export const logout = asyncHandler(async (req, res) => {
  await logActivity({ user: req.user, action: 'logout', category: 'auth', ip: req.ip });
  res.clearCookie('token', cookieOptions);
  sendSuccess(res, {}, 'Logged out successfully.');
});

export const me = asyncHandler(async (req, res) => {
  sendSuccess(res, { user: sanitizeUser(req.user) });
});

export const verifyStatus = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.query.email });
  if (!user) throw new AppError('Account not found.', 404);
  sendSuccess(res, { email: user.email, isEmailVerified: user.isEmailVerified, status: user.status });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email, role: 'student' });
  if (!user) throw new AppError('No student account found with this email.', 404);

  const code = generateCode();
  user.passwordReset = {
    codeHash: hashCode(code),
    expiresAt: new Date(Date.now() + env.resetExpiresMinutes * 60 * 1000),
  };
  await user.save({ validateBeforeSave: false });
  await sendPasswordResetEmail(email, code).catch((error) =>
    console.error('[ClassHub] Reset email failed:', error.message)
  );
  await logActivity({ user, action: 'password_reset_requested', category: 'auth', ip: req.ip });

  sendSuccess(res, { email, expiresInMinutes: env.resetExpiresMinutes, ...devCodePayload(code) }, 'Password reset code sent.');
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, code, newPassword } = req.body;
  const user = await User.findOne({ email, role: 'student' }).select('+password');
  if (!user || !user.passwordReset?.codeHash || !user.passwordReset.expiresAt) {
    throw new AppError('No reset request found. Please request a code first.', 400);
  }
  if (new Date(user.passwordReset.expiresAt) < new Date()) {
    throw new AppError('Reset code has expired. Request a new one.', 400);
  }
  if (hashCode(code) !== user.passwordReset.codeHash) throw new AppError('Incorrect reset code.', 400);

  user.password = await bcrypt.hash(newPassword, 12);
  user.passwordReset = { codeHash: null, expiresAt: null };
  await user.save();
  await logActivity({ user, action: 'password_reset_completed', category: 'auth', ip: req.ip });

  sendSuccess(res, {}, 'Password reset successfully. You can now log in.');
});
