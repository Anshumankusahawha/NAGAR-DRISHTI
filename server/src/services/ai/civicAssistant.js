import fs from 'fs';
import path from 'path';
import {
  analyzeWithProvider,
  verifyResolutionWithProvider,
  chatWithProvider,
} from './provider.js';
import {
  findComplaintByIdOrCode,
  listComplaints,
  listDepartments,
} from '../store/dataStore.js';
import { CATEGORY_LABELS, DEPARTMENT_CATEGORY_MAP } from '../../utils/constants.js';

export async function analyzeComplaintInput({
  title,
  description,
  categoryHint,
  area,
  file,
}) {
  const imageBase64 = file?.buffer ? file.buffer.toString('base64') : null;
  const imageMimeType = file?.mimetype || 'image/jpeg';

  return analyzeWithProvider({
    title,
    description,
    categoryHint,
    area,
    hasImage: Boolean(file),
    imageName: file?.originalname || '',
    imageBase64,
    imageMimeType,
  });
}

async function readLocalImageBase64(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return null;
  const safeName = path.basename(imageUrl);
  const fullPath = path.resolve(process.cwd(), 'uploads', safeName);
  try {
    const buf = await fs.promises.readFile(fullPath);
    return buf.toString('base64');
  } catch {
    return null;
  }
}

export async function verifyComplaintResolution({
  complaint,
  notes,
  resolutionFile,
  resolutionImageUrl,
}) {
  const originalUrl = complaint.images?.[0] || null;
  const originalImageBase64 = await readLocalImageBase64(originalUrl);
  const resolutionImageBase64 = resolutionFile?.buffer
    ? resolutionFile.buffer.toString('base64')
    : await readLocalImageBase64(resolutionImageUrl);

  return verifyResolutionWithProvider({
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    notes,
    hasOriginalImage: Boolean(originalUrl),
    hasResolutionImage: Boolean(resolutionFile || resolutionImageUrl),
    originalImageBase64,
    resolutionImageBase64,
    resolutionMimeType: resolutionFile?.mimetype || 'image/jpeg',
  });
}

export async function answerCivicAssistant({ message, user }) {
  const text = String(message || '').trim();
  const lower = text.toLowerCase();

  const departments = await listDepartments(true);
  const deptLines = departments
    .map(
      (d) =>
        `- ${d.name} (${d.categories.map((c) => CATEGORY_LABELS[c] || c).join(', ')})`
    )
    .join('\n');

  // Check if user asks about a specific complaint ID like ND-VNS-1001
  const codeMatch = text.match(/ND-VNS-\d+/i);
  let complaintContext = '';
  let fallbackReply = '';

  if (codeMatch) {
    const code = codeMatch[0].toUpperCase();
    const complaint = await findComplaintByIdOrCode(code);
    if (!complaint) {
      fallbackReply = `I could not find any complaint with ID ${code}. Please verify the ID on your dashboard or the City Map.`;
    } else {
      const canViewPrivate =
        user &&
        (user.role === 'admin' ||
          user.role === 'officer' ||
          String(complaint.citizenId) === String(user._id));

      if (!canViewPrivate) {
        fallbackReply = `Complaint ${code} exists in the system, but detailed status and citizen information are private. Please sign in as the reporting citizen or an authorized municipal officer to inspect full details.`;
      } else {
        const dept = departments.find(
          (d) => String(d._id) === String(complaint.departmentId)
        );
        complaintContext = `Authorized complaint lookup for ${complaint.complaintId}: Title="${complaint.title}", Status="${complaint.status}", Severity="${complaint.severity}", Department="${dept?.name || 'Pending'}", Area="${complaint.location?.area || 'Varanasi'}".`;
        fallbackReply = `Complaint **${complaint.complaintId}** ("${complaint.title}") is currently **${complaint.status.replace('_', ' ').toUpperCase()}** (Severity: ${complaint.severity}, Department: ${dept?.name || 'Pending assignment'}, Area: ${complaint.location?.area || 'Varanasi'}).`;
      }
    }
  } else if (/status|my complaint|mere complaint|complaint.*kahan/.test(lower)) {
    if (!user) {
      fallbackReply =
        'To check your personal complaint status, please log in to your Citizen Dashboard, or share a specific complaint ID after signing in.';
    } else {
      const { items } = await listComplaints(
        user.role === 'citizen' ? { citizenId: user._id } : {},
        { page: 1, limit: 5 }
      );
      if (items.length === 0) {
        fallbackReply =
          'You have no complaints submitted yet. Click "Report Issue" to submit your first civic report.';
      } else {
        const summary = items
          .map(
            (c) =>
              `• ${c.complaintId}: ${c.title} — ${c.status.replace('_', ' ')}`
          )
          .join('\n');
        complaintContext = `User's recent complaints:\n${summary}`;
        fallbackReply = `Here are your most recent complaints:\n${summary}`;
      }
    }
  } else if (/department|which dept|kis vibhag|kaun.*department/.test(lower)) {
    const mapped = Object.entries(DEPARTMENT_CATEGORY_MAP)
      .map(([k, v]) => `• ${CATEGORY_LABELS[k] || k} → ${v}`)
      .join('\n');
    fallbackReply = `Nagar Drishti automatically routes complaints to these departments:\n${mapped}`;
  } else if (/how.*report|pothole|garbage|water|streetlight|kaise/.test(lower)) {
    fallbackReply =
      'To report an issue: 1) Go to "Report Civic Issue", 2) Upload a photo (optional) and enter a short Hindi or English description, 3) Click "Analyze with AI" to auto-fill category, severity & department, 4) Confirm the map pin, and 5) Review and submit.';
  } else if (/meaning|timeline|verified|ai_analyzed|reopened|status mean/.test(lower)) {
    fallbackReply =
      'Complaint statuses follow: **Reported** → **AI Analyzed** → **Assigned** (to an officer) → **In Progress** (field action) → **Resolved** (officer uploaded evidence) → **Verified** (confirmed by citizen). You can reopen a resolved complaint if the problem persists.';
  } else {
    fallbackReply =
      'I can help you report civic issues (potholes, garbage, water leakage, streetlights, drainage, open manholes), explain complaint status stages, check department routing, or look up your own complaint status when signed in.';
  }

  const contextSummary = `Departments:\n${deptLines}\n${complaintContext}`;
  return chatWithProvider({ message: text, contextSummary, fallbackReply });
}
