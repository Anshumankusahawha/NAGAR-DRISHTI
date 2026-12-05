import { Router } from 'express';
import {
  analyzeComplaint,
  chatAssistant,
  detectDuplicates,
  verifyResolution,
} from '../controllers/aiController.js';
import { authenticate, authorizeRoles, optionalAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { uploadImage } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import {
  analyzeComplaintSchema,
  chatSchema,
  detectDuplicatesSchema,
} from '../validators/aiValidator.js';

const router = Router();

router.post(
  '/analyze-complaint',
  optionalAuth,
  uploadImage.single('image'),
  validateBody(analyzeComplaintSchema),
  asyncHandler(analyzeComplaint)
);

router.post(
  '/detect-duplicates',
  optionalAuth,
  validateBody(detectDuplicatesSchema),
  asyncHandler(detectDuplicates)
);

router.post(
  '/verify-resolution',
  authenticate,
  authorizeRoles('officer', 'admin'),
  uploadImage.single('image'),
  asyncHandler(verifyResolution)
);

router.post(
  '/chat',
  optionalAuth,
  validateBody(chatSchema),
  asyncHandler(chatAssistant)
);

export default router;
