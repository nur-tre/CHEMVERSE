import { UserProgress, Topic, Course, QuizResult, Achievement, UserAchievement, Notification, User, ActivityLog } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/AppError.js';
import { ok } from '../utils/response.js';
import { logActivity, awardXP } from '../services/activity.js';

export const overview = asyncHandler(async (req, res) => {
  const id = req.user._id;
  const [progress, results, achievements, notifications] = await Promise.all([
    UserProgress.find({ user: id }).populate('topic', 'title slug').populate('course', 'title slug category'),
    QuizResult.find({ user: id }).sort({ createdAt: -1 }).limit(10).populate('quiz', 'title'),
    UserAchievement.find({ user: id }).populate('achievement'),
    Notification.find({ user: id }).sort({ createdAt: -1 }).limit(20),
  ]);
  const completed = progress.filter((p) => p.completed).length;
  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length) : 0;
  const next = await Topic.find().limit(3).sort({ order: 1 });
  ok(res, {
    overview: {
      xp: req.user.xp || 0, level: req.user.level || 1, streak: req.user.streak || 0,
      topicsCompleted: completed, coursesInProgress: new Set(progress.filter((p) => !p.completed).map((p) => p.course?._id)).size,
      quizzesTaken: results.length, averageScore: avg, achievements: achievements.length,
    },
    progress, results, achievements, notifications, recommended: next,
  });
});

export const completeTopic = asyncHandler(async (req, res) => {
  const topic = await Topic.findById(req.params.id);
  if (!topic) throw new AppError('Topic not found.', 404);
  const p = await UserProgress.findOneAndUpdate(
    { user: req.user._id, topic: topic._id },
    { $set: { user: req.user._id, topic: topic._id, course: topic.course, completed: true, lastStudiedAt: new Date() } },
    { upsert: true, new: true }
  );
  const first = await Achievement.findOne({ key: 'first-step' });
  if (first) await UserAchievement.findOneAndUpdate({ user: req.user._id, achievement: first._id }, { $setOnInsert: { user: req.user._id, achievement: first._id } }, { upsert: true });
  const today = new Date().toDateString();
  if (req.user.lastActive && new Date(req.user.lastActive).toDateString() !== today) req.user.streak = (req.user.streak || 0) + 1;
  req.user.lastActive = new Date();
  await awardXP(req.user, 30, 'topic');
  await logActivity({ user: req.user, action: 'topic_completed', category: 'progress', details: { topic: topic.title } });
  ok(res, { progress: p }, 'Topic completed. +30 XP');
});

export const leaderboard = asyncHandler(async (_req, res) => {
  const users = await User.find({ role: 'student' }).sort({ xp: -1 }).limit(20).select('fullName xp level streak avatar');
  ok(res, { leaderboard: users });
});

export const notifications = asyncHandler(async (req, res) => ok(res, { notifications: await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50) }));
export const markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true }, { new: true });
  if (!n) throw new AppError('Notification not found.', 404);
  ok(res, { notification: n });
});

export const achievements = asyncHandler(async (_req, res) => ok(res, { achievements: await Achievement.find().sort({ xp: 1 }) }));

export const activity = asyncHandler(async (_req, res) => ok(res, { activity: await ActivityLog.find().populate('user', 'fullName email').sort({ createdAt: -1 }).limit(100) }));
