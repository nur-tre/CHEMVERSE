import { Conversation, Message } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/AppError.js';
import { ok } from '../utils/response.js';
import { askTutor, analyzeHomework } from '../services/aiTutor.js';
import { aiStatus } from '../services/gemini.js';
import { logActivity, awardXP } from '../services/activity.js';

export const conversations = asyncHandler(async (req, res) => ok(res, { conversations: await Conversation.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(50) }));

export const conversation = asyncHandler(async (req, res) => {
  const c = await Conversation.findOne({ _id: req.params.id, user: req.user._id });
  if (!c) throw new AppError('Conversation not found.', 404);
  ok(res, { conversation: c, messages: await Message.find({ conversation: c._id }).sort({ createdAt: 1 }) });
});

export const ask = asyncHandler(async (req, res) => {
  const { message, conversationId, level, language } = req.body;
  let c = conversationId ? await Conversation.findOne({ _id: conversationId, user: req.user._id }) : null;
  if (!c) c = await Conversation.create({ user: req.user._id, title: message.slice(0, 45) });
  const history = (await Message.find({ conversation: c._id }).sort({ createdAt: -1 }).limit(12)).reverse().map((m) => ({ role: m.role, content: m.content }));
  const ai = await askTutor({ message, history, level, language });
  const userMessage = await Message.create({ conversation: c._id, user: req.user._id, role: 'user', content: message });
  const assistant = await Message.create({ conversation: c._id, user: req.user._id, role: 'assistant', content: ai.text });
  c.lastMessage = ai.text.slice(0, 240);
  await c.save();
  await logActivity({ user: req.user, action: 'ai_question', category: 'ai', details: { tokens: ai.tokens } });
  await awardXP(req.user, 3, 'ai question');
  ok(res, { conversationId: c._id, userMessage, assistantMessage: assistant, usage: { tokens: ai.tokens } });
});

export const analyze = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please upload an image.', 400);
  const r = await analyzeHomework({ buffer: req.file.buffer, mimeType: req.file.mimetype });
  await logActivity({ user: req.user, action: 'ai_image_analysis', category: 'ai', details: { tokens: r.tokens } });
  ok(res, { analysis: r.data, usage: { tokens: r.tokens } });
});

export const regenerate = asyncHandler(async (req, res) => {
  const message = await Message.findOne({ _id: req.params.id, user: req.user._id, role: 'assistant' });
  if (!message) throw new AppError('Message not found.', 404);
  const ai = await askTutor({ message: 'Explain your previous answer again more clearly.', history: [], level: 'beginner' });
  message.content = ai.text;
  await message.save();
  ok(res, { message });
});

export const status = asyncHandler(async (_req, res) => ok(res, { ai: aiStatus() }));
