import { Router } from 'express';
import * as controller from '../controllers/libraryController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.get('/', protect, controller.list);
router.post('/', protect, requireAdmin, validate(schema.resourceSchema), controller.create);
router.post('/:id/download', protect, controller.incrementDownload);
router.delete('/:id', protect, requireAdmin, controller.remove);

export default router;
