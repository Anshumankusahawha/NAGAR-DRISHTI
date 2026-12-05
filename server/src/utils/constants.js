export const ROLES = ['citizen', 'officer', 'admin'];

export const CATEGORIES = [
  'garbage',
  'pothole',
  'water_leakage',
  'streetlight',
  'drainage',
  'open_manhole',
  'waterlogging',
  'other',
];

export const SEVERITIES = ['low', 'medium', 'high', 'critical'];

export const COMPLAINT_STATUSES = [
  'reported',
  'ai_analyzed',
  'assigned',
  'in_progress',
  'resolved',
  'verified',
  'reopened',
];

export const CATEGORY_LABELS = {
  garbage: 'Garbage Accumulation',
  pothole: 'Potholes & Damaged Roads',
  water_leakage: 'Water Leakage',
  streetlight: 'Broken Streetlight',
  drainage: 'Drainage Problem',
  open_manhole: 'Open Manhole',
  waterlogging: 'Waterlogging',
  other: 'Other Civic Issue',
};

export const DEPARTMENT_CATEGORY_MAP = {
  garbage: 'Sanitation Department',
  pothole: 'Road Maintenance Department',
  water_leakage: 'Water Supply Department',
  streetlight: 'Electrical Department',
  drainage: 'Drainage Department',
  open_manhole: 'Sewerage Department',
  waterlogging: 'Drainage Department',
  other: 'Municipal General Works',
};

export const ALLOWED_STATUS_TRANSITIONS = {
  reported: ['ai_analyzed', 'assigned', 'in_progress'],
  ai_analyzed: ['assigned', 'in_progress'],
  assigned: ['in_progress', 'resolved'],
  in_progress: ['resolved', 'assigned'],
  resolved: ['verified', 'reopened', 'in_progress'],
  verified: ['reopened'],
  reopened: ['assigned', 'in_progress', 'resolved'],
};
