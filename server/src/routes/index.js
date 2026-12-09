import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import * as content from '../controllers/contentController.js';
import * as quiz from '../controllers/quizController.js';
import * as progress from '../controllers/progressController.js';
import * as ai from '../controllers/aiController.js';
import * as admin from '../controllers/adminController.js';
import * as user from '../controllers/userController.js';
import * as game from '../controllers/gameController.js';
import * as calc from '../controllers/calculatorController.js';
import * as cards from '../controllers/flashcardController.js';
import * as reminders from '../controllers/reminderController.js';
import * as notes from '../controllers/noteController.js';
import { protect, requireAdmin, validate } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import * as s from '../validators/schemas.js';

const r = Router();

// Public content & status
r.get('/status', ai.status);
r.get('/courses', content.courses);
r.get('/courses/:slug', content.course);
r.get('/topics/:slug', content.topic);
r.get('/quizzes', quiz.list);
r.get('/achievements', progress.achievements);

// Auth
r.post('/auth/register/email', validate(s.registerEmailSchema), auth.registerEmail);
r.post('/auth/register/phone', validate(s.registerPhoneSchema), auth.registerPhone);
r.post('/auth/verify', validate(s.verifyCodeSchema), auth.verify);
r.post('/auth/resend', validate(s.requestCodeSchema), auth.resend);
r.post('/auth/login', validate(s.loginSchema), auth.login);
r.post('/auth/google', validate(s.googleSchema), auth.googleSignIn);
r.post('/auth/refresh', validate(s.refreshSchema), auth.refresh);
r.post('/auth/forgot', validate(s.forgotSchema), auth.forgot);
r.post('/auth/reset', validate(s.resetSchema), auth.reset);
r.post('/auth/logout', protect, auth.logout);
r.get('/auth/me', protect, auth.me);

// Protected learning
r.post('/progress/:id/complete', protect, progress.completeTopic);
r.get('/progress', protect, progress.overview);
r.get('/leaderboard', progress.leaderboard);
r.get('/notifications', protect, progress.notifications);
r.patch('/notifications/:id/read', protect, progress.markRead);
r.get('/quiz/:id', protect, quiz.get);
r.post('/quiz/:id/submit', protect, validate(s.submitSchema), quiz.submit);
r.post('/quiz/generate', protect, validate(s.generateQuizSchema), quiz.generate);
r.get('/results', protect, quiz.results);

// AI tutor
r.get('/ai/conversations', protect, ai.conversations);
r.get('/ai/conversations/:id', protect, ai.conversation);
r.post('/ai/ask', protect, validate(s.chatSchema), ai.ask);
r.post('/ai/analyze', protect, uploadImage, ai.analyze);
r.post('/ai/regenerate/:id', protect, ai.regenerate);

// User
r.patch('/users/me', protect, validate(s.profileSchema), user.update);
r.post('/users/change-password', protect, user.changePassword);
r.post('/game/bonus', protect, game.bonus);
r.post('/calculator/save', protect, calc.save);
r.get('/calculator/history', protect, calc.history);
r.get('/flashcards', protect, cards.list);
r.post('/flashcards', protect, cards.create);
r.patch('/flashcards/:id/review', protect, cards.review);
r.get('/notes', protect, notes.list);
r.post('/notes', protect, notes.create);
r.patch('/notes/:id', protect, notes.update);
r.delete('/notes/:id', protect, notes.remove);
r.get('/reminders', protect, reminders.get);
r.put('/reminders', protect, reminders.set);
r.delete('/flashcards/:id', protect, cards.remove);

// Admin
const a = Router();
a.use(protect, requireAdmin);
a.get('/stats', admin.stats);
a.get('/users', admin.users);
a.patch('/users/:id/status', admin.setStatus);
a.get('/health', admin.health);
a.get('/content', admin.contentSummary);
a.post('/courses', validate(s.courseSchema), content.adminCreateCourse);
a.patch('/courses/:id', validate(s.courseUpdateSchema), content.adminUpdateCourse);
a.delete('/courses/:id', content.adminDeleteCourse);
a.post('/courses/:courseId/topics', validate(s.topicSchema), content.adminCreateTopic);
a.patch('/topics/:id', validate(s.topicSchema.partial()), content.adminUpdateTopic);
a.delete('/topics/:id', content.adminDeleteTopic);
a.post('/quizzes', validate(s.quizSchema), quiz.adminCreate);
a.post('/quizzes/:id/questions', validate(s.questionSchema), quiz.adminAddQuestion);
a.delete('/quizzes/:id', quiz.adminDelete);
a.get('/activity', progress.activity);
r.use('/admin', a);

export default r;
