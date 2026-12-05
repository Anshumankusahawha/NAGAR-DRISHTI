import { listComplaints, listDepartments } from '../services/store/dataStore.js';
import { enrichComplaintsForRole } from '../services/complaint/complaintService.js';
import { calculateDashboardMetrics } from '../services/complaint/metricsService.js';

export async function getOfficerComplaints(req, res) {
  const {
    category,
    area,
    status,
    severity,
    search,
    scope = 'all',
    overdueOnly,
    page = 1,
    limit = 30,
  } = req.query;

  const filters = {
    category: category || undefined,
    area: area || undefined,
    status: status || undefined,
    severity: severity || undefined,
    search: search || undefined,
    overdueOnly: overdueOnly === 'true',
  };

  if (scope === 'assigned') {
    filters.assignedOfficerId = req.user._id;
  } else if (scope === 'department' && req.user.departmentId) {
    filters.departmentId = req.user.departmentId;
  }

  const result = await listComplaints(filters, { page, limit });
  const enriched = await enrichComplaintsForRole(result.items, req.user.role);

  res.json({
    success: true,
    data: {
      complaints: enriched,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    },
  });
}

export async function getOfficerDashboard(req, res) {
  const [cityMetrics, myMetrics, departments] = await Promise.all([
    calculateDashboardMetrics(),
    calculateDashboardMetrics({ officerId: req.user._id }),
    listDepartments(true),
  ]);

  const { items: unassignedNew } = await listComplaints(
    { status: ['reported', 'ai_analyzed'] },
    { page: 1, limit: 20 }
  );
  const { items: myQueue } = await listComplaints(
    { assignedOfficerId: req.user._id },
    { page: 1, limit: 50 }
  );

  const [enrichedUnassigned, enrichedMine] = await Promise.all([
    enrichComplaintsForRole(unassignedNew, req.user.role),
    enrichComplaintsForRole(myQueue, req.user.role),
  ]);

  res.json({
    success: true,
    data: {
      officerSummary: myMetrics.summary,
      citySummary: cityMetrics.summary,
      assignedComplaints: enrichedMine,
      newUnassignedComplaints: enrichedUnassigned,
      departments,
    },
  });
}
