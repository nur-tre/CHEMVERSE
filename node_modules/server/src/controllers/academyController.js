import mongoose from 'mongoose';
import {
  LanguageProgress,
  LanguageLesson,
  Vocabulary,
  SpeakingSession,
} from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { checkText, generateLesson, voiceAssistant, transcribeAudio } from '../services/ai.js';
import { logActivity } from '../services/activity.js';

export const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧', native: 'English' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺', native: 'Русский' },
  { code: 'de', name: 'German', flag: '🇩🇪', native: 'Deutsch' },
  { code: 'fr', name: 'French', flag: '🇫🇷', native: 'Français' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸', native: 'Español' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷', native: '한국어' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵', native: '日本語' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳', native: '中文' },
  { code: 'tr', name: 'Turkish', flag: '🇹🇷', native: 'Türkçe' },
];

export const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const validObjectId = (id) => mongoose.isValidObjectId(id);

export const getLanguages = asyncHandler(async (_req, res) => {
  sendSuccess(res, { languages: LANGUAGES, levels });
});

export const getProgress = asyncHandler(async (req, res) => {
  const progress = await LanguageProgress.find({ user: req.user._id }).sort({ updatedAt: -1 });
  sendSuccess(res, { progress });
});

export const upsertProgress = asyncHandler(async (req, res) => {
  const { language, level } = req.body;
  const update = {};
  if (level) update.level = level;
  const progress = await LanguageProgress.findOneAndUpdate(
    { user: req.user._id, language },
    { $set: update, $setOnInsert: { user: req.user._id, language } },
    { new: true, upsert: true, runValidators: true }
  );
  sendSuccess(res, { progress });
});

export const getLessons = asyncHandler(async (req, res) => {
  const query = { $or: [{ user: req.user._id }, { isSystem: true }] };
  if (req.query.language) query.language = req.query.language;
  if (req.query.level) query.level = req.query.level;
  const lessons = await LanguageLesson.find(query).sort({ createdAt: -1 }).limit(100);
  sendSuccess(res, { lessons });
});

export const generateDailyLesson = asyncHandler(async (req, res) => {
  const { language, level, topic } = req.body;
  const ai = await generateLesson({ language, level, topic });
  const d = ai.data || {};
  const lesson = await LanguageLesson.create({
    user: req.user._id,
    language,
    level,
    topic,
    title: d.title || `${topic} — ${level}`,
    content: d.content || '',
    vocabulary: Array.isArray(d.vocabulary) ? d.vocabulary : [],
    exercises: Array.isArray(d.exercises) ? d.exercises : [],
  });
  await logActivity({ user: req.user, action: 'lesson_generated', category: 'ai', details: { language, level, topic } });
  sendSuccess(res, { lesson }, 'Daily lesson generated.', 201);
});

export const completeLesson = asyncHandler(async (req, res) => {
  if (!validObjectId(req.params.id)) throw new AppError('Invalid lesson ID.', 400);
  const lesson = await LanguageLesson.findOne({ _id: req.params.id, user: req.user._id });
  if (!lesson) throw new AppError('Lesson not found.', 404);
  lesson.completed = true;
  await lesson.save();
  await LanguageProgress.findOneAndUpdate(
    { user: req.user._id, language: lesson.language },
    { $inc: { lessonsCompleted: 1, xp: 15 }, $setOnInsert: { user: req.user._id, language: lesson.language } },
    { upsert: true, new: true }
  );
  sendSuccess(res, { lesson }, 'Lesson completed. +15 XP');
});

export const check = asyncHandler(async (req, res) => {
  const { text, language, type } = req.body;
  const result = await checkText({ text, language, type });
  const d = result.data || {};

  if (type === 'grammar' || type === 'writing') {
    await SpeakingSession.create({
      user: req.user._id,
      language,
      topic: type,
      userText: text,
      feedback: d.explanation || '',
      score: Number(d.score) || 0,
      correctedText: d.correctedText || '',
    });
  }
  await logActivity({ user: req.user, action: `academy_${type}_check`, category: 'ai', details: { language, score: d.score } });
  sendSuccess(res, { feedback: d, usage: { totalTokens: result.totalTokens } });
});

export const speaking = asyncHandler(async (req, res) => {
  const { language, topic, text, durationSeconds } = req.body;
  const ai = await voiceAssistant({ text, language, mode: 'speaking' });
  const score = Math.min(100, Math.max(40, Math.round(70 + (text.split(/\s+/).length / 3))));
  const session = await SpeakingSession.create({
    user: req.user._id,
    language,
    topic,
    userText: text,
    feedback: ai.text,
    score,
  });
  await LanguageProgress.findOneAndUpdate(
    { user: req.user._id, language },
    { $inc: { speakingMinutes: Math.max(1, Math.round(durationSeconds / 60)), xp: 5 }, $setOnInsert: { user: req.user._id, language } },
    { upsert: true, new: true }
  );
  await logActivity({ user: req.user, action: 'speaking_session', category: 'ai', details: { language, topic } });
  sendSuccess(res, { session, usage: { totalTokens: ai.totalTokens } }, 'Speaking practice evaluated.', 201);
});

export const getSpeakingSessions = asyncHandler(async (req, res) => {
  const sessions = await SpeakingSession.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  sendSuccess(res, { sessions });
});

export const getVocabulary = asyncHandler(async (req, res) => {
  const query = { user: req.user._id };
  if (req.query.language) query.language = req.query.language;
  const words = await Vocabulary.find(query).sort({ createdAt: -1 }).limit(300);
  sendSuccess(res, { words });
});

export const addVocabulary = asyncHandler(async (req, res) => {
  const word = await Vocabulary.create({ ...req.body, user: req.user._id });
  await LanguageProgress.findOneAndUpdate(
    { user: req.user._id, language: word.language },
    { $inc: { wordsLearned: 1 }, $setOnInsert: { user: req.user._id, language: word.language } },
    { upsert: true, new: true }
  );
  sendSuccess(res, { word }, 'Word added to vocabulary.', 201);
});

export const reviewVocabulary = asyncHandler(async (req, res) => {
  if (!validObjectId(req.params.id)) throw new AppError('Invalid word ID.', 400);
  const word = await Vocabulary.findOne({ _id: req.params.id, user: req.user._id });
  if (!word) throw new AppError('Word not found.', 404);
  const known = req.body.known === true;
  word.mastery = known ? Math.min(5, word.mastery + 1) : Math.max(0, word.mastery - 1);
  word.nextReviewAt = new Date(Date.now() + (known ? 86400000 * (word.mastery + 1) : 3600000));
  await word.save();
  sendSuccess(res, { word });
});

export const removeVocabulary = asyncHandler(async (req, res) => {
  if (!validObjectId(req.params.id)) throw new AppError('Invalid word ID.', 400);
  const word = await Vocabulary.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!word) throw new AppError('Word not found.', 404);
  sendSuccess(res, {}, 'Word removed.');
});

export const stats = asyncHandler(async (req, res) => {
  const [progress, lessons, words, sessions] = await Promise.all([
    LanguageProgress.find({ user: req.user._id }),
    LanguageLesson.countDocuments({ user: req.user._id, completed: true }),
    Vocabulary.countDocuments({ user: req.user._id }),
    SpeakingSession.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20),
  ]);
  const averageScore = sessions.length
    ? Math.round(sessions.reduce((sum, s) => sum + (s.score || 0), 0) / sessions.length)
    : 0;
  sendSuccess(res, {
    stats: {
      languages: progress.length,
      lessonsCompleted: lessons,
      wordsLearned: words,
      speakingSessions: sessions.length,
      averageScore,
      totalXp: progress.reduce((sum, p) => sum + (p.xp || 0), 0),
    },
    progress,
  });
});

export const transcribe = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please upload an audio recording.', 400);
  const text = await transcribeAudio({ buffer: req.file.buffer, mimeType: req.file.mimetype });
  sendSuccess(res, { text });
});
