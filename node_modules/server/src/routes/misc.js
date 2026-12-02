import { Router } from 'express';
import * as aiController from '../controllers/aiController.js';
import * as userController from '../controllers/userController.js';
import * as progressController from '../controllers/progressController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/status', aiController.status);
router.get('/progress', protect, progressController.overview);
router.patch('/users/me', protect, validate(schema.profileUpdateSchema), userController.updateProfile);
router.post('/users/change-password', protect, validate(schema.changePasswordSchema), userController.changePassword);
router.post('/ai/voice', protect, validate(schema.voiceSchema), aiController.voice);

export default router;
