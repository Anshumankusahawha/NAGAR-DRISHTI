import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  RotateCcw,
  Shield,
  Users,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatsCard from '../components/common/StatsCard';
import DashboardCharts from '../components/charts/DashboardCharts';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import LoadingState from '../components/common/LoadingState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { adminApi, complaintApi } from '../services/api';
import { useToast } from '../components/common/ToastProvider';
import { formatDateTime } from '../utils/formatters';

export default function AdminDashboard() {
  const toast = useToast();
  const [tab, setTab] = useState('overview'); // overview | complaints | departments | users | audit
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Assignment state
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignForm, setAssignForm] = useState({
    officerId: '',
    departmentId: '',
    severity: 'medium',
  });

  // New department modal/form
  const [deptForm, setDeptForm] = useState({
    name: '',
    code: '',
    description: '',
    slaHours: 24,
  });

  // Reset demo confirmation
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, usersRes, logsRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getUsers(),
        adminApi.getAuditLogs({ limit: 60 }),
      ]);
      setData(dashRes.data);
      setUsers(usersRes.data.users || []);
      setAuditLogs(logsRes.data.logs || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignTarget) return;
    try {
      await complaintApi.assign(assignTarget.complaintId, {
        officerId: assignForm.officerId || null,
        departmentId: assignForm.departmentId || undefined,
        severity: assignForm.severity,
      });
      toast.success(`Assignment updated for ${assignTarget.complaintId}.`);
      setAssignTarget(null);
      await loadAdminData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    if (!deptForm.name.trim()) return;
    try {
      await adminApi.createDepartment(deptForm);
      toast.success(`Department "${deptForm.name}" created.`);
      setDeptForm({ name: '', code: '', description: '', slaHours: 24 });
      await loadAdminData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRoleUpdate = async (userId, role, departmentId) => {
    try {
      await adminApi.updateUser(userId, { role, departmentId });
      toast.success('User permissions updated.');
      await loadAdminData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await adminApi.resetDemo();
      toast.success('Demo dataset reset to clean Varanasi baseline.');
      setResetDialogOpen(false);
      await loadAdminData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResetting(false);
    }
  };

  if (loading || !data) {
    return (
      <DashboardLayout title="Admin Command Center">
        <LoadingState rows={6} />
      </DashboardLayout>
    );
  }

  const summary = data.metrics.summary;
  const officers = data.officers || [];
  const departments = data.departments || [];
  const complaints = data.recentComplaints || [];
  const highPriority = data.metrics.highPriorityComplaints || [];

  const complaintColumns = [
    {
      key: 'complaintId',
      label: 'ID',
      render: (r) => (
        <Link
          to={`/complaints/${r.complaintId}`}
          className="font-mono text-xs font-bold text-civic-700 hover:underline"
        >
          {r.complaintId}
        </Link>
      ),
    },
    {
      key: 'title',
      label: 'Issue',
      render: (r) => (
        <div className="max-w-xs">
          <p className="truncate text-xs font-semibold text-navy-900">{r.title}</p>
          <p className="text-[11px] text-slate-500">{r.location?.area}</p>
        </div>
      ),
    },
    {
      key: 'severity',
      label: 'Priority',
      render: (r) => <PriorityBadge severity={r.severity} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'assignedOfficer',
      label: 'Officer / Dept',
      render: (r) => (
        <div className="text-xs">
          <p className="font-medium text-navy-900">
            {r.assignedOfficer?.name || 'Unassigned'}
          </p>
          <p className="text-slate-500">{r.department?.name || '—'}</p>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setAssignTarget(r);
            setAssignForm({
              officerId: r.assignedOfficerId || '',
              departmentId: r.departmentId || '',
              severity: r.severity || 'medium',
            });
          }}
          className="rounded-lg bg-navy-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-civic-600"
        >
          Assign
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Admin Command Center"
      subtitle="City-wide civic analytics, officer routing, department governance, and audit logs."
      actions={
        <button
          type="button"
          onClick={() => setResetDialogOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Dataset
        </button>
      }
    >
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatsCard
          title="Total Complaints"
          value={summary.totalComplaints}
          icon={Layers}
          accent="navy"
        />
        <StatsCard
          title="Active Queue"
          value={summary.activeComplaints}
          subtitle={`${summary.overdueComplaints} overdue`}
          icon={Clock}
          accent="amber"
        />
        <StatsCard
          title="Resolved & Verified"
          value={summary.resolvedComplaints}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatsCard
          title="Resolution Rate"
          value={`${summary.resolutionRate}%`}
          icon={BarChart3}
          accent="blue"
        />
        <StatsCard
          title="Avg Resolution"
          value={`${summary.averageResolutionHours}h`}
          subtitle="Computed from DB timestamps"
          icon={Clock}
          accent="blue"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'overview', label: 'Analytics & High Priority', icon: BarChart3 },
          { id: 'complaints', label: 'All Complaints & Assignment', icon: Layers },
          { id: 'departments', label: 'Departments', icon: Building2 },
          { id: 'users', label: 'Users & Officers', icon: Users },
          { id: 'audit', label: 'Audit Logs', icon: Shield },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'overview' && (
          <div className="space-y-6">
            <DashboardCharts metrics={data.metrics} />

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-display text-base font-bold text-navy-900">
                High &amp; Critical Priority Queue
              </h3>
              <div className="mt-3">
                <DataTable
                  rows={highPriority}
                  columns={[
                    {
                      key: 'complaintId',
                      label: 'ID',
                      render: (r) => (
                        <Link
                          to={`/complaints/${r.complaintId}`}
                          className="font-mono text-xs font-bold text-civic-700 hover:underline"
                        >
                          {r.complaintId}
                        </Link>
                      ),
                    },
                    { key: 'title', label: 'Title' },
                    { key: 'area', label: 'Area' },
                    {
                      key: 'severity',
                      label: 'Severity',
                      render: (r) => <PriorityBadge severity={r.severity} />,
                    },
                    {
                      key: 'status',
                      label: 'Status',
                      render: (r) => <StatusBadge status={r.status} />,
                    },
                  ]}
                />
              </div>
            </div>
          </div>
        )}

        {tab === 'complaints' && (
          <DataTable columns={complaintColumns} rows={complaints} />
        )}

        {tab === 'departments' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <DataTable
                rows={departments}
                columns={[
                  { key: 'code', label: 'Code' },
                  { key: 'name', label: 'Department Name' },
                  {
                    key: 'categories',
                    label: 'Mapped Categories',
                    render: (d) => (
                      <span className="text-xs text-slate-600">
                        {(d.categories || []).join(', ') || 'General'}
                      </span>
                    ),
                  },
                  {
                    key: 'slaHours',
                    label: 'SLA',
                    render: (d) => <span>{d.slaHours}h</span>,
                  },
                ]}
              />
            </div>

            <form
              onSubmit={handleCreateDepartment}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 lg:col-span-4"
            >
              <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-navy-900">
                <Plus className="h-4 w-4 text-civic-600" /> Add Department
              </h3>
              <input
                type="text"
                required
                value={deptForm.name}
                onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                placeholder="Department Name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={deptForm.code}
                onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                placeholder="Code (e.g. PRK)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={deptForm.slaHours}
                onChange={(e) =>
                  setDeptForm({ ...deptForm, slaHours: Number(e.target.value) })
                }
                placeholder="SLA Hours"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={deptForm.description}
                onChange={(e) =>
                  setDeptForm({ ...deptForm, description: e.target.value })
                }
                placeholder="Description"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-civic-600 py-2 text-xs font-semibold text-white hover:bg-civic-700"
              >
                Create Department
              </button>
            </form>
          </div>
        )}

        {tab === 'users' && (
          <DataTable
            rows={users}
            columns={[
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              {
                key: 'role',
                label: 'Role',
                render: (u) => (
                  <select
                    value={u.role}
                    onChange={(e) =>
                      handleRoleUpdate(u._id, e.target.value, u.departmentId)
                    }
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    <option value="citizen">citizen</option>
                    <option value="officer">officer</option>
                    <option value="admin">admin</option>
                  </select>
                ),
              },
              {
                key: 'departmentId',
                label: 'Officer Department',
                render: (u) =>
                  u.role === 'officer' ? (
                    <select
                      value={u.departmentId || ''}
                      onChange={(e) =>
                        handleRoleUpdate(u._id, u.role, e.target.value || null)
                      }
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {departments.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  ),
              },
              { key: 'area', label: 'Area' },
            ]}
          />
        )}

        {tab === 'audit' && (
          <DataTable
            rows={auditLogs}
            columns={[
              {
                key: 'timestamp',
                label: 'Time',
                render: (l) => (
                  <span className="whitespace-nowrap text-xs text-slate-500">
                    {formatDateTime(l.timestamp)}
                  </span>
                ),
              },
              {
                key: 'action',
                label: 'Action',
                render: (l) => (
                  <span className="font-mono text-xs font-semibold text-navy-900">
                    {l.action}
                  </span>
                ),
              },
              {
                key: 'actorName',
                label: 'Actor',
                render: (l) => (
                  <span className="text-xs">
                    {l.actorName} ({l.actorRole})
                  </span>
                ),
              },
              {
                key: 'entity',
                label: 'Entity',
                render: (l) => (
                  <span className="font-mono text-xs text-civic-700">
                    {l.entityType}: {l.entityId}
                  </span>
                ),
              },
            ]}
          />
        )}
      </div>

      {/* Assign Officer Modal */}
      {assignTarget && (
        <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleAssignSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-navy-900">
              Assign {assignTarget.complaintId}
            </h3>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Department
              </label>
              <select
                value={assignForm.departmentId}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, departmentId: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select department...</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Municipal Officer
              </label>
              <select
                value={assignForm.officerId}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, officerId: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Unassigned</option>
                {officers.map((o) => (
                  <option key={o._id} value={o._id}>
                    {o.name} ({o.area || 'Varanasi'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Priority Severity
              </label>
              <select
                value={assignForm.severity}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, severity: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignTarget(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-civic-600 px-5 py-2 text-xs font-semibold text-white hover:bg-civic-700"
              >
                Save Assignment
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={resetDialogOpen}
        title="Reset Varanasi Demo Dataset?"
        message="This will restore all 22 synthetic complaints, 6 departments, and demo accounts back to their clean initial state."
        confirmLabel="Reset Demo Data"
        loading={resetting}
        onCancel={() => setResetDialogOpen(false)}
        onConfirm={handleResetDemo}
      />
    </DashboardLayout>
  );
}
