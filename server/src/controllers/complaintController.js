import { AppError } from '../utils/AppError.js';
import { ALLOWED_STATUS_TRANSITIONS } from '../utils/constants.js';
import {
  createAuditLog,
  createComplaint,
  findComplaintByIdOrCode,
  findDepartmentById,
  findUserById,
  generateNextComplaintCode,
  listComplaints,
  updateComplaintById,
} from '../services/store/dataStore.js';
import {
  enrichComplaintsForRole,
  enrichSingleComplaintForRole,
} from '../services/complaint/complaintService.js';
import { routeComplaintToDepartment } from '../services/complaint/departmentRouter.js';
import { uploadImageFile } from '../services/storage/storageService.js';
import { notifyUser } from '../services/notification/notificationService.js';
import { verifyComplaintResolution } from '../services/ai/civicAssistant.js';

function assertComplaintReadAccess(complaint, user) {
  if (!user) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }
  if (user.role === 'admin' || user.role === 'officer') {
    return;
  }
  if (String(complaint.citizenId) !== String(user._id)) {
    throw new AppError(
      'You are not authorized to view this complaint.',
      403,
      'FORBIDDEN'
    );
  }
}

function assertStaffActionAccess(complaint, user) {
  if (user.role === 'admin') return;
  if (user.role === 'officer') {
    if (
      complaint.assignedOfficerId &&
      String(complaint.assignedOfficerId) !== String(user._id)
    ) {
      throw new AppError(
        'This complaint is assigned to another municipal officer.',
        403,
        'FORBIDDEN'
      );
    }
    return;
  }
  throw new AppError('Officer or Admin privileges required.', 403, 'FORBIDDEN');
}

export async function createNewComplaint(req, res) {
  const body = req.validatedBody;
  const uploadedImages = [];

  if (Array.isArray(req.files) && req.files.length > 0) {
    for (const file of req.files) {
      const uploaded = await uploadImageFile(file);
      if (uploaded?.url) uploadedImages.push(uploaded.url);
    }
  } else if (req.file) {
    const uploaded = await uploadImageFile(req.file);
    if (uploaded?.url) uploadedImages.push(uploaded.url);
  }

  let parsedAiAnalysis = null;
  if (body.aiAnalysis) {
    try {
      parsedAiAnalysis =
        typeof body.aiAnalysis === 'string'
          ? JSON.parse(body.aiAnalysis)
          : body.aiAnalysis;
    } catch {
      parsedAiAnalysis = null;
    }
  }

  const routing = await routeComplaintToDepartment({
    category: body.category,
    suggestedDepartmentName: parsedAiAnalysis?.suggested_department,
    area: body.area,
  });

  const complaintId = await generateNextComplaintCode();
  const hasCoords =
    typeof body.latitude === 'number' &&
    typeof body.longitude === 'number' &&
    !Number.isNaN(body.latitude) &&
    !Number.isNaN(body.longitude);

  const now = new Date();
  const slaHours = routing.department?.slaHours || 48;
  const dueAt = new Date(now.getTime() + slaHours * 3600 * 1000);

  const timeline = [
    {
      status: 'reported',
      label: 'Complaint Reported',
      note: 'Submitted by citizen after review and confirmation.',
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      visibility: 'public',
      timestamp: now,
    },
  ];

  let initialStatus = 'reported';
  if (parsedAiAnalysis) {
    initialStatus = 'ai_analyzed';
    timeline.push({
      status: 'ai_analyzed',
      label: 'AI Triage Completed',
      note: `Routed to ${routing.department?.name || 'Department'} (${parsedAiAnalysis.isDemo ? 'Demo AI' : 'AI Provider'}).`,
      actorId: 'system',
      actorName: 'Nagar Drishti AI',
      actorRole: 'system',
      visibility: 'public',
      timestamp: new Date(now.getTime() + 1000),
    });
  }

  const complaint = await createComplaint({
    complaintId,
    title: body.title,
    description: body.description,
    category: body.category,
    severity: body.severity || 'medium',
    status: initialStatus,
    citizenId: req.user._id,
    departmentId: routing.department?._id || null,
    assignedOfficerId: null,
    location: {
      address: body.address || '',
      landmark: body.landmark || '',
      latitude: hasCoords ? body.latitude : null,
      longitude: hasCoords ? body.longitude : null,
      area: body.area || 'Varanasi',
      isApproximate: !hasCoords,
    },
    contactPreference: body.contactPreference || 'in_app',
    consentGiven: true,
    images: uploadedImages,
    supportingEvidence: [],
    aiAnalysis: parsedAiAnalysis
      ? {
          ...parsedAiAnalysis,
          analyzedAt: now,
        }
      : null,
    duplicateOf: body.duplicateOf || null,
    supporters: [req.user._id],
    supporterCount: 1,
    timeline,
    internalNotes: [],
    dueAt,
    isDemoData: false,
  });

  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'COMPLAINT_CREATED',
    entityType: 'Complaint',
    entityId: complaint.complaintId,
    metadata: {
      category: complaint.category,
      severity: complaint.severity,
      department: routing.department?.name || null,
    },
  });

  await notifyUser({
    userId: req.user._id,
    title: `Complaint ${complaint.complaintId} Submitted`,
    message: `Routed to ${routing.department?.name || 'Municipal Desk'} for review.`,
    complaintId: complaint.complaintId,
  });

  const enriched = await enrichSingleComplaintForRole(complaint, req.user.role);
  res.status(201).json({
    success: true,
    data: { complaint: enriched },
  });
}

export async function getComplaints(req, res) {
  const {
    category,
    severity,
    status,
    area,
    search,
    page = 1,
    limit = 20,
    overdueOnly,
  } = req.query;

  const filters = {
    category: category || undefined,
    severity: severity || undefined,
    status: status || undefined,
    area: area || undefined,
    search: search || undefined,
    overdueOnly: overdueOnly === 'true',
  };

  // Citizens can ONLY access their own complaints
  if (req.user.role === 'citizen') {
    filters.citizenId = req.user._id;
  } else if (req.user.role === 'officer' && req.query.mine === 'true') {
    filters.assignedOfficerId = req.user._id;
  }

  const result = await listComplaints(filters, { page, limit });
  const enriched = await enrichComplaintsForRole(result.items, req.user.role);

  res.json({
    success: true,
    data: {
      complaints: enriched,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    },
  });
}

export async function getComplaintById(req, res) {
  const complaint = await findComplaintByIdOrCode(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }

  assertComplaintReadAccess(complaint, req.user);
  const enriched = await enrichSingleComplaintForRole(complaint, req.user.role);

  res.json({
    success: true,
    data: { complaint: enriched },
  });
}

export async function updateComplaint(req, res) {
  const complaint = await findComplaintByIdOrCode(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }

  const isOwner = String(complaint.citizenId) === String(req.user._id);
  const isStaff = req.user.role === 'admin' || req.user.role === 'officer';

  if (!isOwner && !isStaff) {
    throw new AppError('Forbidden.', 403, 'FORBIDDEN');
  }
  if (req.user.role === 'officer') {
    assertStaffActionAccess(complaint, req.user);
  }

  const body = req.validatedBody;
  const updates = {};
  const timeline = [...(complaint.timeline || [])];

  if (body.title && (isOwner || req.user.role === 'admin')) {
    updates.title = body.title;
  }
  if (body.description && (isOwner || req.user.role === 'admin')) {
    updates.description = body.description;
  }
  if (body.additionalInfo) {
    updates.description = `${complaint.description}\n\n[Citizen Update]: ${body.additionalInfo}`;
    timeline.push({
      status: complaint.status,
      label: 'Additional Information Added',
      note: body.additionalInfo,
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      visibility: 'public',
      timestamp: new Date(),
    });
    updates.timeline = timeline;
  }

  // Only officers/admins can override severity/priority or category after submission
  if (isStaff) {
    if (body.severity) updates.severity = body.severity;
    if (body.category) updates.category = body.category;
  }

  const updated = await updateComplaintById(complaint._id, updates);
  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'COMPLAINT_UPDATED',
    entityType: 'Complaint',
    entityId: complaint.complaintId,
    metadata: { fields: Object.keys(updates) },
  });

  const enriched = await enrichSingleComplaintForRole(updated, req.user.role);
  res.json({
    success: true,
    data: { complaint: enriched },
  });
}

export async function addComplaintEvidence(req, res) {
  const complaint = await findComplaintByIdOrCode(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }

  const isOwner = String(complaint.citizenId) === String(req.user._id);
  const isStaff = req.user.role === 'admin' || req.user.role === 'officer';
  if (!isOwner && !isStaff) {
    throw new AppError('Forbidden.', 403, 'FORBIDDEN');
  }
  if (req.user.role === 'officer') {
    assertStaffActionAccess(complaint, req.user);
  }

  const files = req.files?.length ? req.files : req.file ? [req.file] : [];
  if (files.length === 0) {
    throw new AppError('Please attach at least one image file.', 400, 'NO_FILE');
  }

  const evidenceKind = req.body.kind === 'resolution' && isStaff ? 'resolution' : 'supporting';
  const uploadedUrls = [];
  for (const file of files) {
    const resUpload = await uploadImageFile(file);
    if (resUpload?.url) uploadedUrls.push(resUpload.url);
  }

  const note = String(req.body.note || '').slice(0, 500);
  const now = new Date();
  const timeline = [...(complaint.timeline || [])];

  if (evidenceKind === 'resolution') {
    const existingImages = complaint.resolutionEvidence?.images || [];
    const verification = await verifyComplaintResolution({
      complaint,
      notes: note || complaint.resolutionEvidence?.notes || '',
      resolutionFile: files[0],
      resolutionImageUrl: uploadedUrls[0],
    });

    timeline.push({
      status: complaint.status,
      label: 'Resolution Evidence Uploaded',
      note: note || 'Officer uploaded resolution photo for verification.',
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      visibility: 'public',
      timestamp: now,
    });

    const updated = await updateComplaintById(complaint._id, {
      resolutionEvidence: {
        images: [...existingImages, ...uploadedUrls],
        notes: note || complaint.resolutionEvidence?.notes || '',
        resolvedById: req.user._id,
        resolvedByName: req.user.name,
        resolvedAt: complaint.resolutionEvidence?.resolvedAt || now,
      },
      resolutionVerification: {
        verdict: verification.verdict,
        explanation: verification.explanation,
        confidence: verification.confidence,
        provider: verification.provider,
        isDemo: verification.isDemo,
        verifiedByHuman: false,
        humanConfirmedBy: null,
        verifiedAt: null,
      },
      timeline,
    });

    await createAuditLog({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action: 'RESOLUTION_EVIDENCE_UPLOADED',
      entityType: 'Complaint',
      entityId: complaint.complaintId,
      metadata: { verdict: verification.verdict, imagesCount: uploadedUrls.length },
    });

    const enriched = await enrichSingleComplaintForRole(updated, req.user.role);
    return res.json({
      success: true,
      data: { complaint: enriched, verification },
    });
  }

  // Citizen/staff supporting evidence
  const supporting = [...(complaint.supportingEvidence || [])];
  for (const url of uploadedUrls) {
    supporting.push({
      url,
      note,
      uploadedBy: req.user.name,
      uploadedAt: now,
    });
  }

  timeline.push({
    status: complaint.status,
    label: 'Supporting Evidence Added',
    note: note || 'Additional supporting photo uploaded.',
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    visibility: 'public',
    timestamp: now,
  });

  const updated = await updateComplaintById(complaint._id, {
    supportingEvidence: supporting,
    timeline,
  });

  const enriched = await enrichSingleComplaintForRole(updated, req.user.role);
  res.json({
    success: true,
    data: { complaint: enriched },
  });
}

export async function submitCitizenFeedback(req, res) {
  const complaint = await findComplaintByIdOrCode(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }
  if (
    String(complaint.citizenId) !== String(req.user._id) &&
    req.user.role !== 'admin'
  ) {
    throw new AppError(
      'Only the reporting citizen can submit resolution feedback.',
      403,
      'FORBIDDEN'
    );
  }
  if (!['resolved', 'verified'].includes(complaint.status)) {
    throw new AppError(
      'Feedback and verification can only be submitted after an officer marks the complaint resolved.',
      400,
      'INVALID_STATE'
    );
  }

  const { rating, comment, confirmedResolved } = req.validatedBody;
  const now = new Date();
  const timeline = [...(complaint.timeline || [])];

  const nextStatus = confirmedResolved ? 'verified' : complaint.status;
  if (confirmedResolved && complaint.status !== 'verified') {
    timeline.push({
      status: 'verified',
      label: 'Resolution Verified by Citizen',
      note: comment || `Citizen confirmed resolution (${rating}/5).`,
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      visibility: 'public',
      timestamp: now,
    });
  }

  const updated = await updateComplaintById(complaint._id, {
    status: nextStatus,
    citizenFeedback: {
      rating,
      comment,
      confirmedResolved,
      submittedAt: now,
    },
    resolutionVerification: {
      ...(complaint.resolutionVerification || {}),
      verifiedByHuman: confirmedResolved,
      humanConfirmedBy: confirmedResolved ? req.user._id : null,
      verifiedAt: confirmedResolved ? now : null,
    },
    timeline,
  });

  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: confirmedResolved ? 'COMPLAINT_VERIFIED' : 'FEEDBACK_SUBMITTED',
    entityType: 'Complaint',
    entityId: complaint.complaintId,
    metadata: { rating, confirmedResolved },
  });

  if (complaint.assignedOfficerId) {
    await notifyUser({
      userId: complaint.assignedOfficerId,
      title: `Citizen Feedback on ${complaint.complaintId}`,
      message: `${req.user.name} rated resolution ${rating}/5 (${confirmedResolved ? 'Confirmed Resolved' : 'Feedback Only'}).`,
      complaintId: complaint.complaintId,
    });
  }

  const enriched = await enrichSingleComplaintForRole(updated, req.user.role);
  res.json({
    success: true,
    data: { complaint: enriched },
  });
}

export async function reopenComplaint(req, res) {
  const complaint = await findComplaintByIdOrCode(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }
  if (
    String(complaint.citizenId) !== String(req.user._id) &&
    req.user.role !== 'admin'
  ) {
    throw new AppError(
      'Only the reporting citizen or admin can reopen this complaint.',
      403,
      'FORBIDDEN'
    );
  }
  if (!['resolved', 'verified'].includes(complaint.status)) {
    throw new AppError(
      'Only resolved or verified complaints can be reopened.',
      400,
      'INVALID_STATE'
    );
  }

  const { reason } = req.validatedBody;
  const now = new Date();
  const timeline = [
    ...(complaint.timeline || []),
    {
      status: 'reopened',
      label: 'Complaint Reopened by Citizen',
      note: reason,
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      visibility: 'public',
      timestamp: now,
    },
  ];

  const updated = await updateComplaintById(complaint._id, {
    status: 'reopened',
    resolutionVerification: {
      ...(complaint.resolutionVerification || {}),
      verifiedByHuman: false,
    },
    timeline,
  });

  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'COMPLAINT_REOPENED',
    entityType: 'Complaint',
    entityId: complaint.complaintId,
    metadata: { reason },
  });

  if (complaint.assignedOfficerId) {
    await notifyUser({
      userId: complaint.assignedOfficerId,
      title: `Complaint ${complaint.complaintId} Reopened`,
      message: `Citizen reopened the complaint: ${reason}`,
      complaintId: complaint.complaintId,
    });
  }

  const enriched = await enrichSingleComplaintForRole(updated, req.user.role);
  res.json({
    success: true,
    data: { complaint: enriched },
  });
}

export async function assignComplaint(req, res) {
  const complaint = await findComplaintByIdOrCode(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }

  const { officerId, departmentId, severity, note } = req.validatedBody;
  // Officers can self-accept unassigned complaints; only admin can assign to another officer
  if (req.user.role === 'officer') {
    const targetOfficer = officerId || req.user._id;
    if (String(targetOfficer) !== String(req.user._id)) {
      throw new AppError(
        'Officers can only accept complaints for themselves.',
        403,
        'FORBIDDEN'
      );
    }
    if (
      complaint.assignedOfficerId &&
      String(complaint.assignedOfficerId) !== String(req.user._id)
    ) {
      throw new AppError(
        'Complaint is already assigned to another officer.',
        403,
        'FORBIDDEN'
      );
    }
  } else if (req.user.role !== 'admin') {
    throw new AppError('Forbidden.', 403, 'FORBIDDEN');
  }

  const resolvedOfficerId =
    req.user.role === 'officer' ? req.user._id : officerId ?? complaint.assignedOfficerId;
  let officer = null;
  if (resolvedOfficerId) {
    officer = await findUserById(resolvedOfficerId);
    if (!officer || officer.role !== 'officer') {
      throw new AppError('Selected user is not a valid officer.', 400, 'INVALID_OFFICER');
    }
  }

  let dept = null;
  if (departmentId) {
    dept = await findDepartmentById(departmentId);
    if (!dept) {
      throw new AppError('Department not found.', 404, 'NOT_FOUND');
    }
  }

  const nextStatus =
    resolvedOfficerId && ['reported', 'ai_analyzed', 'reopened'].includes(complaint.status)
      ? 'assigned'
      : complaint.status;

  const timeline = [...(complaint.timeline || [])];
  timeline.push({
    status: nextStatus,
    label: officer ? 'Assigned to Municipal Officer' : 'Department Updated',
    note:
      note ||
      (officer
        ? `Assigned to ${officer.name}${dept ? ` (${dept.name})` : ''}.`
        : `Department updated to ${dept?.name}.`),
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    visibility: 'public',
    timestamp: new Date(),
  });

  const updated = await updateComplaintById(complaint._id, {
    assignedOfficerId: resolvedOfficerId || null,
    departmentId: departmentId || complaint.departmentId,
    severity: severity || complaint.severity,
    status: nextStatus,
    timeline,
  });

  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'COMPLAINT_ASSIGNED',
    entityType: 'Complaint',
    entityId: complaint.complaintId,
    metadata: {
      assignedOfficerId: resolvedOfficerId,
      departmentId: departmentId || complaint.departmentId,
    },
  });

  if (resolvedOfficerId) {
    await notifyUser({
      userId: resolvedOfficerId,
      title: `Assigned Complaint ${complaint.complaintId}`,
      message: `${complaint.title} (${complaint.location?.area || 'Varanasi'})`,
      complaintId: complaint.complaintId,
    });
  }
  await notifyUser({
    userId: complaint.citizenId,
    title: `Update on ${complaint.complaintId}`,
    message: officer
      ? `Your complaint has been assigned to ${officer.name}.`
      : 'Your complaint routing has been updated.',
    complaintId: complaint.complaintId,
  });

  const enriched = await enrichSingleComplaintForRole(updated, req.user.role);
  res.json({
    success: true,
    data: { complaint: enriched },
  });
}

export async function updateComplaintStatus(req, res) {
  const complaint = await findComplaintByIdOrCode(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }

  assertStaffActionAccess(complaint, req.user);

  const { status, note, internalNote, severity } = req.validatedBody;
  if (status === 'verified' && req.user.role !== 'admin') {
    throw new AppError(
      'Final verification requires citizen confirmation (or admin override).',
      403,
      'HUMAN_CONFIRMATION_REQUIRED'
    );
  }

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[complaint.status] || [];
  if (status !== complaint.status && !allowedNext.includes(status)) {
    throw new AppError(
      `Invalid status transition from ${complaint.status} to ${status}.`,
      400,
      'INVALID_TRANSITION'
    );
  }

  const now = new Date();
  const timeline = [...(complaint.timeline || [])];
  const labelMap = {
    reported: 'Complaint Reported',
    ai_analyzed: 'AI Triage Completed',
    assigned: 'Assigned to Municipal Officer',
    in_progress: 'Work In Progress',
    resolved: 'Marked Resolved by Officer',
    verified: 'Verified',
    reopened: 'Reopened',
  };

  if (status !== complaint.status || note) {
    timeline.push({
      status,
      label: labelMap[status] || status,
      note: note || `Status updated to ${status.replace('_', ' ')}.`,
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      visibility: 'public',
      timestamp: now,
    });
  }

  const internalNotes = [...(complaint.internalNotes || [])];
  if (internalNote) {
    internalNotes.push({
      note: internalNote,
      authorId: req.user._id,
      authorName: req.user.name,
      createdAt: now,
    });
  }

  const updates = {
    status,
    timeline,
    internalNotes,
  };
  if (severity) updates.severity = severity;
  if (req.user.role === 'officer' && !complaint.assignedOfficerId) {
    updates.assignedOfficerId = req.user._id;
  }
  if (status === 'resolved') {
    updates.resolutionEvidence = {
      ...(complaint.resolutionEvidence || {}),
      notes: note || complaint.resolutionEvidence?.notes || 'Issue resolved by field crew.',
      resolvedById: req.user._id,
      resolvedByName: req.user.name,
      resolvedAt: now,
    };
  }

  const updated = await updateComplaintById(complaint._id, updates);

  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'COMPLAINT_STATUS_CHANGED',
    entityType: 'Complaint',
    entityId: complaint.complaintId,
    metadata: { from: complaint.status, to: status },
  });

  await notifyUser({
    userId: complaint.citizenId,
    title: `Complaint ${complaint.complaintId}: ${labelMap[status] || status}`,
    message:
      note ||
      `Your complaint status changed to ${status.replace('_', ' ')}.`,
    complaintId: complaint.complaintId,
  });

  const enriched = await enrichSingleComplaintForRole(updated, req.user.role);
  res.json({
    success: true,
    data: { complaint: enriched },
  });
}

export async function supportExistingComplaint(req, res) {
  const complaint = await findComplaintByIdOrCode(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }

  const supporters = Array.isArray(complaint.supporters)
    ? [...complaint.supporters]
    : [];
  const alreadySupported = supporters.includes(String(req.user._id));
  if (!alreadySupported) {
    supporters.push(String(req.user._id));
  }

  const updated = await updateComplaintById(complaint._id, {
    supporters,
    supporterCount: alreadySupported
      ? complaint.supporterCount || supporters.length
      : (complaint.supporterCount || 1) + 1,
  });

  await createAuditLog({
    actorId: req.user._id,
    actorName: req.user.name,
    actorRole: req.user.role,
    action: 'DUPLICATE_COMPLAINT_SUPPORTED',
    entityType: 'Complaint',
    entityId: complaint.complaintId,
  });

  res.json({
    success: true,
    data: {
      complaintId: updated.complaintId,
      supporterCount: updated.supporterCount,
      alreadySupported,
    },
  });
}
