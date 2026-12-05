import { Router } from 'express';
import {
  getOfficerComplaints,
  getOfficerDashboard,
} from '../controllers/officerController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.use(authenticate, authorizeRoles('officer', 'admin'));

router.get('/complaints', asyncHandler(getOfficerComplaints));
router.get('/dashboard', asyncHandler(getOfficerDashboard));

export default router;
