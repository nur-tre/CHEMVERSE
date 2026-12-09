import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';
import { sanitize } from '../utils/tokens.js';

export const update = asyncHandler(async (req, res) => {
  const { fullName, language, theme } = req.body;
  if (fullName) req.user.fullName = fullName;
  if (language) req.user.preferences = { ...req.user.preferences, language };
  if (theme) req.user.preferences = { ...req.user.preferences, theme };
  await req.user.save({ validateBeforeSave: false });
  ok(res, { user: sanitize(req.user) }, 'Profile updated.');
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(req.body.currentPassword, user.password))) throw new AppError('Current password incorrect.', 400);
  user.password = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  ok(res, {}, 'Password changed.');
});
