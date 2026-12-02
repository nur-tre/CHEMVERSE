import { Router } from 'express';
import * as controller from '../controllers/adminController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(protect, requireAdmin);

router.get('/stats', controller.stats);
router.get('/users', controller.listUsers);
router.patch('/users/:id/status', validate(schema.adminStatusSchema), controller.setUserStatus);
router.get('/activity', controller.activity);
router.get('/ai-usage', controller.aiUsage);
router.get('/subjects', controller.getSubjects);
router.post('/subjects', validate(schema.subjectSchema), controller.createSubject);
router.patch('/subjects/:id', controller.updateSubject);
router.delete('/subjects/:id', controller.deleteSubject);
router.get('/health', controller.health);
router.get('/registrations', controller.registrations);

export default router;
