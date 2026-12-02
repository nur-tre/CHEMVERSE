import { Router } from 'express';
import * as controller from '../controllers/homeworkController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
router.use(protect);

router.post('/analyze', uploadImage, controller.analyze);
router.get('/', controller.list);
router.get('/:id', validate(schema.idParam, 'params'), controller.getOne);
router.patch('/:id', validate(schema.idParam, 'params'), validate(schema.homeworkUpdateSchema), controller.update);
router.delete('/:id', validate(schema.idParam, 'params'), controller.remove);

export default router;
