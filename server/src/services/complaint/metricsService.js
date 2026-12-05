import {
  listComplaints,
  listDepartments,
  listUsers,
} from '../store/dataStore.js';
import { CATEGORY_LABELS } from '../../utils/constants.js';

export async function calculateDashboardMetrics({ officerId = null } = {}) {
  const filter = officerId ? { assignedOfficerId: officerId } : {};
  const [{ items: complaints }, departments, officers] = await Promise.all([
    listComplaints(filter, { page: 1, limit: 500 }),
    listDepartments(false),
    listUsers({ role: 'officer' }),
  ]);

  const now = Date.now();
  const totalComplaints = complaints.length;
  const resolvedStatuses = new Set(['resolved', 'verified']);
  const resolvedComplaints = complaints.filter((c) =>
    resolvedStatuses.has(c.status)
  );
  const verifiedComplaints = complaints.filter((c) => c.status === 'verified');
  const activeComplaints = complaints.filter(
    (c) => !resolvedStatuses.has(c.status)
  );
  const overdueComplaints = activeComplaints.filter(
    (c) => c.dueAt && new Date(c.dueAt).getTime() < now
  );

  // Average resolution time in hours (computed from actual DB timestamps)
  let totalResHours = 0;
  let resCount = 0;
  for (const c of resolvedComplaints) {
    const resolvedAt = c.resolutionEvidence?.resolvedAt || c.updatedAt;
    if (resolvedAt && c.createdAt) {
      const diffHours =
        (new Date(resolvedAt).getTime() - new Date(c.createdAt).getTime()) /
        (1000 * 3600);
      if (diffHours >= 0) {
        totalResHours += diffHours;
        resCount += 1;
      }
    }
  }

  const averageResolutionHours =
    resCount > 0 ? Number((totalResHours / resCount).toFixed(1)) : 0;
  const resolutionRate =
    totalComplaints > 0
      ? Number(((resolvedComplaints.length / totalComplaints) * 100).toFixed(1))
      : 0;

  // Category distribution
  const catMap = {};
  for (const c of complaints) {
    catMap[c.category] = (catMap[c.category] || 0) + 1;
  }
  const categoryDistribution = Object.entries(catMap).map(([category, count]) => ({
    category,
    label: CATEGORY_LABELS[category] || category,
    count,
  }));

  // Status distribution
  const statusMap = {};
  for (const c of complaints) {
    statusMap[c.status] = (statusMap[c.status] || 0) + 1;
  }

  // Area distribution
  const areaMap = {};
  for (const c of complaints) {
    const area = c.location?.area || 'Varanasi';
    areaMap[area] = (areaMap[area] || 0) + 1;
  }
  const areaDistribution = Object.entries(areaMap)
    .map(([area, count]) => ({ area, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Department performance
  const departmentPerformance = departments.map((dept) => {
    const deptComplaints = complaints.filter(
      (c) => String(c.departmentId) === String(dept._id)
    );
    const deptResolved = deptComplaints.filter((c) =>
      resolvedStatuses.has(c.status)
    );
    return {
      departmentId: dept._id,
      name: dept.name,
      code: dept.code,
      total: deptComplaints.length,
      resolved: deptResolved.length,
      active: deptComplaints.length - deptResolved.length,
      resolutionRate:
        deptComplaints.length > 0
          ? Math.round((deptResolved.length / deptComplaints.length) * 100)
          : 0,
    };
  });

  // Trends by day (last 7 days based on createdAt)
  const dayBuckets = {};
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now - i * 24 * 3600 * 1000);
    const key = d.toISOString().slice(0, 10);
    dayBuckets[key] = { date: key, reported: 0, resolved: 0 };
  }
  for (const c of complaints) {
    const createdKey = new Date(c.createdAt).toISOString().slice(0, 10);
    if (dayBuckets[createdKey]) dayBuckets[createdKey].reported += 1;
    if (resolvedStatuses.has(c.status)) {
      const resDate = c.resolutionEvidence?.resolvedAt || c.updatedAt;
      const resKey = new Date(resDate).toISOString().slice(0, 10);
      if (dayBuckets[resKey]) dayBuckets[resKey].resolved += 1;
    }
  }
  const complaintTrends = Object.values(dayBuckets);

  // High priority active complaints
  const highPriorityComplaints = activeComplaints
    .filter((c) => ['critical', 'high'].includes(c.severity))
    .slice(0, 8)
    .map((c) => ({
      _id: c._id,
      complaintId: c.complaintId,
      title: c.title,
      category: c.category,
      severity: c.severity,
      status: c.status,
      area: c.location?.area || 'Varanasi',
      createdAt: c.createdAt,
      dueAt: c.dueAt,
    }));

  return {
    summary: {
      totalComplaints,
      activeComplaints: activeComplaints.length,
      resolvedComplaints: resolvedComplaints.length,
      verifiedComplaints: verifiedComplaints.length,
      overdueComplaints: overdueComplaints.length,
      newComplaints: complaints.filter((c) =>
        ['reported', 'ai_analyzed'].includes(c.status)
      ).length,
      assignedComplaints: complaints.filter((c) => c.status === 'assigned').length,
      inProgressComplaints: complaints.filter((c) => c.status === 'in_progress')
        .length,
      resolutionRate,
      averageResolutionHours,
      totalOfficers: officers.length,
      totalDepartments: departments.length,
    },
    statusDistribution: statusMap,
    categoryDistribution,
    areaDistribution,
    departmentPerformance,
    complaintTrends,
    highPriorityComplaints,
  };
}
