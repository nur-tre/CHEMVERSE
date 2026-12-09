import { ActivityLog, Notification, Achievement } from '../models/index.js';

export const logActivity = async ({ user = null, action, category = 'system', details = {}, ip = null, status = 'success' }) => {
  try {
    await ActivityLog.create({ user: user?._id || user || null, action, category, details, ip, status });
  } catch { /* logging must never break a request */ }
};

export const notify = async (user, title, message, type = 'info') => {
  try { await Notification.create({ user: user?._id || user, title, message, type }); } catch { /* ignore */ }
};

export const awardXP = async (user, amount, reason) => {
  if (!user) return;
  user.xp = (user.xp || 0) + amount;
  user.level = Math.max(1, Math.floor(user.xp / 500) + 1);
  await user.save({ validateBeforeSave: false });
  await logActivity({ user, action: 'xp_awarded', category: 'gamification', details: { amount, reason } });
};
