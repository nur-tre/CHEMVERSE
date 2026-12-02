import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User, ActivityLog, Conversation, Message, Homework, Quiz, Note, Subject, LearningResource, Notification } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { logActivity } from '../services/activity.js';
import { env } from '../config/env.js';
import { getModelInfo } from '../services/gemini.js';
import { mailStatus } from '../services/mail.js';

export const stats = asyncHandler(async (_req, res) => {
  const [totalUsers, students, admins, verified, active, suspended, homeworks, quizzes, conversations, messages, notes, resources] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ isEmailVerified: true }),
      User.countDocuments({ status: 'active' }),
      User.countDocuments({ status: 'suspended' }),
      Homework.countDocuments(),
      Quiz.countDocuments(),
      Conversation.countDocuments(),
      Message.countDocuments(),
      Note.countDocuments(),
      LearningResource.countDocuments(),
    ]);

  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
  const [newUsers, aiActions] = await Promise.all([
    User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    ActivityLog.countDocuments({ category: 'ai', createdAt: { $gte: sevenDaysAgo } }),
  ]);

  const registrations = await User.aggregate([
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 14 },
  ]);

  sendSuccess(res, {
    stats: { totalUsers, students, admins, verified, active, suspended, homeworks, quizzes, conversations, messages, notes, resources, newUsers, aiActions },
    registrations: registrations.map((r) => ({ date: r._id, count: r.count })),
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const query = {};
  if (req.query.role) query.role = req.query.role;
  if (req.query.status) query.status = req.query.status;
  if (req.query.verified !== undefined) query.isEmailVerified = req.query.verified === 'true';
  if (req.query.search) {
    query.$or = [
      { fullName: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(query).select('-password -verification.codeHash -passwordReset.codeHash').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(query),
  ]);

  sendSuccess(res, { users, total, page, pages: Math.ceil(total / limit) });
});

export const setUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid user ID.', 400);
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found.', 404);
  if (user.role === 'admin') throw new AppError('Admin accounts cannot be suspended.', 403);
  user.status = status;
  await user.save({ validateBeforeSave: false });
  await Notification.create({
    user: user._id,
    title: status === 'suspended' ? 'Account suspended' : 'Account reactivated',
    message: status === 'suspended'
      ? 'Your ClassHub account has been suspended. Contact support for details.'
      : 'Your ClassHub account is active again. Welcome back!',
    type: status === 'suspended' ? 'warning' : 'success',
  });
  await logActivity({ user: req.user, action: `user_${status}`, category: 'admin', details: { target: user.email } });
  sendSuccess(res, { user: { id: user._id, email: user.email, status: user.status } }, `Account ${status}.`);
});

export const activity = asyncHandler(async (req, res) => {
  const logs = await ActivityLog.find().populate('user', 'fullName email').sort({ createdAt: -1 }).limit(Number(req.query.limit) || 100);
  sendSuccess(res, { logs });
});

export const aiUsage = asyncHandler(async (req, res) => {
  const logs = await ActivityLog.find({ category: 'ai' }).populate('user', 'fullName email').sort({ createdAt: -1 }).limit(200);
  const byAction = logs.reduce((acc, l) => {
    acc[l.action] = (acc[l.action] || 0) + 1;
    return acc;
  }, {});
  const totalTokens = logs.reduce((sum, l) => sum + (l.details?.tokens || 0), 0);
  sendSuccess(res, { byAction, totalTokens, logs });
});

export const getSubjects = asyncHandler(async (_req, res) => {
  const subjects = await Subject.find().sort({ name: 1 });
  sendSuccess(res, { subjects });
});

export const createSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.create(req.body);
  sendSuccess(res, { subject }, 'Subject created.', 201);
});

export const updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!subject) throw new AppError('Subject not found.', 404);
  sendSuccess(res, { subject }, 'Subject updated.');
});

export const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findByIdAndDelete(req.params.id);
  if (!subject) throw new AppError('Subject not found.', 404);
  sendSuccess(res, {}, 'Subject deleted.');
});

export const health = asyncHandler(async (_req, res) => {
  const mongoState = mongoose.connection.readyState;
  sendSuccess(res, {
    database: { connected: mongoState === 1, state: ['disconnected', 'connecting', 'connected', 'disconnecting'][mongoState] },
    api: { status: 'ok', uptimeSeconds: Math.round(process.uptime()) },
    ai: getModelInfo(),
    mail: mailStatus(),
    adminAccount: env.adminEmail,
  });
});

export const registrations = asyncHandler(async (req, res) => {
  const users = await User.find({ role: 'student' })
    .select('fullName email isEmailVerified status createdAt')
    .sort({ createdAt: -1 })
    .limit(Number(req.query.limit) || 50);
  sendSuccess(res, { registrations: users });
});
