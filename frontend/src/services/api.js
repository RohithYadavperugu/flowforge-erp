import axios from 'axios';
import { toast } from '../store/toastStore';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request interceptor: attach JWT ──────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: unified error toasts ───────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    // Show error toast for non-401 errors (401 = handled by auth store)
    if (error.response?.status !== 401) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

// ─────────────────────────────────────────────────────────────────────────
// Auth API
// ─────────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  signup: (userData) => api.post('/auth/signup', userData),
  verify: () => api.get('/auth/verify'),
  updatePassword: (data) => api.patch('/auth/updateMyPassword', data),
};

// ─────────────────────────────────────────────────────────────────────────
// Task API
// ─────────────────────────────────────────────────────────────────────────
export const taskApi = {
  getAll: (params) => api.get('/tasks', { params }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (taskData) => api.post('/tasks', taskData),
  update: (id, taskData) => api.patch(`/tasks/${id}`, taskData),
  updateStatus: (id, statusData) => api.patch(`/tasks/${id}/status`, statusData),
  delete: (id) => api.delete(`/tasks/${id}`),
};

// ─────────────────────────────────────────────────────────────────────────
// Analytics API
// ─────────────────────────────────────────────────────────────────────────
export const analyticsApi = {
  getGlobal: () => api.get('/analytics/global'),
  getEmployee: (id) => api.get(`/analytics/employee/${id}`),
  getMe: () => api.get('/analytics/me'),
};

// ─────────────────────────────────────────────────────────────────────────
// User API
// ─────────────────────────────────────────────────────────────────────────
export const userApi = {
  getAll: () => api.get('/users'),
  getMe: () => api.get('/users/me'),
  update: (id, data) => api.patch(`/users/${id}`, data),
  deactivate: (id) => api.delete(`/users/${id}`),
};

// ─────────────────────────────────────────────────────────────────────────
// Google Sheets API
// ─────────────────────────────────────────────────────────────────────────
export const sheetsApi = {
  sync: () => api.post('/sheets/sync'),
  getStatus: () => api.get('/sheets/status'),
  getConfig: () => api.get('/sheets/config'),
  triggerDeadlineCheck: () => api.post('/sheets/deadline-check'),
};

export default api;
