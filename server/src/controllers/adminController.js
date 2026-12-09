import { User, Course, Topic, Quiz, Question, QuizResult, UserProgress, ActivityLog } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';
import { logActivity } from '../services/activity.js';
import { aiStatus } from '../services/gemini.js';
import { mailStatus } from '../services/mail.js';
import { smsStatus } from '../services/sms.js';
import mongoose from 'mongoose';

export const stats = asyncHandler(async (_req, res) => {
  const [users, students, verified, courses, topics, quizzes, questions, results, activities] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'student' }), User.countDocuments({ emailVerified: true }),
    Course.countDocuments(), Topic.countDocuments(), Quiz.countDocuments(), Question.countDocuments(), QuizResult.countDocuments(),
    ActivityLog.countDocuments({ category: 'ai' }),
  ]);
  const registrations = await User.aggregate([{ $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }, { $limit: 14 }]);
  ok(res, { stats: { users, students, verified, courses, topics, quizzes, questions, results, aiActions: activities }, registrations: registrations.map((r) => ({ date: r._id, count: r.count })) });
});

export const users = asyncHandler(async (req, res) => {
  const q = {};
  if (req.query.search) q.$or = [{ fullName: { $regex: req.query.search, $options: 'i' } }, { email: { $regex: req.query.search, $options: 'i' } }, { phone: { $regex: req.query.search, $options: 'i' } }];
  if (req.query.status) q.status = req.query.status;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const [list, total] = await Promise.all([User.find(q).select('-password -refreshHash').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), User.countDocuments(q)]);
  ok(res, { users: list, total, page, pages: Math.ceil(total / limit) });
});

export const setStatus = asyncHandler(async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) throw new AppError('User not found.', 404);
  if (u.role === 'admin') throw new AppError('Admin accounts cannot be suspended.', 403);
  u.status = req.body.status;
  await u.save({ validateBeforeSave: false });
  await logActivity({ user: req.user, action: `user_${req.body.status}`, category: 'admin', details: { target: u.email || u.phone } });
  ok(res, { user: { id: u._id, status: u.status } }, 'Status updated.');
});

export const health = asyncHandler(async (_req, res) => {
  const state = mongoose.connection.readyState;
  ok(res, {
    database: { connected: state === 1, state: { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' }[state] },
    api: { status: 'ok', uptime: Math.round(process.uptime()) },
    ai: aiStatus(), mail: mailStatus(), sms: smsStatus(),
  });
});

export const contentSummary = asyncHandler(async (_req, res) => ok(res, {
  courses: await Course.find().sort({ order: 1 }),
  topics: await Topic.find().populate('course', 'title').sort({ order: 1 }),
  quizzes: await Quiz.find().populate('course', 'title'),
}));
