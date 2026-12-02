import { ActivityLog } from '../models/index.js';

export const logActivity = async ({
  user = null,
  action,
  category = 'system',
  details = {},
  ip = null,
  status = 'success',
}) => {
  try {
    await ActivityLog.create({ user: user?._id || user || null, action, category, details, ip, status });
  } catch (error) {
    console.warn('[ClassHub] Failed to write activity log:', error.message);
  }
};

export const notify = async (user, title, message, type = 'info', link = null) => {
  try {
    const { Notification } = await import('../models/index.js');
    await Notification.create({ user: user?._id || user, title, message, type, link });
  } catch (error) {
    console.warn('[ClassHub] Failed to create notification:', error.message);
  }
};
