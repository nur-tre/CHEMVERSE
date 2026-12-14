import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { User } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';
import { signAccess, signRefresh, verifyToken, generateCode, hashCode, sanitize } from '../utils/tokens.js';
import { env } from '../config/env.js';
import { sendCode } from '../services/mail.js';
import { sendSmsCode } from '../services/sms.js';
import { logActivity } from '../services/activity.js';

const cookieOpts = { httpOnly: true, sameSite: 'lax', secure: env.nodeEnv === 'production', maxAge: 7 * 86400000 };
const isEmail = (v) => v.includes('@');
// Without SMTP credentials the code cannot be delivered by email, so show it
// to the registrant on screen instead of silently losing it in production.
const devPayload = (code) => (env.nodeEnv !== 'production' || !env.smtpUser || !env.smtpPass ? { devCode: code } : {});
const findUser = (identifier) => User.findOne(isEmail(identifier) ? { email: identifier.toLowerCase() } : { phone: identifier });

const issue = async (user, res) => {
  const access = signAccess(user);
  const refresh = signRefresh(user);
  user.refreshHash = hashCode(refresh);
  await user.save({ validateBeforeSave: false });
  res.cookie('token', access, cookieOpts);
  res.cookie('refresh', refresh, { ...cookieOpts, maxAge: 30 * 86400000 });
  return { access, refresh, user: sanitize(user) };
};

const createUser = async ({ fullName, password, identifier, channel }) => {
  const field = channel === 'email' ? { email: identifier } : { phone: identifier };
  const exists = await User.findOne(field);
  if (exists) throw new AppError('An account with this identifier already exists.', 409);
  return User.create({
    fullName, password: await bcrypt.hash(password, 12), ...field,
    emailVerified: channel === 'phone', phoneVerified: channel === 'email',
  });
};

const sendVerify = async (user, channel, code) => {
  const identifier = channel === 'email' ? user.email : user.phone;
  if (channel === 'email') await sendCode(identifier, code, 'Verify your CHEMVERSE email');
  else await sendSmsCode(identifier, code);
};

export const googleSignIn = asyncHandler(async (req, res) => {
  if (!env.googleClientId) throw new AppError('Google login is not configured. Set GOOGLE_CLIENT_ID.', 503);
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(req.body.credential)}`);
  if (!response.ok) throw new AppError('Invalid Google credential.', 401);
  const info = await response.json();
  const verified = info.email_verified === true || info.email_verified === 'true';
  if (info.aud !== env.googleClientId || !verified) throw new AppError('Invalid Google credential.', 401);
  const email = String(info.email || '').toLowerCase();
  if (!email) throw new AppError('Google account has no email.', 400);
  let user = await User.findOne({ $or: [{ googleId: info.sub }, { email }] });
  if (!user) {
    user = await User.create({
      fullName: String(info.name || email.split('@')[0]).slice(0, 100), email,
      googleId: info.sub, emailVerified: true,
      password: await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 12),
    });
  } else {
    user.googleId = info.sub;
    user.emailVerified = true;
    await user.save({ validateBeforeSave: false });
  }
  if (user.status === 'suspended') throw new AppError('Account is suspended.', 403);
  await logActivity({ user, action: 'google_login', category: 'auth' });
  ok(res, await issue(user, res), 'Signed in with Google.');
});

export const registerEmail = asyncHandler(async (req, res) => {
  const { fullName, email, password } = req.body;
  const user = await createUser({ fullName, password, identifier: email, channel: 'email' });
  const code = generateCode();
  user.emailCode = { codeHash: hashCode(code), expiresAt: new Date(Date.now() + env.codeExpiryMinutes * 60000), attempts: 0 };
  await user.save({ validateBeforeSave: false });
  await sendVerify(user, 'email', code).catch(() => {});
  await logActivity({ user, action: 'register_email', category: 'auth' });
  ok(res, { userId: user._id.toString(), ...devPayload(code) }, 'Account created. Verify your email.', 201);
});

export const registerPhone = asyncHandler(async (req, res) => {
  const { fullName, phone, password } = req.body;
  const user = await createUser({ fullName, password, identifier: phone, channel: 'phone' });
  const code = generateCode();
  user.phoneCode = { codeHash: hashCode(code), expiresAt: new Date(Date.now() + env.codeExpiryMinutes * 60000), attempts: 0 };
  await user.save({ validateBeforeSave: false });
  await sendVerify(user, 'phone', code).catch(() => {});
  await logActivity({ user, action: 'register_phone', category: 'auth' });
  ok(res, { userId: user._id.toString(), ...devPayload(code) }, 'Account created. Verify your phone.', 201);
});

export const verify = asyncHandler(async (req, res) => {
  const { identifier, code, channel } = req.body;
  const user = await findUser(identifier);
  if (!user) throw new AppError('Account not found.', 404);
  const field = channel === 'email' ? 'emailCode' : 'phoneCode';
  const record = user[field];
  if (!record?.codeHash || !record.expiresAt) throw new AppError('No verification code found.', 400);
  if (record.expiresAt < new Date()) throw new AppError('Code expired. Request a new one.', 400);
  if (hashCode(code) !== record.codeHash) throw new AppError('Incorrect code.', 400);
  user[channel === 'email' ? 'emailVerified' : 'phoneVerified'] = true;
  user[field] = { codeHash: null, expiresAt: null, attempts: 0 };
  await user.save({ validateBeforeSave: false });
  await logActivity({ user, action: 'verified', category: 'auth', details: { channel } });
  ok(res, await issue(user, res), 'Verified successfully.');
});

export const resend = asyncHandler(async (req, res) => {
  const { identifier, channel } = req.body;
  const user = await findUser(identifier);
  if (!user) throw new AppError('Account not found.', 404);
  const code = generateCode();
  const field = channel === 'email' ? 'emailCode' : 'phoneCode';
  user[field] = { codeHash: hashCode(code), expiresAt: new Date(Date.now() + env.codeExpiryMinutes * 60000), attempts: 0 };
  await user.save({ validateBeforeSave: false });
  await sendVerify(user, channel, code).catch(() => {});
  ok(res, devPayload(code), 'New code sent.');
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const user = await findUser(identifier).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    await logActivity({ action: 'login_failed', category: 'auth', details: { identifier }, status: 'failure' });
    throw new AppError('Invalid credentials.', 401);
  }
  if (user.status !== 'active') throw new AppError('Account suspended.', 403);
  if (isEmail(identifier) ? !user.emailVerified : !user.phoneVerified) {
    throw new AppError('Please verify your account before logging in.', 403, { code: 'NOT_VERIFIED', channel: isEmail(identifier) ? 'email' : 'phone', identifier });
  }
  user.lastLoginAt = new Date();
  await logActivity({ user, action: 'login', category: 'auth' });
  ok(res, await issue(user, res), 'Welcome to CHEMVERSE.');
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.body.refreshToken || req.cookies?.refresh;
  if (!token) throw new AppError('Refresh token required.', 401);
  const decoded = verifyToken(token);
  if (decoded.type !== 'refresh') throw new AppError('Invalid refresh token.', 401);
  const user = await User.findById(decoded.id).select('+password');
  if (!user || user.refreshHash !== hashCode(token)) throw new AppError('Refresh token revoked.', 401);
  ok(res, await issue(user, res), 'Tokens refreshed.');
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user) { req.user.refreshHash = null; await req.user.save({ validateBeforeSave: false }); }
  const cleared = { httpOnly: true, sameSite: 'lax', secure: env.nodeEnv === 'production' };
  res.clearCookie('token', cleared);
  res.clearCookie('refresh', cleared);
  ok(res, {}, 'Logged out.');
});

export const forgot = asyncHandler(async (req, res) => {
  const { identifier } = req.body;
  const user = await findUser(identifier);
  if (!user) throw new AppError('Account not found.', 404);
  const code = generateCode();
  user.resetCode = { codeHash: hashCode(code), expiresAt: new Date(Date.now() + env.codeExpiryMinutes * 60000), attempts: 0 };
  await user.save({ validateBeforeSave: false });
  await sendVerify(user, isEmail(identifier) ? 'email' : 'phone', code).catch(() => {});
  ok(res, devPayload(code), 'Reset code sent.');
});

export const reset = asyncHandler(async (req, res) => {
  const { identifier, code, newPassword } = req.body;
  const user = await findUser(identifier).select('+password');
  if (!user?.resetCode?.codeHash || user.resetCode.expiresAt < new Date()) throw new AppError('Reset code expired or missing.', 400);
  if (hashCode(code) !== user.resetCode.codeHash) throw new AppError('Incorrect code.', 400);
  user.password = await bcrypt.hash(newPassword, 12);
  user.resetCode = { codeHash: null, expiresAt: null, attempts: 0 };
  await user.save();
  ok(res, {}, 'Password reset.');
});

export const me = asyncHandler(async (req, res) => ok(res, { user: sanitize(req.user) }));
