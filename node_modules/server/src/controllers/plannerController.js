import mongoose from 'mongoose';
import { StudyPlan } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { generateStudyPlan } from '../services/ai.js';
import { logActivity } from '../services/activity.js';

const owned = async (id, userId) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid plan ID.', 400);
  const plan = await StudyPlan.findOne({ _id: id, user: userId });
  if (!plan) throw new AppError('Study plan not found.', 404);
  return plan;
};

export const list = asyncHandler(async (req, res) => {
  const plans = await StudyPlan.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  sendSuccess(res, { plans });
});

export const create = asyncHandler(async (req, res) => {
  const plan = await StudyPlan.create({ ...req.body, user: req.user._id });
  sendSuccess(res, { plan }, 'Study plan created.', 201);
});

export const update = asyncHandler(async (req, res) => {
  const plan = await owned(req.params.id, req.user._id);
  if (req.body.taskId && typeof req.body.completed === 'boolean') {
    const task = plan.tasks.id(req.body.taskId);
    if (!task) throw new AppError('Task not found.', 404);
    task.completed = req.body.completed;
  } else {
    Object.assign(plan, req.body);
  }
  await plan.save();
  sendSuccess(res, { plan }, 'Study plan updated.');
});

export const remove = asyncHandler(async (req, res) => {
  const plan = await owned(req.params.id, req.user._id);
  await plan.deleteOne();
  sendSuccess(res, {}, 'Study plan deleted.');
});

export const generate = asyncHandler(async (req, res) => {
  const { subjects, hoursPerWeek, goals, language } = req.body;
  const ai = await generateStudyPlan({ subjects, hoursPerWeek, goals, language });
  const d = ai.data || {};
  const tasks = (Array.isArray(d.tasks) ? d.tasks : []).map((t) => ({
    title: String(t.title || 'Study session'),
    subject: String(t.subject || subjects[0]),
    date: new Date(Date.now() + (Number(t.dayOffset) || 0) * 86400000),
    durationMinutes: Math.max(15, Number(t.durationMinutes) || 45),
    completed: false,
  }));
  if (!tasks.length) throw new AppError('The AI could not create a plan. Try again.', 502);

  const plan = await StudyPlan.create({
    user: req.user._id,
    title: d.title || 'AI weekly study plan',
    description: d.description || '',
    subject: subjects.join(', '),
    startDate: new Date(),
    endDate: new Date(Date.now() + 6 * 86400000),
    aiGenerated: true,
    tasks,
  });
  await logActivity({ user: req.user, action: 'study_plan_generated', category: 'ai', ip: req.ip });
  sendSuccess(res, { plan }, 'Personalized study plan created.', 201);
});
