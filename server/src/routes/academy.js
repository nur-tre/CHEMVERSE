import { Router } from 'express';
import * as controller from '../controllers/academyController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { uploadAudio, requireAudio } from '../middleware/upload.js';

const router = Router();

router.get('/languages', controller.getLanguages);
router.use(protect);

router.get('/progress', controller.getProgress);
router.put('/progress', validate(schema.progressSchema), controller.upsertProgress);
router.get('/lessons', controller.getLessons);
router.post('/lessons/generate', validate(schema.lessonGenerateSchema), controller.generateDailyLesson);
router.post('/lessons/:id/complete', controller.completeLesson);
router.post('/check', validate(schema.academyCheckSchema), controller.check);
router.post('/speaking', validate(schema.speakingSchema), controller.speaking);
router.get('/speaking', controller.getSpeakingSessions);
router.get('/vocabulary', controller.getVocabulary);
router.post('/vocabulary', validate(schema.vocabularySchema), controller.addVocabulary);
router.patch('/vocabulary/:id', controller.reviewVocabulary);
router.delete('/vocabulary/:id', controller.removeVocabulary);
router.get('/stats', controller.stats);
router.post('/transcribe', uploadAudio, requireAudio, controller.transcribe);

export default router;
