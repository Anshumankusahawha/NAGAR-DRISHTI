import { Router } from 'express';
import {
  createAdminDepartment,
  getAdminAuditLogs,
  getAdminDashboard,
  getAdminDepartments,
  getAdminUsers,
  resetDemoData,
  updateAdminDepartment,
  updateAdminUser,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateBody } from '../middleware/validate.js';
import {
  createDepartmentSchema,
  updateDepartmentSchema,
} from '../validators/adminValidator.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/dashboard', asyncHandler(getAdminDashboard));
router.get('/users', asyncHandler(getAdminUsers));
router.patch('/users/:id', asyncHandler(updateAdminUser));
router.get('/departments', asyncHandler(getAdminDepartments));
router.post(
  '/departments',
  validateBody(createDepartmentSchema),
  asyncHandler(createAdminDepartment)
);
router.patch(
  '/departments/:id',
  validateBody(updateDepartmentSchema),
  asyncHandler(updateAdminDepartment)
);
router.get('/audit-logs', asyncHandler(getAdminAuditLogs));
router.post('/reset-demo', asyncHandler(resetDemoData));

export default router;
