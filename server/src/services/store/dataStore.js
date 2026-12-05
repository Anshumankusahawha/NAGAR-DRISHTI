import crypto from 'crypto';
import mongoose from 'mongoose';
import { getDbState } from '../../config/db.js';
import User from '../../models/User.js';
import Complaint from '../../models/Complaint.js';
import Department from '../../models/Department.js';
import Notification from '../../models/Notification.js';
import AuditLog from '../../models/AuditLog.js';
import { createSeedData } from '../../utils/seedData.js';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function generateObjectId() {
  return new mongoose.Types.ObjectId().toString();
}

// In-memory store used strictly when DEMO_MODE is active
let memoryStore = null;

function ensureMemoryStore() {
  if (!memoryStore) {
    memoryStore = createSeedData();
  }
  return memoryStore;
}

export function isDemoStoreActive() {
  return getDbState().mode === 'demo';
}

export async function resetDemoStore() {
  const seed = createSeedData();
  if (isDemoStoreActive()) {
    memoryStore = seed;
    return {
      mode: 'demo',
      counts: {
        departments: seed.departments.length,
        users: seed.users.length,
        complaints: seed.complaints.length,
      },
    };
  }

  // MongoDB mode reset
  await Promise.all([
    Department.deleteMany({}),
    User.deleteMany({}),
    Complaint.deleteMany({}),
    Notification.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);
  await Department.insertMany(seed.departments);
  await User.insertMany(seed.users);
  await Complaint.insertMany(seed.complaints);
  await Notification.insertMany(seed.notifications);
  await AuditLog.insertMany(seed.auditLogs);

  return {
    mode: 'mongodb',
    counts: {
      departments: seed.departments.length,
      users: seed.users.length,
      complaints: seed.complaints.length,
    },
  };
}

export async function seedDatabaseIfEmpty() {
  if (isDemoStoreActive()) {
    ensureMemoryStore();
    return;
  }
  const deptCount = await Department.countDocuments();
  const userCount = await User.countDocuments();
  if (deptCount === 0 && userCount === 0) {
    await resetDemoStore();
  }
}

function toStr(val) {
  if (!val) return null;
  if (typeof val === 'string') return val;
  if (val._id) return String(val._id);
  return String(val);
}

// --- Users ---
export async function findUserByEmail(email, includePassword = false) {
  const normalized = String(email || '').toLowerCase().trim();
  if (isDemoStoreActive()) {
    const user = ensureMemoryStore().users.find(
      (u) => u.email.toLowerCase() === normalized
    );
    if (!user) return null;
    const copy = clone(user);
    if (!includePassword) delete copy.passwordHash;
    return copy;
  }
  const query = User.findOne({ email: normalized });
  if (includePassword) query.select('+passwordHash');
  const doc = await query.lean();
  if (!doc) return null;
  return { ...doc, _id: String(doc._id) };
}

export async function findUserById(id) {
  if (!id) return null;
  if (isDemoStoreActive()) {
    const user = ensureMemoryStore().users.find((u) => String(u._id) === String(id));
    if (!user) return null;
    const copy = clone(user);
    delete copy.passwordHash;
    return copy;
  }
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = await User.findById(id).lean();
  if (!doc) return null;
  return { ...doc, _id: String(doc._id) };
}

export async function createUser(data) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const now = new Date().toISOString();
    const user = {
      _id: generateObjectId(),
      name: data.name,
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      role: data.role || 'citizen',
      preferredLanguage: data.preferredLanguage || 'en',
      phone: data.phone || '',
      departmentId: data.departmentId || null,
      area: data.area || '',
      isVerified: true,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(user);
    const copy = clone(user);
    delete copy.passwordHash;
    return copy;
  }
  const doc = await User.create(data);
  const obj = doc.toObject();
  delete obj.passwordHash;
  return { ...obj, _id: String(obj._id) };
}

export async function updateUserById(id, updates) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const idx = store.users.findIndex((u) => String(u._id) === String(id));
    if (idx === -1) return null;
    store.users[idx] = {
      ...store.users[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    const copy = clone(store.users[idx]);
    delete copy.passwordHash;
    return copy;
  }
  const doc = await User.findByIdAndUpdate(id, updates, { new: true }).lean();
  if (!doc) return null;
  return { ...doc, _id: String(doc._id) };
}

export async function listUsers(filter = {}) {
  if (isDemoStoreActive()) {
    let users = ensureMemoryStore().users.map((u) => {
      const copy = clone(u);
      delete copy.passwordHash;
      return copy;
    });
    if (filter.role) users = users.filter((u) => u.role === filter.role);
    if (filter.departmentId) {
      users = users.filter(
        (u) => String(u.departmentId) === String(filter.departmentId)
      );
    }
    return users;
  }
  const docs = await User.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map((d) => ({ ...d, _id: String(d._id) }));
}

// --- Departments ---
export async function listDepartments(activeOnly = false) {
  if (isDemoStoreActive()) {
    let depts = clone(ensureMemoryStore().departments);
    if (activeOnly) depts = depts.filter((d) => d.isActive !== false);
    return depts;
  }
  const query = activeOnly ? { isActive: true } : {};
  const docs = await Department.find(query).sort({ name: 1 }).lean();
  return docs.map((d) => ({ ...d, _id: String(d._id) }));
}

export async function findDepartmentById(id) {
  if (!id) return null;
  if (isDemoStoreActive()) {
    const dept = ensureMemoryStore().departments.find(
      (d) => String(d._id) === String(id)
    );
    return dept ? clone(dept) : null;
  }
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = await Department.findById(id).lean();
  return doc ? { ...doc, _id: String(doc._id) } : null;
}

export async function findDepartmentByNameOrCategory(name, category) {
  const depts = await listDepartments(true);
  if (name) {
    const exact = depts.find(
      (d) => d.name.toLowerCase() === String(name).toLowerCase()
    );
    if (exact) return exact;
  }
  if (category) {
    const byCat = depts.find(
      (d) => Array.isArray(d.categories) && d.categories.includes(category)
    );
    if (byCat) return byCat;
  }
  return depts[0] || null;
}

export async function createDepartment(data) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const now = new Date().toISOString();
    const dept = {
      _id: generateObjectId(),
      name: data.name,
      code:
        data.code ||
        data.name
          .replace(/[^A-Za-z]/g, '')
          .slice(0, 3)
          .toUpperCase() ||
        crypto.randomBytes(2).toString('hex').toUpperCase(),
      description: data.description || '',
      categories: data.categories || [],
      contactEmail: data.contactEmail || '',
      slaHours: Number(data.slaHours) || 48,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    store.departments.push(dept);
    return clone(dept);
  }
  const doc = await Department.create(data);
  const obj = doc.toObject();
  return { ...obj, _id: String(obj._id) };
}

export async function updateDepartmentById(id, updates) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const idx = store.departments.findIndex((d) => String(d._id) === String(id));
    if (idx === -1) return null;
    store.departments[idx] = {
      ...store.departments[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return clone(store.departments[idx]);
  }
  const doc = await Department.findByIdAndUpdate(id, updates, { new: true }).lean();
  return doc ? { ...doc, _id: String(doc._id) } : null;
}

// --- Complaints ---
function matchesComplaintFilters(c, filters = {}) {
  if (filters.citizenId && toStr(c.citizenId) !== String(filters.citizenId)) {
    return false;
  }
  if (
    filters.assignedOfficerId &&
    toStr(c.assignedOfficerId) !== String(filters.assignedOfficerId)
  ) {
    return false;
  }
  if (
    filters.departmentId &&
    toStr(c.departmentId) !== String(filters.departmentId)
  ) {
    return false;
  }
  if (filters.category && c.category !== filters.category) return false;
  if (filters.severity && c.severity !== filters.severity) return false;
  if (filters.status) {
    if (Array.isArray(filters.status)) {
      if (!filters.status.includes(c.status)) return false;
    } else if (c.status !== filters.status) {
      return false;
    }
  }
  if (filters.area) {
    const areaLower = filters.area.toLowerCase();
    const locArea = (c.location?.area || '').toLowerCase();
    const locAddr = (c.location?.address || '').toLowerCase();
    if (!locArea.includes(areaLower) && !locAddr.includes(areaLower)) {
      return false;
    }
  }
  if (filters.overdueOnly) {
    const isActive = !['resolved', 'verified'].includes(c.status);
    const isPastDue = c.dueAt && new Date(c.dueAt).getTime() < Date.now();
    if (!isActive || !isPastDue) return false;
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    const haystack = [
      c.complaintId,
      c.title,
      c.description,
      c.location?.area,
      c.location?.address,
      c.location?.landmark,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

export async function listComplaints(filters = {}, options = {}) {
  const { page = 1, limit = 50, sortBy = 'createdAt', sortOrder = 'desc' } = options;

  let items;
  if (isDemoStoreActive()) {
    items = clone(ensureMemoryStore().complaints).filter((c) =>
      matchesComplaintFilters(c, filters)
    );
  } else {
    const mongoQuery = {};
    if (filters.citizenId) mongoQuery.citizenId = filters.citizenId;
    if (filters.assignedOfficerId)
      mongoQuery.assignedOfficerId = filters.assignedOfficerId;
    if (filters.departmentId) mongoQuery.departmentId = filters.departmentId;
    if (filters.category) mongoQuery.category = filters.category;
    if (filters.severity) mongoQuery.severity = filters.severity;
    if (filters.status) {
      mongoQuery.status = Array.isArray(filters.status)
        ? { $in: filters.status }
        : filters.status;
    }
    const docs = await Complaint.find(mongoQuery).lean();
    items = docs
      .map((d) => ({
        ...d,
        _id: String(d._id),
        citizenId: toStr(d.citizenId),
        departmentId: toStr(d.departmentId),
        assignedOfficerId: toStr(d.assignedOfficerId),
      }))
      .filter((c) => matchesComplaintFilters(c, filters));
  }

  items.sort((a, b) => {
    const valA = new Date(a[sortBy] || a.createdAt).getTime();
    const valB = new Date(b[sortBy] || b.createdAt).getTime();
    return sortOrder === 'asc' ? valA - valB : valB - valA;
  });

  const total = items.length;
  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(200, Math.max(1, Number(limit) || 50));
  const start = (pageNum - 1) * pageSize;
  const paginated = items.slice(start, start + pageSize);

  return {
    items: paginated,
    total,
    page: pageNum,
    limit: pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function findComplaintByIdOrCode(idOrCode) {
  if (!idOrCode) return null;
  if (isDemoStoreActive()) {
    const found = ensureMemoryStore().complaints.find(
      (c) =>
        String(c._id) === String(idOrCode) ||
        c.complaintId.toLowerCase() === String(idOrCode).toLowerCase()
    );
    return found ? clone(found) : null;
  }
  const query = mongoose.isValidObjectId(idOrCode)
    ? { $or: [{ _id: idOrCode }, { complaintId: idOrCode }] }
    : { complaintId: new RegExp(`^${String(idOrCode).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
  const doc = await Complaint.findOne(query).lean();
  if (!doc) return null;
  return {
    ...doc,
    _id: String(doc._id),
    citizenId: toStr(doc.citizenId),
    departmentId: toStr(doc.departmentId),
    assignedOfficerId: toStr(doc.assignedOfficerId),
  };
}

export async function generateNextComplaintCode() {
  const { items } = await listComplaints({}, { page: 1, limit: 200 });
  let maxNum = 1022;
  for (const c of items) {
    const match = String(c.complaintId || '').match(/ND-VNS-(\d+)/i);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `ND-VNS-${maxNum + 1}`;
}

export async function createComplaint(data) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const now = new Date().toISOString();
    const complaint = {
      ...data,
      _id: generateObjectId(),
      createdAt: now,
      updatedAt: now,
    };
    store.complaints.unshift(complaint);
    return clone(complaint);
  }
  const doc = await Complaint.create(data);
  const obj = doc.toObject();
  return {
    ...obj,
    _id: String(obj._id),
    citizenId: toStr(obj.citizenId),
    departmentId: toStr(obj.departmentId),
    assignedOfficerId: toStr(obj.assignedOfficerId),
  };
}

export async function updateComplaintById(id, updates) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const idx = store.complaints.findIndex(
      (c) => String(c._id) === String(id) || c.complaintId === id
    );
    if (idx === -1) return null;
    store.complaints[idx] = {
      ...store.complaints[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return clone(store.complaints[idx]);
  }
  const doc = await Complaint.findByIdAndUpdate(id, updates, { new: true }).lean();
  if (!doc) return null;
  return {
    ...doc,
    _id: String(doc._id),
    citizenId: toStr(doc.citizenId),
    departmentId: toStr(doc.departmentId),
    assignedOfficerId: toStr(doc.assignedOfficerId),
  };
}

// --- Notifications ---
export async function listNotificationsForUser(userId) {
  if (isDemoStoreActive()) {
    return clone(
      ensureMemoryStore().notifications.filter(
        (n) => String(n.userId) === String(userId)
      )
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  const docs = await Notification.find({ userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return docs.map((d) => ({ ...d, _id: String(d._id), userId: toStr(d.userId) }));
}

export async function createNotification(data) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const now = new Date().toISOString();
    const notif = {
      _id: generateObjectId(),
      userId: String(data.userId),
      title: data.title,
      message: data.message,
      complaintId: data.complaintId || null,
      read: false,
      createdAt: now,
      updatedAt: now,
    };
    store.notifications.unshift(notif);
    return clone(notif);
  }
  const doc = await Notification.create(data);
  const obj = doc.toObject();
  return { ...obj, _id: String(obj._id), userId: toStr(obj.userId) };
}

export async function markNotificationRead(id, userId) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const item = store.notifications.find(
      (n) => String(n._id) === String(id) && String(n.userId) === String(userId)
    );
    if (!item) return null;
    item.read = true;
    return clone(item);
  }
  const doc = await Notification.findOneAndUpdate(
    { _id: id, userId },
    { read: true },
    { new: true }
  ).lean();
  return doc ? { ...doc, _id: String(doc._id) } : null;
}

// --- Audit Logs ---
export async function createAuditLog(entry) {
  if (isDemoStoreActive()) {
    const store = ensureMemoryStore();
    const log = {
      _id: generateObjectId(),
      actorId: String(entry.actorId || 'system'),
      actorName: entry.actorName || 'System',
      actorRole: entry.actorRole || 'system',
      action: entry.action,
      entityType: entry.entityType,
      entityId: String(entry.entityId),
      metadata: entry.metadata || {},
      timestamp: new Date().toISOString(),
    };
    store.auditLogs.unshift(log);
    return clone(log);
  }
  const doc = await AuditLog.create(entry);
  const obj = doc.toObject();
  return { ...obj, _id: String(obj._id) };
}

export async function listAuditLogs(limit = 100) {
  if (isDemoStoreActive()) {
    return clone(ensureMemoryStore().auditLogs)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }
  const docs = await AuditLog.find({})
    .sort({ timestamp: -1 })
    .limit(limit)
    .lean();
  return docs.map((d) => ({ ...d, _id: String(d._id) }));
}
