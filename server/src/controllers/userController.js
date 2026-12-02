import bcrypt from 'bcryptjs';
import bcryptLib from 'bcryptjs';
import { sendSuccess } from '../utils/response.js';
import { sanitizeUser } from '../utils/tokens.js';
import { asyncHandler, AppError } from '../utils/AppError.js';
import { logActivity } from '../services/activity.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, language, theme } = req.body;
  if (fullName) req.user.fullName = fullName;
  if (language) req.user.preferences.language = language;
  if (theme) req.user.preferences.theme = theme;
  await req.user.save({ validateBeforeSave: false });
  await logActivity({ user: req.user, action: 'profile_updated', category: 'crud' });
  sendSuccess(res, { user: sanitizeUser(req.user) }, 'Profile updated.');
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await req.user.constructor.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    throw new AppError('Current password is incorrect.', 400);
  }
  user.password = await bcryptLib.hash(newPassword, 12);
  await user.save();
  await logActivity({ user, action: 'password_changed', category: 'auth' });
  sendSuccess(res, {}, 'Password changed successfully.');
});
