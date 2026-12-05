import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nd_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      error.message ||
      'Request failed. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateMe: (payload) => api.patch('/auth/me', payload).then((r) => r.data),
  markNotificationRead: (id) =>
    api.patch(`/auth/notifications/${id}/read`).then((r) => r.data),
};

export const publicApi = {
  getStatus: () => api.get('/public/status').then((r) => r.data),
  getStats: () => api.get('/public/stats').then((r) => r.data),
  getMapComplaints: (params) =>
    api.get('/public/complaints/map', { params }).then((r) => r.data),
  getDepartments: () => api.get('/public/departments').then((r) => r.data),
  resetDemo: () => api.post('/public/reset-demo').then((r) => r.data),
};

export const complaintApi = {
  list: (params) => api.get('/complaints', { params }).then((r) => r.data),
  getById: (id) => api.get(`/complaints/${id}`).then((r) => r.data),
  create: (formData) =>
    api
      .post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  update: (id, payload) =>
    api.patch(`/complaints/${id}`, payload).then((r) => r.data),
  addEvidence: (id, formData) =>
    api
      .post(`/complaints/${id}/evidence`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  submitFeedback: (id, payload) =>
    api.post(`/complaints/${id}/feedback`, payload).then((r) => r.data),
  reopen: (id, payload) =>
    api.post(`/complaints/${id}/reopen`, payload).then((r) => r.data),
  assign: (id, payload) =>
    api.post(`/complaints/${id}/assign`, payload).then((r) => r.data),
  updateStatus: (id, payload) =>
    api.post(`/complaints/${id}/status`, payload).then((r) => r.data),
  support: (id) => api.post(`/complaints/${id}/support`).then((r) => r.data),
};

export const aiApi = {
  analyzeComplaint: (formData) =>
    api
      .post('/ai/analyze-complaint', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  detectDuplicates: (payload) =>
    api.post('/ai/detect-duplicates', payload).then((r) => r.data),
  verifyResolution: (formData) =>
    api
      .post('/ai/verify-resolution', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  chat: (message) => api.post('/ai/chat', { message }).then((r) => r.data),
};

export const officerApi = {
  getDashboard: () => api.get('/officer/dashboard').then((r) => r.data),
  getComplaints: (params) =>
    api.get('/officer/complaints', { params }).then((r) => r.data),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data),
  updateUser: (id, payload) =>
    api.patch(`/admin/users/${id}`, payload).then((r) => r.data),
  getDepartments: () => api.get('/admin/departments').then((r) => r.data),
  createDepartment: (payload) =>
    api.post('/admin/departments', payload).then((r) => r.data),
  updateDepartment: (id, payload) =>
    api.patch(`/admin/departments/${id}`, payload).then((r) => r.data),
  getAuditLogs: (params) =>
    api.get('/admin/audit-logs', { params }).then((r) => r.data),
  resetDemo: () => api.post('/admin/reset-demo').then((r) => r.data),
};

export default api;
