import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  AlertTriangle,
  ThumbsUp,
  CheckCircle2,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import ImageUploader from '../components/complaints/ImageUploader';
import LocationPicker from '../components/complaints/LocationPicker';
import AIAnalysisPanel from '../components/ai/AIAnalysisPanel';
import StatusBadge from '../components/common/StatusBadge';
import { aiApi, complaintApi } from '../services/api';
import { useToast } from '../components/common/ToastProvider';
import { CATEGORIES } from '../utils/constants';

export default function ReportIssue() {
  const navigate = useNavigate();
  const toast = useToast();

  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'garbage',
    severity: 'medium',
    area: 'Lanka',
    address: '',
    landmark: '',
    latitude: 25.2797,
    longitude: 82.9996,
    contactPreference: 'in_app',
    consentGiven: false,
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [routing, setRouting] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [supportingId, setSupportingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fillSampleHindiReport = () => {
    setForm((prev) => ({
      ...prev,
      title: '',
      description:
        'लंका गेट के पास सड़क किनारे बहुत सारा कचरा जमा है और बदबू आ रही है, तुरंत सफाई की आवश्यकता है।',
      area: 'Lanka',
      address: 'Lanka Gate Road, Near BHU Main Gate, Varanasi',
      landmark: 'Opposite Lanka Police Chowki',
      latitude: 25.2798,
      longitude: 82.9997,
    }));
    toast.info('Sample Hindi complaint filled. Click "Analyze with AI" next.');
  };

  const handleAnalyzeWithAI = async () => {
    if (!form.description && !form.title && files.length === 0) {
      toast.error('Enter a description or upload an image before running AI analysis.');
      return;
    }

    setAnalyzing(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('categoryHint', form.category);
      fd.append('area', form.area);
      if (files[0]) fd.append('image', files[0]);

      const res = await aiApi.analyzeComplaint(fd);
      const ai = res.data.analysis;
      setAnalysis(ai);
      setRouting(res.data.routing);

      // Populate editable fields with AI suggestions
      setForm((prev) => ({
        ...prev,
        title: prev.title.trim() || ai.title,
        category: ai.category || prev.category,
        severity: ai.severity || prev.severity,
      }));

      // Run duplicate detection automatically after AI analysis
      const dupRes = await aiApi.detectDuplicates({
        category: ai.category,
        title: form.title || ai.title,
        description: form.description,
        area: form.area,
        latitude: form.latitude,
        longitude: form.longitude,
      });
      setDuplicates(dupRes.data.duplicates || []);
      toast.success('AI analysis & duplicate check completed. Review fields before submitting.');
    } catch (err) {
      toast.error(`AI analysis unavailable (${err.message}). You can still fill fields manually.`);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSupportDuplicate = async (complaintId) => {
    setSupportingId(complaintId);
    try {
      const res = await complaintApi.support(complaintId);
      toast.success(
        `Added your support to ${complaintId} (${res.data.supporterCount} supporters).`
      );
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSupportingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.consentGiven) {
      toast.error('Please confirm the civic reporting consent checkbox.');
      return;
    }
    if (form.title.trim().length < 4 || form.description.trim().length < 10) {
      toast.error('Please provide a clear title (min 4 chars) and description (min 10 chars).');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('category', form.category);
      fd.append('severity', form.severity);
      fd.append('area', form.area);
      fd.append('address', form.address);
      fd.append('landmark', form.landmark);
      if (form.latitude !== null) fd.append('latitude', String(form.latitude));
      if (form.longitude !== null) fd.append('longitude', String(form.longitude));
      fd.append('contactPreference', form.contactPreference);
      fd.append('consentGiven', 'true');
      if (analysis) {
        fd.append('aiAnalysis', JSON.stringify(analysis));
      }
      files.forEach((f) => fd.append('images', f));

      const res = await complaintApi.create(fd);
      const created = res.data.complaint;
      toast.success(`Complaint ${created.complaintId} submitted and routed!`);
      navigate(`/complaints/${created.complaintId}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Report a Civic Issue"
      subtitle="Upload evidence, run AI triage (English or Hindi), check nearby duplicates, and confirm before submitting."
      actions={
        <button
          type="button"
          onClick={fillSampleHindiReport}
          className="rounded-xl border border-civic-200 bg-civic-50 px-3.5 py-2 text-xs font-semibold text-civic-700 hover:bg-civic-100"
        >
          Fill Demo Hindi Complaint
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Photo & Description + AI Button */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-navy-900">
              1. Photo Evidence &amp; Issue Description
            </h2>
            <button
              type="button"
              onClick={handleAnalyzeWithAI}
              disabled={analyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-civic-600 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4 text-sky-300" />
              {analyzing ? 'Analyzing...' : 'Analyze with AI'}
            </button>
          </div>

          <ImageUploader
            files={files}
            onChange={setFiles}
            multiple
            label="Drag & drop photos of the civic issue (optional)"
          />

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Description (English or Hindi)
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the civic issue, e.g. 'कचरा पड़ा है लंका गेट के पास' or 'Deep pothole near Sigra Crossing...'"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500"
            />
          </div>

          <AIAnalysisPanel analysis={analysis} routing={routing} loading={analyzing} />

          {/* Duplicate detection alert */}
          {duplicates.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div className="flex-1">
                  <h4 className="font-display text-sm font-bold text-amber-950">
                    Similar Nearby Complaints Detected
                  </h4>
                  <p className="mt-0.5 text-xs text-amber-900">
                    If one of these matches your issue, you can support it instead of filing a
                    duplicate—or continue below to submit a distinct complaint.
                  </p>
                  <div className="mt-3 space-y-2">
                    {duplicates.map((dup) => (
                      <div
                        key={dup.complaintId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white p-3 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-civic-700">
                              {dup.complaintId}
                            </span>
                            <StatusBadge status={dup.status} />
                            <span className="text-[11px] font-semibold text-amber-800">
                              {Math.round(dup.similarityScore * 100)}% match
                            </span>
                          </div>
                          <p className="mt-1 font-semibold text-navy-900">{dup.title}</p>
                          <p className="text-[11px] text-slate-500">
                            {dup.area} · {dup.reasons.join(' · ')}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={supportingId === dup.complaintId}
                          onClick={() => handleSupportDuplicate(dup.complaintId)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-civic-600 px-3 py-1.5 font-semibold text-white hover:bg-civic-700"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          Support Existing ({dup.supporterCount})
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Editable Classification */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-display text-base font-bold text-navy-900">
            2. Review &amp; Edit Complaint Details
          </h2>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Issue Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Concise summary of the problem"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-civic-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Suggested Severity
              </label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Contact Preference
              </label>
              <select
                value={form.contactPreference}
                onChange={(e) =>
                  setForm({ ...form, contactPreference: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="in_app">In-App Updates</option>
                <option value="email">Email Notifications</option>
                <option value="phone">Phone Contact</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 3: Location */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-display text-base font-bold text-navy-900">
            3. Location &amp; Landmark (Varanasi)
          </h2>

          <LocationPicker
            latitude={form.latitude}
            longitude={form.longitude}
            area={form.area}
            onAreaChange={(area) => setForm((prev) => ({ ...prev, area }))}
            onLocationChange={(lat, lng) =>
              setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Street Address / Locality
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="e.g. Lanka Gate Road, Near BHU"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Nearby Landmark
              </label>
              <input
                type="text"
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                placeholder="e.g. Opposite Police Chowki"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Step 4: Consent & Final Submission */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.consentGiven}
              onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-civic-600"
            />
            <span>
              I confirm that the civic issue details and location provided are accurate to the best
              of my knowledge, do not target private individuals, and I consent to routing this
              complaint to the appropriate municipal department.
            </span>
          </label>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              No complaint is submitted until you click Confirm &amp; Submit.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-civic-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-civic-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Confirm & Submit Complaint'}
            </button>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
