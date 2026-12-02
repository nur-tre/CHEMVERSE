import mongoose from 'mongoose';
import { Notification } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';

export const list = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  sendSuccess(res, { notifications, unreadCount });
});

const owned = async (id, userId) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid notification ID.', 400);
  const n = await Notification.findOne({ _id: id, user: userId });
  if (!n) throw new AppError('Notification not found.', 404);
  return n;
};

export const markRead = asyncHandler(async (req, res) => {
  const n = await owned(req.params.id, req.user._id);
  n.isRead = true;
  await n.save();
  sendSuccess(res, { notification: n });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
  sendSuccess(res, {}, 'All notifications marked as read.');
});

export const remove = asyncHandler(async (req, res) => {
  const n = await owned(req.params.id, req.user._id);
  await n.deleteOne();
  sendSuccess(res, {}, 'Notification deleted.');
});
