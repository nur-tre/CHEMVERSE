import { Router } from 'express';
import * as controller from '../controllers/quizController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.post('/generate', validate(schema.quizSchema), controller.generate);
router.get('/', controller.list);
router.get('/results', controller.results);
router.get('/:id', controller.getOne);
router.post('/:id/submit', validate(schema.quizSubmitSchema), controller.submit);
router.delete('/:id', controller.remove);

export default router;
