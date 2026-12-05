export const VARANASI_CENTER = [25.3176, 82.9739];

export const VARANASI_LOCALITIES = [
  { name: 'Lanka', lat: 25.2797, lng: 82.9996 },
  { name: 'Assi Ghat', lat: 25.2896, lng: 83.0067 },
  { name: 'Godowlia', lat: 25.3091, lng: 83.0082 },
  { name: 'Sigra', lat: 25.3106, lng: 82.9879 },
  { name: 'Cantt', lat: 25.3266, lng: 82.9862 },
  { name: 'Bhelupur', lat: 25.2994, lng: 82.9964 },
  { name: 'Chowk', lat: 25.3168, lng: 83.0124 },
  { name: 'Sarnath', lat: 25.3765, lng: 83.0226 },
  { name: 'Mahmoorganj', lat: 25.3027, lng: 82.9789 },
  { name: 'Pandeypur', lat: 25.3492, lng: 82.9935 },
  { name: 'Durgakund', lat: 25.2889, lng: 82.9992 },
  { name: 'Nadesar', lat: 25.3315, lng: 82.9905 },
];

export const CATEGORIES = [
  { value: 'garbage', label: 'Garbage Accumulation', dept: 'Sanitation Department', color: '#EA580C' },
  { value: 'pothole', label: 'Potholes & Damaged Roads', dept: 'Road Maintenance Department', color: '#DC2626' },
  { value: 'water_leakage', label: 'Water Leakage', dept: 'Water Supply Department', color: '#0284C7' },
  { value: 'streetlight', label: 'Broken Streetlight', dept: 'Electrical Department', color: '#CA8A04' },
  { value: 'drainage', label: 'Drainage Problem', dept: 'Drainage Department', color: '#0D9488' },
  { value: 'open_manhole', label: 'Open Manhole', dept: 'Sewerage Department', color: '#991B1B' },
  { value: 'waterlogging', label: 'Waterlogging', dept: 'Drainage Department', color: '#2563EB' },
  { value: 'other', label: 'Other Civic Issue', dept: 'Municipal General Works', color: '#475569' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]));

export const STATUS_CONFIG = {
  reported: { label: 'Reported', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300', dot: '#64748B' },
  ai_analyzed: { label: 'AI Analyzed', bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', dot: '#0284C7' },
  assigned: { label: 'Assigned', bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', dot: '#4F46E5' },
  in_progress: { label: 'In Progress', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', dot: '#D97706' },
  resolved: { label: 'Resolved', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: '#059669' },
  verified: { label: 'Verified', bg: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-200', dot: '#0F766E' },
  reopened: { label: 'Reopened', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: '#E11D48' },
};

export const SEVERITY_CONFIG = {
  low: { label: 'Low', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' },
  medium: { label: 'Medium', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  high: { label: 'High', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  critical: { label: 'Critical', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
};

export const DEMO_ACCOUNTS = [
  { role: 'Citizen', email: 'citizen@nagardrishti.demo', password: 'Demo@1234', note: 'Aarav Pandey (Varanasi Citizen)' },
  { role: 'Officer (Sanitation)', email: 'officer.sanitation@nagardrishti.demo', password: 'Demo@1234', note: 'Rajeshwar Mishra' },
  { role: 'Officer (Roads/Infra)', email: 'officer.infra@nagardrishti.demo', password: 'Demo@1234', note: 'Ananya Srivastava' },
  { role: 'Admin', email: 'admin@nagardrishti.demo', password: 'Demo@1234', note: 'Vikramaditya Tiwari' },
];
