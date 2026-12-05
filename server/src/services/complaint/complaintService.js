import {
  listDepartments,
  listUsers,
  findUserById,
  findDepartmentById,
} from '../store/dataStore.js';

export async function enrichComplaintsForRole(complaints, role = 'citizen') {
  const [departments, users] = await Promise.all([
    listDepartments(false),
    listUsers({}),
  ]);
  const deptMap = Object.fromEntries(departments.map((d) => [String(d._id), d]));
  const userMap = Object.fromEntries(users.map((u) => [String(u._id), u]));

  return complaints.map((c) =>
    formatComplaintForRole(c, role, { deptMap, userMap })
  );
}

export async function enrichSingleComplaintForRole(complaint, role = 'citizen') {
  if (!complaint) return null;
  const [dept, officer, citizen] = await Promise.all([
    complaint.departmentId ? findDepartmentById(complaint.departmentId) : null,
    complaint.assignedOfficerId
      ? findUserById(complaint.assignedOfficerId)
      : null,
    complaint.citizenId ? findUserById(complaint.citizenId) : null,
  ]);
  const deptMap = dept ? { [String(dept._id)]: dept } : {};
  const userMap = {};
  if (officer) userMap[String(officer._id)] = officer;
  if (citizen) userMap[String(citizen._id)] = citizen;
  return formatComplaintForRole(complaint, role, { deptMap, userMap });
}

export function formatComplaintForRole(
  complaint,
  role = 'citizen',
  { deptMap = {}, userMap = {} } = {}
) {
  const dept = complaint.departmentId
    ? deptMap[String(complaint.departmentId)]
    : null;
  const officer = complaint.assignedOfficerId
    ? userMap[String(complaint.assignedOfficerId)]
    : null;
  const citizen = complaint.citizenId
    ? userMap[String(complaint.citizenId)]
    : null;

  const isStaff = role === 'officer' || role === 'admin';

  const base = {
    _id: complaint._id,
    complaintId: complaint.complaintId,
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    severity: complaint.severity,
    status: complaint.status,
    citizenId: complaint.citizenId,
    departmentId: complaint.departmentId,
    department: dept
      ? { _id: dept._id, name: dept.name, code: dept.code }
      : null,
    assignedOfficerId: complaint.assignedOfficerId,
    assignedOfficer: officer
      ? { _id: officer._id, name: officer.name, area: officer.area }
      : null,
    location: complaint.location,
    contactPreference: complaint.contactPreference,
    images: complaint.images || [],
    supportingEvidence: complaint.supportingEvidence || [],
    aiAnalysis: complaint.aiAnalysis || null,
    duplicateOf: complaint.duplicateOf || null,
    supporterCount: complaint.supporterCount || 1,
    timeline: (complaint.timeline || []).filter(
      (t) => isStaff || t.visibility !== 'internal'
    ),
    resolutionEvidence: complaint.resolutionEvidence || null,
    resolutionVerification: complaint.resolutionVerification || null,
    citizenFeedback: complaint.citizenFeedback || null,
    dueAt: complaint.dueAt,
    isDemoData: Boolean(complaint.isDemoData),
    createdAt: complaint.createdAt,
    updatedAt: complaint.updatedAt,
  };

  if (isStaff) {
    base.internalNotes = complaint.internalNotes || [];
    base.citizen = citizen
      ? {
          _id: citizen._id,
          name: citizen.name,
          preferredLanguage: citizen.preferredLanguage,
        }
      : null;
  }

  return base;
}

export function formatPublicMapComplaint(complaint, deptMap = {}) {
  const dept = complaint.departmentId
    ? deptMap[String(complaint.departmentId)]
    : null;

  // Never expose citizenId, internalNotes, contactPreference, or personal data
  return {
    _id: complaint._id,
    complaintId: complaint.complaintId,
    title: complaint.title,
    category: complaint.category,
    severity: complaint.severity,
    status: complaint.status,
    departmentName: dept?.name || 'Pending Routing',
    location: {
      area: complaint.location?.area || 'Varanasi',
      landmark: complaint.location?.landmark || '',
      latitude: complaint.location?.latitude ?? null,
      longitude: complaint.location?.longitude ?? null,
      isApproximate: Boolean(complaint.location?.isApproximate),
    },
    supporterCount: complaint.supporterCount || 1,
    isDemoData: Boolean(complaint.isDemoData),
    createdAt: complaint.createdAt,
  };
}
