import { Router } from 'express';
import auth from './auth.js';
import chat from './chat.js';
import homework from './homework.js';
import academy from './academy.js';
import quiz from './quiz.js';
import planner from './planner.js';
import notes from './notes.js';
import library from './library.js';
import notifications from './notifications.js';
import admin from './admin.js';
import misc from './misc.js';

const router = Router();

router.use('/auth', auth);
router.use('/chat', chat);
router.use('/homework', homework);
router.use('/academy', academy);
router.use('/quizzes', quiz);
router.use('/planner', planner);
router.use('/notes', notes);
router.use('/library', library);
router.use('/notifications', notifications);
router.use('/admin', admin);
router.use('/', misc);

export default router;
