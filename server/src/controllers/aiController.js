import { AppError } from '../utils/AppError.js';
import {
  analyzeComplaintInput,
  answerCivicAssistant,
  verifyComplaintResolution,
} from '../services/ai/civicAssistant.js';
import { detectDuplicateComplaints } from '../services/ai/duplicateDetector.js';
import { routeComplaintToDepartment } from '../services/complaint/departmentRouter.js';
import { findComplaintByIdOrCode } from '../services/store/dataStore.js';

export async function analyzeComplaint(req, res) {
  const { title, description, categoryHint, area } = req.validatedBody;

  if (!title && !description && !req.file) {
    throw new AppError(
      'Provide a complaint description, title, or photo for AI analysis.',
      400,
      'EMPTY_INPUT'
    );
  }

  const analysis = await analyzeComplaintInput({
    title,
    description,
    categoryHint,
    area,
    file: req.file || null,
  });

  const routing = await routeComplaintToDepartment({
    category: analysis.category,
    suggestedDepartmentName: analysis.suggested_department,
    area,
  });

  res.json({
    success: true,
    data: {
      analysis,
      routing: {
        departmentId: routing.department?._id || null,
        departmentName:
          routing.department?.name || analysis.suggested_department,
        routingRule: routing.routingRule,
      },
    },
  });
}

export async function detectDuplicates(req, res) {
  const duplicates = await detectDuplicateComplaints(req.validatedBody);
  res.json({
    success: true,
    data: {
      hasPotentialDuplicates: duplicates.length > 0,
      duplicates,
    },
  });
}

export async function verifyResolution(req, res) {
  const { complaintId, notes, resolutionImageUrl } = req.body || {};
  if (!complaintId) {
    throw new AppError('complaintId is required.', 400, 'VALIDATION_ERROR');
  }

  const complaint = await findComplaintByIdOrCode(complaintId);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404, 'NOT_FOUND');
  }

  const verification = await verifyComplaintResolution({
    complaint,
    notes: notes || '',
    resolutionFile: req.file || null,
    resolutionImageUrl: resolutionImageUrl || null,
  });

  res.json({
    success: true,
    data: {
      verification,
    },
  });
}

export async function chatAssistant(req, res) {
  const { message } = req.validatedBody;
  const result = await answerCivicAssistant({
    message,
    user: req.user || null,
  });

  res.json({
    success: true,
    data: result,
  });
}
