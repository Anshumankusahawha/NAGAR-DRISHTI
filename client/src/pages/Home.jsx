import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Eye,
  FileSearch,
  Layers,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trash2,
  Droplets,
  Lightbulb,
  AlertTriangle,
  Waves,
  Construction,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import DemoBanner from '../components/common/DemoBanner';
import StatsCard from '../components/common/StatsCard';
import { publicApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ISSUE_CARDS = [
  { key: 'garbage', title: 'Garbage Accumulation', desc: 'Overflowing bins, roadside waste & market sanitation.', icon: Trash2, dept: 'Sanitation Dept' },
  { key: 'pothole', title: 'Potholes & Damaged Roads', desc: 'Carriageway craters, broken edges & traffic hazards.', icon: Construction, dept: 'Road Maintenance' },
  { key: 'water_leakage', title: 'Water Leakage', desc: 'Ruptured drinking water mains & leaking standposts.', icon: Droplets, dept: 'Water Supply' },
  { key: 'streetlight', title: 'Broken Streetlights', desc: 'Dark stretches, flickering poles & feeder outages.', icon: Lightbulb, dept: 'Electrical Dept' },
  { key: 'open_manhole', title: 'Open Manholes', desc: 'Missing chamber slabs posing urgent public danger.', icon: AlertTriangle, dept: 'Sewerage Dept' },
  { key: 'waterlogging', title: 'Drainage & Waterlogging', desc: 'Choked storm drains & flooded street crossings.', icon: Waves, dept: 'Drainage Dept' },
];

const WORKFLOW_STEPS = [
  { step: '01', title: 'Citizen Report', desc: 'Upload a photo, drop a map pin, or write in Hindi/English.' },
  { step: '02', title: 'AI Triage & Routing', desc: 'Vision & text AI classifies category, severity, and routes to the right department.' },
  { step: '03', title: 'Duplicate Check', desc: 'Geo-spatial & text matching links nearby reports instead of creating clutter.' },
  { step: '04', title: 'Officer Field Action', desc: 'Municipal officers accept, update progress, and upload resolution photos.' },
  { step: '05', title: 'AI & Citizen Verification', desc: 'Before/after comparison assists verification; citizen confirms closure.' },
];

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    publicApi
      .getStats()
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  const summary = stats?.summary || {
    totalComplaints: 22,
    resolvedComplaints: 11,
    activeComplaints: 11,
    averageResolutionHours: 24.5,
  };

  const explorePath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'officer'
      ? '/officer'
      : user
      ? '/dashboard'
      : '/map';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <DemoBanner />
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-navy-800 px-3.5 py-1 text-xs font-medium text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              Varanasi Civic Demo · Synthetic Data Preview
            </div>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              From Civic Complaints to{' '}
              <span className="text-sky-400">Verified Action</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              NAGAR DRISHTI turns citizen reports into structured municipal workflows—combining
              bilingual AI triage, geo-duplicate detection, department routing, and human-verified
              resolution accountability.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 rounded-xl bg-civic-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-civic-500"
              >
                Report a Civic Issue
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={explorePath}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-navy-800 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-sky-400 hover:bg-navy-700"
              >
                <MapPin className="h-4 w-4 text-sky-400" />
                Explore City Dashboard
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-navy-700 bg-navy-800/80 p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-navy-700 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Live Varanasi Demo Snapshot
                </span>
                <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  DEMO DATA
                </span>
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-navy-900/90 p-3.5">
                  <span className="text-slate-300">Total Demo Incidents</span>
                  <span className="font-display text-xl font-bold text-white">
                    {summary.totalComplaints}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-navy-900/90 p-3.5">
                  <span className="text-slate-300">Resolved &amp; Verified</span>
                  <span className="font-display text-xl font-bold text-emerald-400">
                    {summary.resolvedComplaints}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-navy-900/90 p-3.5">
                  <span className="text-slate-300">Active Field Queue</span>
                  <span className="font-display text-xl font-bold text-amber-300">
                    {summary.activeComplaints}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-navy-900/90 p-3.5">
                  <span className="text-slate-300">Avg Resolution Time</span>
                  <span className="font-display text-xl font-bold text-sky-300">
                    {summary.averageResolutionHours} hrs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Civic Statistics Bar */}
      <section className="mx-auto -mt-6 w-full max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Reported (Demo)"
            value={summary.totalComplaints}
            subtitle="Synthetic Varanasi incidents"
            icon={Layers}
            accent="navy"
          />
          <StatsCard
            title="Resolved Incidents"
            value={summary.resolvedComplaints}
            subtitle="With evidence & verification"
            icon={CheckCircle2}
            accent="emerald"
          />
          <StatsCard
            title="Active Incidents"
            value={summary.activeComplaints}
            subtitle="Assigned or awaiting triage"
            icon={MapPin}
            accent="amber"
          />
          <StatsCard
            title="Avg Resolution Time"
            value={`${summary.averageResolutionHours}h`}
            subtitle="Calculated from demo DB logs"
            icon={Eye}
            accent="blue"
          />
        </div>
        <p className="mt-2 text-right text-[11px] text-slate-500">
          * Figures above are computed from synthetic demonstration records for Varanasi and are not official municipal statistics.
        </p>
      </section>

      {/* Civic Issues Categories */}
      <section id="civic-issues" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
            Civic Issues Covered
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every category maps automatically to a specialized municipal department while allowing
            human officers to adjust routing and priority.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ISSUE_CARDS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-civic-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-civic-50 text-civic-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    {item.dept}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-navy-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
              How NAGAR DRISHTI Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              End-to-end accountability from citizen submission to verified closure.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-5">
            {WORKFLOW_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-xl border border-slate-200 bg-slate-50 p-5"
              >
                <span className="font-mono text-xs font-bold text-civic-600">
                  STEP {s.step}
                </span>
                <h3 className="mt-2 font-display text-sm font-bold text-navy-900">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI-Powered Features & Privacy */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-lg bg-civic-50 px-3 py-1 text-xs font-semibold text-civic-700">
            <Brain className="h-4 w-4" /> AI Civic Intelligence
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-navy-900">
            Practical AI That Assists Humans—Never Replaces Them
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <FileSearch className="mt-0.5 h-4 w-4 shrink-0 text-civic-600" />
              <span>
                <strong>Multilingual Triage:</strong> Analyzes photos alongside English or Hindi
                descriptions to pre-fill category, title, and suggested department.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-civic-600" />
              <span>
                <strong>Duplicate Consolidation:</strong> Alerts citizens when a nearby complaint
                already exists so communities can support one incident.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-600" />
              <span>
                <strong>Resolution Verification Aid:</strong> Compares before/after photos and
                always requires human officer &amp; citizen confirmation.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-navy-900 p-7 text-white shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-3 py-1 text-xs font-semibold text-sky-300">
            <ShieldCheck className="h-4 w-4" /> Privacy &amp; Transparency
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-white">
            Built for Responsible Public Governance
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <span>
                <strong>Private Complaint Isolation:</strong> Citizens can only view their own
                full complaint records; public maps anonymize personal data.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <span>
                <strong>No Surveillance or Accusations:</strong> AI never identifies individuals in
                photos or assigns blame to citizens.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <span>
                <strong>Immutable Audit Logs:</strong> Every assignment, status update, and
                reopen action is recorded for administrative oversight.
              </span>
            </li>
          </ul>
        </div>
      </section>

      <Footer />
    </div>
  );
}
