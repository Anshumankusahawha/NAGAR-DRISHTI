import { AppError } from '../utils/AppError.js';
import {
  createAuditLog,
  createDepartment,
  findDepartmentById,
  listAuditLogs,
  listComplaints,
  listDepartments,
  listUsers,
  resetDemoStore,
  updateDepartmentById,
  updateUserById,
} from '../services/store/dataStore.js';
import { calculateDashboardMetrics } from '../services/complaint/metricsService.js';
import { enrichComplaintsForRole } from '../services/complaint/complaintService.js';
import { ROLES } from '../utils/constants.js';

export async function getAdminDashboard(req, res) {
  const [metrics, { items: recent }, departments, users] = await Promise.all([
    calculateDashboardMetrics(),
    listComplaints({}, { page: 1, limit: 25 }),
    listDepartments(false),
    listUsers({}),
  ]);

  const enrichedComplaints = await enrichComplaintsForRole(recent, 'admin');
  const officers = users.filter((u) => u.role === 'officer');

  res.json({
    success: true,
    data: {
      metrics,
      recentComplaints: enrichedComplaints,
      departments,
      officers,
    },
  });
}

export async function getAdminUsers(req, res) {
  const filter = {};
  if (req.query.role && ROLES.includes(req.query.role)) {
    filter.role = req.query.role;
  }
  const users = await listUsers(filter);
  res.json({
    success: true,
    data: { users },
  });
}

export async function updateAdminUser(req, res) {
  const { role, departmentId, isActive, area } = req.body || {};
  const updates = {};
  if (role && ROLES.includes(role)) updates.role = role;
  if (departmentId !== undefined) updates.departmentId = departmentId || null;
  if (typeof isActive === 'boolean') updates.isActive = isActive;
  if (area !== undefined) updates.area = String(area);

  const updated = await updateUserById(req.params.id, updates);
  if (!updated) {
    throw new AppError('User not found.', 404, 'NOT_FOUND');
  }

  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'ADMIN_USER_UPDATED',
    entityType: 'User',
    entityId: updated._id,
    metadata: updates,
  });

  res.json({
    success: true,
    data: { user: updated },
  });
}

export async function getAdminDepartments(req, res) {
  const departments = await listDepartments(false);
  res.json({
    success: true,
    data: { departments },
  });
}

export async function createAdminDepartment(req, res) {
  const dept = await createDepartment(req.validatedBody);
  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'DEPARTMENT_CREATED',
    entityType: 'Department',
    entityId: dept._id,
    metadata: { name: dept.name },
  });
  res.status(201).json({
    success: true,
    data: { department: dept },
  });
}

export async function updateAdminDepartment(req, res) {
  const existing = await findDepartmentById(req.params.id);
  if (!existing) {
    throw new AppError('Department not found.', 404, 'NOT_FOUND');
  }
  const updated = await updateDepartmentById(req.params.id, req.validatedBody);
  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'DEPARTMENT_UPDATED',
    entityType: 'Department',
    entityId: updated._id,
    metadata: req.validatedBody,
  });
  res.json({
    success: true,
    data: { department: updated },
  });
}

export async function getAdminAuditLogs(req, res) {
  const limit = Math.min(200, Number(req.query.limit) || 80);
  const logs = await listAuditLogs(limit);
  res.json({
    success: true,
    data: { logs },
  });
}

export async function resetDemoData(req, res) {
  const result = await resetDemoStore();
  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'DEMO_DATA_RESET',
    entityType: 'System',
    entityId: 'demo-seed',
    metadata: result,
  });
  res.json({
    success: true,
    message: 'Demo dataset has been reset to initial Varanasi baseline.',
    data: result,
  });
}
