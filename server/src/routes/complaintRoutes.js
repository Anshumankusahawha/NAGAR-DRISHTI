import { Router } from 'express';
import {
  addComplaintEvidence,
  assignComplaint,
  createNewComplaint,
  getComplaintById,
  getComplaints,
  reopenComplaint,
  submitCitizenFeedback,
  supportExistingComplaint,
  updateComplaint,
  updateComplaintStatus,
} from '../controllers/complaintController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { uploadImage } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import {
  assignSchema,
  createComplaintSchema,
  feedbackSchema,
  reopenSchema,
  statusUpdateSchema,
  updateComplaintSchema,
} from '../validators/complaintValidator.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  uploadImage.array('images', 4),
  validateBody(createComplaintSchema),
  asyncHandler(createNewComplaint)
);

router.get('/', asyncHandler(getComplaints));
router.get('/:id', asyncHandler(getComplaintById));

router.patch(
  '/:id',
  validateBody(updateComplaintSchema),
  asyncHandler(updateComplaint)
);

router.post(
  '/:id/evidence',
  uploadImage.array('images', 4),
  asyncHandler(addComplaintEvidence)
);

router.post(
  '/:id/feedback',
  validateBody(feedbackSchema),
  asyncHandler(submitCitizenFeedback)
);

router.post(
  '/:id/reopen',
  validateBody(reopenSchema),
  asyncHandler(reopenComplaint)
);

router.post(
  '/:id/assign',
  authorizeRoles('officer', 'admin'),
  validateBody(assignSchema),
  asyncHandler(assignComplaint)
);

router.post(
  '/:id/status',
  authorizeRoles('officer', 'admin'),
  validateBody(statusUpdateSchema),
  asyncHandler(updateComplaintStatus)
);

router.post('/:id/support', asyncHandler(supportExistingComplaint));

export default router;
