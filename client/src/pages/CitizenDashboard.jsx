import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  FileText,
  Clock,
  CheckCircle2,
  Bell,
  Search,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatsCard from '../components/common/StatsCard';
import ComplaintCard from '../components/complaints/ComplaintCard';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { complaintApi } from '../services/api';
import { CATEGORIES, STATUS_CONFIG } from '../utils/constants';
import { formatDateTime } from '../utils/formatters';

export default function CitizenDashboard() {
  const { user, notifications, markNotificationRead } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complaintApi.list({
        search: search || undefined,
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        page,
        limit: 6,
      });
      setComplaints(res.data.complaints || []);
      setPagination(res.data.pagination || { total: 0, totalPages: 1 });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, page]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const totalCount = pagination.total || complaints.length;
  const resolvedCount = complaints.filter((c) =>
    ['resolved', 'verified'].includes(c.status)
  ).length;
  const activeCount = complaints.filter(
    (c) => !['resolved', 'verified'].includes(c.status)
  ).length;

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Citizen'}`}
      subtitle="Track your submitted civic complaints, review officer updates, and verify resolutions."
      actions={
        <Link
          to="/report"
          className="inline-flex items-center gap-2 rounded-xl bg-civic-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-civic-700"
        >
          <PlusCircle className="h-4 w-4" />
          Report Civic Issue
        </Link>
      }
    >
      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          title="My Total Complaints"
          value={totalCount}
          subtitle="Private to your account"
          icon={FileText}
          accent="navy"
        />
        <StatsCard
          title="Active (Current Page)"
          value={activeCount}
          subtitle="Awaiting or under action"
          icon={Clock}
          accent="amber"
        />
        <StatsCard
          title="Resolved / Verified"
          value={resolvedCount}
          subtitle="Completed on current page"
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Complaints Column */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                placeholder="Search ID, title, or locality..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs outline-none focus:border-civic-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setPage(1);
                setCategoryFilter(e.target.value);
              }}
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
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="">All Statuses</option>
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <LoadingState rows={3} />
          ) : complaints.length === 0 ? (
            <EmptyState
              title="No complaints match your filters"
              description="Submit a new civic issue or clear your filters to see existing complaints."
              action={
                <Link
                  to="/report"
                  className="inline-flex items-center gap-2 rounded-xl bg-civic-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  <PlusCircle className="h-4 w-4" /> Report Issue
                </Link>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {complaints.map((c) => (
                  <ComplaintCard key={c.complaintId} complaint={c} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                  <span className="text-slate-600">
                    Page {page} of {pagination.totalPages} ({pagination.total} total)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Notifications & Profile Rail */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-navy-900">
                <Bell className="h-4 w-4 text-civic-600" /> Notifications
              </h3>
              <span className="text-xs text-slate-500">
                {notifications.filter((n) => !n.read).length} unread
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500">No notifications yet.</p>
              ) : (
                notifications.slice(0, 6).map((n) => (
                  <div
                    key={n._id}
                    className={`rounded-xl border p-3 text-xs ${
                      n.read
                        ? 'border-slate-100 bg-slate-50 text-slate-600'
                        : 'border-civic-200 bg-civic-50/70 text-navy-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{n.title}</p>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n._id)}
                          className="shrink-0 text-[11px] font-semibold text-civic-600 hover:underline"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                    <p className="mt-1 leading-relaxed">{n.message}</p>
                    <p className="mt-1.5 text-[10px] text-slate-400">
                      {formatDateTime(n.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm text-xs">
            <h3 className="font-display text-sm font-bold text-navy-900">
              Account Summary
            </h3>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between">
                <dt className="text-slate-500">Citizen</dt>
                <dd className="font-medium text-navy-900">{user?.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Language</dt>
                <dd className="font-medium uppercase text-navy-900">
                  {user?.preferredLanguage || 'en'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Privacy</dt>
                <dd className="font-medium text-emerald-700">Private Complaints</dd>
              </div>
            </dl>
            <Link
              to="/profile"
              className="mt-4 block rounded-lg border border-slate-300 py-2 text-center font-semibold text-slate-700 hover:bg-slate-50"
            >
              Edit Profile
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
