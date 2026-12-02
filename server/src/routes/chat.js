import { Router } from 'express';
import * as controller from '../controllers/chatController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/conversations', controller.listConversations);
router.post('/conversations', controller.createConversation);
router.get('/conversations/:id', controller.getConversation);
router.delete('/conversations/:id', controller.deleteConversation);
router.post('/message', validate(schema.chatSchema), controller.sendMessage);
router.post('/regenerate/:id', validate(schema.messageIdSchema, 'params'), controller.regenerate);
router.delete('/messages/:id', validate(schema.messageIdSchema, 'params'), controller.deleteMessage);

export default router;
