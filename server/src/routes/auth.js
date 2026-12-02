import { Router } from 'express';
import * as controller from '../controllers/authController.js';
import * as schema from '../validators/schemas.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/register', validate(schema.registerSchema), controller.register);
router.post('/verify-email', validate(schema.verifyEmailSchema), controller.verifyEmail);
router.post('/resend-code', validate(schema.resendCodeSchema), controller.resendCode);
router.post('/login', validate(schema.loginSchema), controller.login);
router.post('/logout', protect, controller.logout);
router.get('/me', protect, controller.me);
router.get('/verify-status', controller.verifyStatus);
router.post('/forgot-password', validate(schema.forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', validate(schema.resetPasswordSchema), controller.resetPassword);

export default router;
