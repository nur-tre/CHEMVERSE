import { Router } from 'express';
import * as controller from '../controllers/noteController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', controller.list);
router.post('/', validate(schema.noteSchema), controller.create);
router.patch('/:id', validate(schema.idParam, 'params'), validate(schema.noteUpdateSchema), controller.update);
router.delete('/:id', validate(schema.idParam, 'params'), controller.remove);

export default router;
