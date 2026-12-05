import { getDbState } from '../config/db.js';
import env from '../config/env.js';
import { getAiProviderStatus } from '../services/ai/provider.js';
import { calculateDashboardMetrics } from '../services/complaint/metricsService.js';
import { formatPublicMapComplaint } from '../services/complaint/complaintService.js';
import {
  listComplaints,
  listDepartments,
  resetDemoStore,
} from '../services/store/dataStore.js';
import { AppError } from '../utils/AppError.js';

export async function getPublicStats(req, res) {
  const metrics = await calculateDashboardMetrics();
  const dbState = getDbState();
  res.json({
    success: true,
    data: {
      isDemoData: dbState.mode === 'demo',
      disclaimer:
        'Metrics reflect synthetic demonstration incidents in Varanasi and are not official municipal statistics.',
      summary: metrics.summary,
      categoryDistribution: metrics.categoryDistribution,
      areaDistribution: metrics.areaDistribution,
    },
  });
}

export async function getPublicMapComplaints(req, res) {
  const { category, status, severity, area, search } = req.query;
  const [{ items }, departments] = await Promise.all([
    listComplaints(
      {
        category: category || undefined,
        status: status || undefined,
        severity: severity || undefined,
        area: area || undefined,
        search: search || undefined,
      },
      { page: 1, limit: 200 }
    ),
    listDepartments(false),
  ]);

  const deptMap = Object.fromEntries(departments.map((d) => [String(d._id), d]));
  const mapComplaints = items.map((c) => formatPublicMapComplaint(c, deptMap));

  res.json({
    success: true,
    data: {
      complaints: mapComplaints,
      total: mapComplaints.length,
    },
  });
}

export async function getPublicDepartments(req, res) {
  const departments = await listDepartments(true);
  res.json({
    success: true,
    data: { departments },
  });
}

export async function getSystemStatus(req, res) {
  const db = getDbState();
  const ai = getAiProviderStatus();
  res.json({
    success: true,
    data: {
      service: 'NAGAR DRISHTI API',
      city: 'Varanasi, Uttar Pradesh (Demo)',
      demoMode: db.mode === 'demo' || env.demoMode,
      database: db,
      ai,
    },
  });
}

export async function resetDemoPublic(req, res) {
  if (!env.demoMode && getDbState().mode !== 'demo') {
    throw new AppError(
      'Public demo reset is disabled when running outside Demo Mode.',
      403,
      'DEMO_RESET_DISABLED'
    );
  }
  const result = await resetDemoStore();
  res.json({
    success: true,
    message: 'Demo dataset reset to clean Varanasi baseline.',
    data: result,
  });
}
