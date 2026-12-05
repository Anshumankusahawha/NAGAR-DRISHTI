import { Router } from 'express';
import {
  getPublicDepartments,
  getPublicMapComplaints,
  getPublicStats,
  getSystemStatus,
  resetDemoPublic,
} from '../controllers/publicController.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

router.get('/stats', asyncHandler(getPublicStats));
router.get('/complaints/map', asyncHandler(getPublicMapComplaints));
router.get('/departments', asyncHandler(getPublicDepartments));
router.get('/status', asyncHandler(getSystemStatus));
router.post('/reset-demo', asyncHandler(resetDemoPublic));

export default router;
