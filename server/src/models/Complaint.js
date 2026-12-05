import mongoose from 'mongoose';
import {
  CATEGORIES,
  SEVERITIES,
  COMPLAINT_STATUSES,
} from '../utils/constants.js';

const timelineItemSchema = new mongoose.Schema(
  {
    status: { type: String, enum: COMPLAINT_STATUSES, required: true },
    label: { type: String, required: true },
    note: { type: String, default: '' },
    actorId: { type: String, default: null },
    actorName: { type: String, default: 'System' },
    actorRole: { type: String, default: 'system' },
    visibility: {
      type: String,
      enum: ['public', 'internal'],
      default: 'public',
    },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    severity: {
      type: String,
      enum: SEVERITIES,
      default: 'medium',
      index: true,
    },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: 'reported',
      index: true,
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true,
    },
    assignedOfficerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    location: {
      address: { type: String, default: '' },
      landmark: { type: String, default: '' },
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      area: { type: String, default: 'Varanasi' },
      isApproximate: { type: Boolean, default: false },
    },
    contactPreference: {
      type: String,
      enum: ['in_app', 'email', 'phone'],
      default: 'in_app',
    },
    consentGiven: { type: Boolean, default: true },
    images: [{ type: String }],
    supportingEvidence: [
      {
        url: { type: String, required: true },
        note: { type: String, default: '' },
        uploadedBy: { type: String, default: '' },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    aiAnalysis: {
      category: String,
      title: String,
      summary: String,
      severity: String,
      confidence: Number,
      suggested_department: String,
      reasoning: String,
      recommended_action: String,
      requires_human_review: { type: Boolean, default: true },
      provider: { type: String, default: 'mock' },
      isDemo: { type: Boolean, default: true },
      analyzedAt: { type: Date, default: null },
    },
    duplicateOf: { type: String, default: null },
    supporters: [{ type: String }],
    supporterCount: { type: Number, default: 1 },
    timeline: [timelineItemSchema],
    internalNotes: [
      {
        note: { type: String, required: true },
        authorId: { type: String, required: true },
        authorName: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    resolutionEvidence: {
      images: [{ type: String }],
      notes: { type: String, default: '' },
      resolvedById: { type: String, default: null },
      resolvedByName: { type: String, default: '' },
      resolvedAt: { type: Date, default: null },
    },
    resolutionVerification: {
      verdict: {
        type: String,
        enum: ['likely_resolved', 'partially_resolved', 'not_resolved', 'uncertain'],
      },
      explanation: { type: String, default: '' },
      confidence: { type: Number, default: null },
      provider: { type: String, default: 'mock' },
      isDemo: { type: Boolean, default: true },
      verifiedByHuman: { type: Boolean, default: false },
      humanConfirmedBy: { type: String, default: null },
      verifiedAt: { type: Date, default: null },
    },
    citizenFeedback: {
      rating: { type: Number, min: 1, max: 5, default: null },
      comment: { type: String, default: '' },
      confirmedResolved: { type: Boolean, default: false },
      submittedAt: { type: Date, default: null },
    },
    dueAt: { type: Date, default: null },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
