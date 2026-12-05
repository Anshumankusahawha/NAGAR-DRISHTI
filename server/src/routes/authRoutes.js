import { Router } from 'express';
import {
  getMe,
  getNotifications,
  login,
  logout,
  readNotification,
  register,
  updateMe,
} from '../controllers/authController.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/authValidator.js';

const router = Router();

router.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  asyncHandler(register)
);
router.post('/login', authLimiter, validateBody(loginSchema), asyncHandler(login));
router.post('/logout', optionalAuth, asyncHandler(logout));
router.get('/me', authenticate, asyncHandler(getMe));
router.patch(
  '/me',
  authenticate,
  validateBody(updateProfileSchema),
  asyncHandler(updateMe)
);
router.get('/notifications', authenticate, asyncHandler(getNotifications));
router.patch(
  '/notifications/:id/read',
  authenticate,
  asyncHandler(readNotification)
);

export default router;
