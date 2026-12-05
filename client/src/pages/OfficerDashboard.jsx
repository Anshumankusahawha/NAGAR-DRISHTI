import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Search,
  Upload,
  Sparkles,
  X,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatsCard from '../components/common/StatsCard';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import DataTable from '../components/common/DataTable';
import ImageUploader from '../components/complaints/ImageUploader';
import LoadingState from '../components/common/LoadingState';
import { complaintApi, officerApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/ToastProvider';
import { CATEGORIES, STATUS_CONFIG, VARANASI_LOCALITIES } from '../utils/constants';
import { formatShortDate, isOverdueComplaint } from '../utils/formatters';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [dash, setDash] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [scope, setScope] = useState('all'); // all | assigned | overdue | new
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [search, setSearch] = useState('');

  // Action modal state
  const [selected, setSelected] = useState(null);
  const [statusForm, setStatusForm] = useState({
    status: 'in_progress',
    severity: 'medium',
    note: '',
    internalNote: '',
  });
  const [resolutionFiles, setResolutionFiles] = useState([]);
  const [submittingAction, setSubmittingAction] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, listRes] = await Promise.all([
        officerApi.getDashboard(),
        officerApi.getComplaints({
          scope: scope === 'assigned' ? 'assigned' : 'all',
          status:
            scope === 'new'
              ? 'ai_analyzed'
              : scope === 'resolved'
              ? 'resolved'
              : undefined,
          overdueOnly: scope === 'overdue' ? 'true' : undefined,
          category: category || undefined,
          area: area || undefined,
          search: search || undefined,
          limit: 50,
        }),
      ]);
      setDash(dashRes.data);
      setComplaints(listRes.data.complaints || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [scope, category, area, search, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openActionModal = (complaint) => {
    setSelected(complaint);
    setStatusForm({
      status:
        complaint.status === 'reported' || complaint.status === 'ai_analyzed'
          ? 'assigned'
          : complaint.status === 'assigned'
          ? 'in_progress'
          : complaint.status === 'in_progress'
          ? 'resolved'
          : complaint.status,
      severity: complaint.severity || 'medium',
      note: '',
      internalNote: '',
    });
    setResolutionFiles([]);
  };

  const handleAcceptComplaint = async (complaint) => {
    try {
      await complaintApi.assign(complaint.complaintId, {
        note: `Accepted by ${user.name}`,
      });
      toast.success(`Accepted ${complaint.complaintId}.`);
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveOfficerAction = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSubmittingAction(true);
    try {
      // 1. If resolution photo attached, upload evidence + run AI verification first
      if (resolutionFiles.length > 0) {
        const fd = new FormData();
        fd.append('kind', 'resolution');
        fd.append(
          'note',
          statusForm.note || 'Resolution photo uploaded by municipal officer'
        );
        resolutionFiles.forEach((f) => fd.append('images', f));
        const evRes = await complaintApi.addEvidence(selected.complaintId, fd);
        const verdict = evRes.data.verification?.verdict;
        if (verdict) {
          toast.info(`AI Verification Verdict: ${verdict.replace('_', ' ')}`);
        }
      }

      // 2. Update status / notes / severity
      await complaintApi.updateStatus(selected.complaintId, {
        status: statusForm.status,
        severity: statusForm.severity,
        note: statusForm.note,
        internalNote: statusForm.internalNote,
      });

      toast.success(`Updated ${selected.complaintId} successfully.`);
      setSelected(null);
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  const officerSummary = dash?.officerSummary || {};
  const citySummary = dash?.citySummary || {};

  const columns = [
    {
      key: 'complaintId',
      label: 'Complaint',
      render: (row) => (
        <div>
          <Link
            to={`/complaints/${row.complaintId}`}
            className="font-mono text-xs font-bold text-civic-700 hover:underline"
          >
            {row.complaintId}
          </Link>
          <p className="mt-0.5 max-w-xs truncate text-xs font-semibold text-navy-900">
            {row.title}
          </p>
        </div>
      ),
    },
    {
      key: 'area',
      label: 'Area / Dept',
      render: (row) => (
        <div className="text-xs">
          <p className="font-medium text-navy-900">{row.location?.area || 'Varanasi'}</p>
          <p className="text-slate-500">{row.department?.name || 'Pending'}</p>
        </div>
      ),
    },
    {
      key: 'severity',
      label: 'Priority',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <PriorityBadge severity={row.severity} />
          {isOverdueComplaint(row) && (
            <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
              OVERDUE
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'assignedOfficer',
      label: 'Officer',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {row.assignedOfficer?.name || 'Unassigned'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Reported',
      render: (row) => (
        <span className="text-xs text-slate-500">{formatShortDate(row.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => {
        const canModify =
          user?.role === 'admin' ||
          !row.assignedOfficerId ||
          String(row.assignedOfficerId) === String(user?._id);
        return (
          <div className="flex flex-wrap gap-1.5">
            {!row.assignedOfficerId && (
              <button
                type="button"
                onClick={() => handleAcceptComplaint(row)}
                className="rounded-lg bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800"
              >
                Accept
              </button>
            )}
            {canModify && (
              <button
                type="button"
                onClick={() => openActionModal(row)}
                className="rounded-lg border border-civic-300 bg-civic-50 px-2.5 py-1 text-[11px] font-semibold text-civic-700 hover:bg-civic-100"
              >
                Manage
              </button>
            )}
            <Link
              to={`/complaints/${row.complaintId}`}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
            >
              View
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <DashboardLayout
      title="Municipal Officer Desk"
      subtitle={`Logged in as ${user?.name} · Manage assigned complaints, field updates, and resolution evidence.`}
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="My Assigned Queue"
          value={officerSummary.totalComplaints ?? 0}
          subtitle="Complaints owned by you"
          icon={Briefcase}
          accent="blue"
        />
        <StatsCard
          title="My In-Progress"
          value={officerSummary.inProgressComplaints ?? 0}
          subtitle="Active field repairs"
          icon={Clock}
          accent="amber"
        />
        <StatsCard
          title="City Overdue"
          value={citySummary.overdueComplaints ?? 0}
          subtitle="Past SLA deadline"
          icon={AlertTriangle}
          accent="rose"
        />
        <StatsCard
          title="My Resolved"
          value={officerSummary.resolvedComplaints ?? 0}
          subtitle="Completed & verified"
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Queue Tabs & Filters */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Queue' },
              { id: 'assigned', label: 'My Assigned' },
              { id: 'new', label: 'New / AI Analyzed' },
              { id: 'overdue', label: 'Overdue' },
              { id: 'resolved', label: 'Resolved' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  scope === tab.id
                    ? 'bg-navy-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search complaint ID, title..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">All Varanasi Areas</option>
            {VARANASI_LOCALITIES.map((l) => (
              <option key={l.name} value={l.name}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingState rows={5} />
        ) : (
          <DataTable columns={columns} rows={complaints} />
        )}
      </div>

      {/* Officer Action Modal */}
      {selected && (
        <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-civic-700">
                  {selected.complaintId}
                </span>
                <h3 className="font-display text-lg font-bold text-navy-900">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOfficerAction} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Update Status
                  </label>
                  <select
                    value={statusForm.status}
                    onChange={(e) =>
                      setStatusForm({ ...statusForm, status: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {['assigned', 'in_progress', 'resolved'].map((s) => (
                      <option key={s} value={s}>
                        {STATUS_CONFIG[s]?.label || s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Officer Priority Override
                  </label>
                  <select
                    value={statusForm.severity}
                    onChange={(e) =>
                      setStatusForm({ ...statusForm, severity: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Citizen-Visible Update / Request Info
                </label>
                <textarea
                  rows={2}
                  value={statusForm.note}
                  onChange={(e) =>
                    setStatusForm({ ...statusForm, note: e.target.value })
                  }
                  placeholder="e.g. Field crew cleared garbage and sanitized the corner..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Internal Municipal Note (Hidden from Citizens)
                </label>
                <textarea
                  rows={2}
                  value={statusForm.internalNote}
                  onChange={(e) =>
                    setStatusForm({ ...statusForm, internalNote: e.target.value })
                  }
                  placeholder="Internal crew dispatch or material log..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-900">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  Upload Resolution Photo (Triggers AI Verification Aid)
                </div>
                <ImageUploader
                  files={resolutionFiles}
                  onChange={setResolutionFiles}
                  label="Drop resolution evidence photo"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="inline-flex items-center gap-2 rounded-xl bg-civic-600 px-5 py-2 text-xs font-semibold text-white hover:bg-civic-700 disabled:opacity-60"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {submittingAction ? 'Saving...' : 'Save Officer Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
