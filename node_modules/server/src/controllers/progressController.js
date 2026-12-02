import {
  Homework,
  Conversation,
  QuizResult,
  Note,
  StudyPlan,
  LanguageProgress,
  SpeakingSession,
  Vocabulary,
  LanguageLesson,
} from '../models/index.js';
import { asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';

export const overview = asyncHandler(async (req, res) => {
  const id = req.user._id;
  const [
    homeworkCount,
    conversationsCount,
    quizzesTaken,
    notesCount,
    plansCount,
    tasksDone,
    languageProgress,
    speakingCount,
    vocabularyCount,
    lessonsDone,
  ] = await Promise.all([
    Homework.countDocuments({ user: id }),
    Conversation.countDocuments({ user: id }),
    QuizResult.countDocuments({ user: id }),
    Note.countDocuments({ user: id }),
    StudyPlan.countDocuments({ user: id }),
    StudyPlan.countDocuments({ user: id, 'tasks.completed': true }),
    LanguageProgress.find({ user: id }),
    SpeakingSession.countDocuments({ user: id }),
    Vocabulary.countDocuments({ user: id }),
    LanguageLesson.countDocuments({ user: id, completed: true }),
  ]);

  const quizResults = await QuizResult.find({ user: id }).sort({ createdAt: -1 }).limit(10);
  const averageQuizScore = quizResults.length
    ? Math.round(quizResults.reduce((sum, r) => sum + r.percentage, 0) / quizResults.length)
    : 0;

  const activity = [];
  const push = (date, label, value) => {
    if (!date) return;
    const key = new Date(date).toISOString().slice(0, 10);
    const existing = activity.find((a) => a.date === key);
    if (existing) existing.count += 1;
    else activity.push({ date: key, count: 1, label });
  };
  quizResults.forEach((r) => push(r.createdAt, 'Quiz'));

  sendSuccess(res, {
    overview: {
      homeworkCount,
      conversationsCount,
      quizzesTaken,
      notesCount,
      plansCount,
      tasksDone,
      speakingCount,
      vocabularyCount,
      lessonsDone,
      averageQuizScore,
      xp: req.user.xp || 0,
      streak: req.user.streak || 0,
    },
    languages: languageProgress,
    activity: activity.slice(-14),
  });
});
