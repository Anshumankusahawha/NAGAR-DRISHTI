import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, List, Map as MapIcon, Search } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import DemoBanner from '../components/common/DemoBanner';
import Footer from '../components/layout/Footer';
import MapView from '../components/map/MapView';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import LoadingState from '../components/common/LoadingState';
import { publicApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, STATUS_CONFIG, VARANASI_LOCALITIES } from '../utils/constants';

export default function CityMap() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'list'
  const [showHeatmap, setShowHeatmap] = useState(false);

  const [filters, setFilters] = useState({
    category: '',
    status: '',
    severity: '',
    area: '',
    search: '',
  });

  const loadMapData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await publicApi.getMapComplaints({
        category: filters.category || undefined,
        status: filters.status || undefined,
        severity: filters.severity || undefined,
        area: filters.area || undefined,
        search: filters.search || undefined,
      });
      setComplaints(res.data.complaints || []);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadMapData();
  }, [loadMapData]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <DemoBanner />
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Varanasi Live Civic Map (Demo)
            </h1>
            <p className="text-sm text-slate-600">
              Interactive OpenStreetMap view of anonymized civic incidents across Varanasi wards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHeatmap((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                showHeatmap
                  ? 'border-orange-300 bg-orange-50 text-orange-800'
                  : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              <Flame className="h-4 w-4" />
              {showHeatmap ? 'Hide Density Zones' : 'Show Density Zones'}
            </button>

            <div className="inline-flex rounded-xl border border-slate-300 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  viewMode === 'map'
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" /> Map
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  viewMode === 'list'
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <List className="h-3.5 w-3.5" /> List
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search Complaint ID / text..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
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
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">All Statuses</option>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>

          <select
            value={filters.severity}
            onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filters.area}
            onChange={(e) => setFilters({ ...filters, area: e.target.value })}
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

        <div className="mt-4">
          {loading ? (
            <LoadingState rows={4} />
          ) : viewMode === 'map' ? (
            <MapView
              complaints={complaints}
              showHeatmap={showHeatmap}
              heightClass="h-[560px]"
              canViewPrivateDetails={Boolean(user && user.role !== 'citizen')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {complaints.map((c) => (
                <div
                  key={c.complaintId}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-civic-700">
                      {c.complaintId}
                    </span>
                    <div className="flex gap-1.5">
                      <PriorityBadge severity={c.severity} />
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold text-navy-900">
                    {c.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {c.location?.area} · {c.departmentName}
                  </p>
                  {user && user.role !== 'citizen' && (
                    <Link
                      to={`/complaints/${c.complaintId}`}
                      className="mt-3 inline-block text-xs font-semibold text-civic-600 hover:underline"
                    >
                      Inspect Complaint →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
