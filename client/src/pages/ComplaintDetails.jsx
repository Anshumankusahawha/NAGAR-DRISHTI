import React, { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Star,
  UserCheck,
  Upload,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import ComplaintTimeline from '../components/complaints/ComplaintTimeline';
import ImageUploader from '../components/complaints/ImageUploader';
import MapView from '../components/map/MapView';
import LoadingState from '../components/common/LoadingState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { complaintApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/ToastProvider';
import { CATEGORY_MAP } from '../utils/constants';
import { formatDateTime, resolveImageUrl } from '../utils/formatters';

export default function ComplaintDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Citizen supporting info & evidence
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [supportFiles, setSupportFiles] = useState([]);
  const [savingInfo, setSavingInfo] = useState(false);

  // Feedback / Confirm resolution
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Reopen modal
  const [reopenOpen, setReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [reopening, setReopening] = useState(false);

  const loadComplaint = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await complaintApi.getById(id);
      setComplaint(res.data.complaint);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadComplaint();
  }, [loadComplaint]);

  const handleAddUpdate = async (e) => {
    e.preventDefault();
    if (!additionalInfo.trim() && supportFiles.length === 0) return;
    setSavingInfo(true);
    try {
      if (additionalInfo.trim()) {
        await complaintApi.update(complaint.complaintId, {
          additionalInfo: additionalInfo.trim(),
        });
      }
      if (supportFiles.length > 0) {
        const fd = new FormData();
        fd.append('kind', 'supporting');
        fd.append('note', additionalInfo.trim() || 'Supporting photo added by citizen');
        supportFiles.forEach((f) => fd.append('images', f));
        await complaintApi.addEvidence(complaint.complaintId, fd);
      }
      setAdditionalInfo('');
      setSupportFiles([]);
      toast.success('Additional details saved.');
      await loadComplaint();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingInfo(false);
    }
  };

  const handleConfirmResolution = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      await complaintApi.submitFeedback(complaint.complaintId, {
        rating,
        comment: feedbackComment,
        confirmedResolved: true,
      });
      toast.success('Thank you! Complaint marked as Verified.');
      await loadComplaint();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleReopen = async () => {
    if (reopenReason.trim().length < 5) {
      toast.error('Please describe why the issue remains unresolved.');
      return;
    }
    setReopening(true);
    try {
      await complaintApi.reopen(complaint.complaintId, {
        reason: reopenReason.trim(),
      });
      toast.success('Complaint reopened and escalated to the department.');
      setReopenOpen(false);
      setReopenReason('');
      await loadComplaint();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReopening(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Loading Complaint...">
        <LoadingState />
      </DashboardLayout>
    );
  }

  if (error || !complaint) {
    return (
      <DashboardLayout title="Complaint Access">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
          <p className="font-semibold">{error || 'Complaint not found.'}</p>
          <Link
            to="/dashboard"
            className="mt-3 inline-flex items-center gap-1 font-semibold text-civic-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const cat = CATEGORY_MAP[complaint.category] || CATEGORY_MAP.other;
  const isOwner = String(complaint.citizenId) === String(user?._id);

  return (
    <DashboardLayout
      title={`${complaint.complaintId} — ${complaint.title}`}
      subtitle={`Submitted ${formatDateTime(complaint.createdAt)} · ${complaint.location?.area || 'Varanasi'}`}
      actions={
        <Link
          to={
            user?.role === 'admin'
              ? '/admin'
              : user?.role === 'officer'
              ? '/officer'
              : '/dashboard'
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-6 lg:col-span-8">
          {/* Core Summary Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={complaint.status} />
              <PriorityBadge severity={complaint.severity} />
              <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {cat.label}
              </span>
            </div>

            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {complaint.description}
            </p>

            {/* Uploaded Original Photos */}
            {complaint.images?.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Reported Evidence Photos
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {complaint.images.map((url, idx) => (
                    <img
                      key={idx}
                      src={resolveImageUrl(url)}
                      alt={`Complaint evidence ${idx + 1}`}
                      className="h-40 w-full rounded-xl border border-slate-200 object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Supporting Photos */}
            {complaint.supportingEvidence?.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Supporting Evidence
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {complaint.supportingEvidence.map((item, idx) => (
                    <div key={idx} className="overflow-hidden rounded-xl border border-slate-200">
                      <img
                        src={resolveImageUrl(item.url)}
                        alt="Supporting evidence"
                        className="h-32 w-full object-cover"
                      />
                      {item.note && (
                        <p className="p-2 text-[11px] text-slate-600">{item.note}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Resolution Evidence & AI Verification */}
          {(complaint.resolutionEvidence?.images?.length > 0 ||
            complaint.resolutionEvidence?.notes ||
            complaint.resolutionVerification?.verdict) && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Resolution Evidence &amp; AI Verification
                </h3>
                {complaint.resolutionVerification?.verdict && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700">
                    AI Verdict: {complaint.resolutionVerification.verdict.replace('_', ' ')}
                  </span>
                )}
              </div>

              {complaint.resolutionEvidence?.notes && (
                <p className="mt-3 text-sm text-slate-700">
                  <strong>Officer Resolution Notes:</strong> {complaint.resolutionEvidence.notes}
                </p>
              )}

              {complaint.resolutionEvidence?.images?.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {complaint.resolutionEvidence.images.map((url, idx) => (
                    <img
                      key={idx}
                      src={resolveImageUrl(url)}
                      alt={`Resolution photo ${idx + 1}`}
                      className="h-40 w-full rounded-xl border border-emerald-200 object-cover"
                    />
                  ))}
                </div>
              )}

              {complaint.resolutionVerification?.explanation && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-navy-900">
                      AI Verification Summary
                    </span>
                    {complaint.resolutionVerification.confidence && (
                      <span>
                        {Math.round(complaint.resolutionVerification.confidence * 100)}% confidence
                      </span>
                    )}
                  </div>
                  <p className="mt-1">{complaint.resolutionVerification.explanation}</p>
                </div>
              )}
            </div>
          )}

          {/* Citizen Resolution Confirmation / Reopen */}
          {isOwner && complaint.status === 'resolved' && (
            <div className="rounded-2xl border border-civic-200 bg-civic-50/50 p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-navy-900">
                Confirm Resolution or Reopen
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                The municipal officer marked this issue resolved. Please inspect and confirm whether
                the issue is fixed, or reopen if work is incomplete.
              </p>

              <form onSubmit={handleConfirmResolution} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Service Rating
                  </label>
                  <div className="mt-1 flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          rating >= star
                            ? 'border-amber-300 bg-amber-100 text-amber-900'
                            : 'border-slate-200 bg-white text-slate-400'
                        }`}
                      >
                        <Star className="inline h-3.5 w-3.5 mr-1" />
                        {star}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Optional citizen feedback on the resolution quality..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={submittingFeedback}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {submittingFeedback ? 'Verifying...' : 'Confirm Resolved & Submit Feedback'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReopenOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Issue Not Fixed — Reopen
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Citizen Feedback Summary when already verified */}
          {complaint.citizenFeedback?.submittedAt && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5 text-sm">
              <p className="font-display font-bold text-teal-900">
                Citizen Verification Recorded ({complaint.citizenFeedback.rating}/5 ★)
              </p>
              {complaint.citizenFeedback.comment && (
                <p className="mt-1 text-xs text-teal-800">
                  &ldquo;{complaint.citizenFeedback.comment}&rdquo;
                </p>
              )}
            </div>
          )}

          {/* Allow Citizen to add additional info or evidence */}
          {isOwner && !['verified'].includes(complaint.status) && (
            <form
              onSubmit={handleAddUpdate}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
            >
              <h3 className="font-display text-sm font-bold text-navy-900">
                Add Additional Information or Supporting Photo
              </h3>
              <textarea
                rows={2}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Share extra landmark notes or updated observations..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <ImageUploader
                files={supportFiles}
                onChange={setSupportFiles}
                multiple
                label="Attach supporting evidence photo (optional)"
              />
              <button
                type="submit"
                disabled={savingInfo || (!additionalInfo.trim() && supportFiles.length === 0)}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                {savingInfo ? 'Saving...' : 'Submit Update'}
              </button>
            </form>
          )}

          {/* Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 font-display text-base font-bold text-navy-900">
              Action Timeline
            </h3>
            <ComplaintTimeline
              currentStatus={complaint.status}
              timeline={complaint.timeline || []}
            />
          </div>
        </div>

        {/* Right Metadata & Map Rail */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-xs space-y-3">
            <h3 className="font-display text-sm font-bold text-navy-900">
              Routing &amp; Assignment
            </h3>
            <div className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-4 w-4 text-civic-600" />
              <div>
                <p className="text-slate-500">Assigned Department</p>
                <p className="font-semibold text-navy-900">
                  {complaint.department?.name || cat.dept}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <UserCheck className="mt-0.5 h-4 w-4 text-civic-600" />
              <div>
                <p className="text-slate-500">Assigned Municipal Officer</p>
                <p className="font-semibold text-navy-900">
                  {complaint.assignedOfficer?.name || 'Awaiting officer assignment'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-civic-600" />
              <div>
                <p className="text-slate-500">Location</p>
                <p className="font-semibold text-navy-900">
                  {complaint.location?.area || 'Varanasi'}
                </p>
                {complaint.location?.address && (
                  <p className="text-slate-600">{complaint.location.address}</p>
                )}
                {complaint.location?.landmark && (
                  <p className="text-slate-500">Landmark: {complaint.location.landmark}</p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 text-civic-600" />
              <div>
                <p className="text-slate-500">SLA Target Due</p>
                <p className="font-semibold text-navy-900">
                  {formatDateTime(complaint.dueAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Location Map */}
          {complaint.location?.latitude && complaint.location?.longitude && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Incident Pin on Varanasi Map
              </h3>
              <MapView
                complaints={[complaint]}
                heightClass="h-64"
                canViewPrivateDetails
              />
            </div>
          )}

          {/* Reopen trigger for verified/resolved owner */}
          {isOwner && complaint.status === 'verified' && (
            <button
              type="button"
              onClick={() => setReopenOpen(true)}
              className="w-full rounded-xl border border-rose-300 bg-white py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
            >
              Reopen Issue if Problem Returned
            </button>
          )}
        </div>
      </div>

      {/* Reopen Dialog */}
      <ConfirmDialog
        open={reopenOpen}
        title="Reopen Complaint"
        message={
          <div className="space-y-3">
            <p>Explain why this civic issue still requires attention:</p>
            <textarea
              rows={3}
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="e.g. Garbage pile returned / pothole patch broke again..."
              className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-800"
            />
          </div>
        }
        confirmLabel="Reopen Complaint"
        variant="danger"
        loading={reopening}
        onCancel={() => setReopenOpen(false)}
        onConfirm={handleReopen}
      />
    </DashboardLayout>
  );
}
