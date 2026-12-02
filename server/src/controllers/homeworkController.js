import mongoose from 'mongoose';
import { Homework, HomeworkSolution, Notification } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { analyzeHomework } from '../services/ai.js';
import { logActivity } from '../services/activity.js';

const owned = async (id, userId) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid homework ID.', 400);
  const doc = await Homework.findOne({ _id: id, user: userId });
  if (!doc) throw new AppError('Homework not found.', 404);
  return doc;
};

export const analyze = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please upload an image of the exercise.', 400);

  const language = req.body.language || req.user.preferences?.language || 'en';
  const ai = await analyzeHomework({
    buffer: req.file.buffer,
    mimeType: req.file.mimetype,
    language,
  });

  const d = ai.data || {};
  const readable = d.readable !== false;
  const homework = await Homework.create({
    user: req.user._id,
    title: (d.problem || d.subject || 'Homework analysis').slice(0, 120),
    imageUrl: `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
    imageMime: req.file.mimetype,
    status: readable ? 'solved' : 'unreadable',
    extractedText: d.extractedText || '',
    subject: d.subject || null,
    detectedLanguage: d.detectedLanguage || null,
    recommendations: Array.isArray(d.recommendations) ? d.recommendations.slice(0, 8) : [],
    tokensUsed: ai.totalTokens || 0,
  });

  let solution = null;
  if (readable) {
    solution = await HomeworkSolution.create({
      homework: homework._id,
      user: req.user._id,
      problem: d.problem || d.extractedText || '',
      answer: d.answer || '',
      steps: Array.isArray(d.steps) ? d.steps : [],
      explanation: d.explanation || '',
      subject: d.subject || null,
    });
  }

  await logActivity({
    user: req.user,
    action: 'homework_analyzed',
    category: 'ai',
    details: { homeworkId: homework._id.toString(), subject: d.subject, tokens: ai.totalTokens, readable },
    ip: req.ip,
  });

  sendSuccess(
    res,
    { homework, solution, analysis: d, usage: { totalTokens: ai.totalTokens } },
    readable ? 'Exercise solved step by step.' : 'The image could not be read clearly.',
    readable ? 201 : 200
  );
});

export const list = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const homeworks = await Homework.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-imageUrl');
  sendSuccess(res, { homeworks });
});

export const getOne = asyncHandler(async (req, res) => {
  const homework = await owned(req.params.id, req.user._id);
  const solutions = await HomeworkSolution.find({ homework: homework._id }).sort({ createdAt: -1 });
  sendSuccess(res, { homework, solutions });
});

export const update = asyncHandler(async (req, res) => {
  const homework = await owned(req.params.id, req.user._id);
  Object.assign(homework, req.body);
  await homework.save();
  sendSuccess(res, { homework }, 'Homework updated.');
});

export const remove = asyncHandler(async (req, res) => {
  const homework = await owned(req.params.id, req.user._id);
  await HomeworkSolution.deleteMany({ homework: homework._id });
  await homework.deleteOne();
  await Notification.deleteMany({ link: `/homework/${homework._id}` });
  sendSuccess(res, {}, 'Homework deleted.');
});
