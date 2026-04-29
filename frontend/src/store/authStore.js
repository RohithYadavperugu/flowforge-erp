import { create } from 'zustand';
import { authApi } from '../services/api';

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  loading: true,
  error: null,

  login: async (credentials) => {
    try {
      set({ loading: true, error: null });
      const response = await authApi.login(credentials);
      const { token, data } = response.data;
      localStorage.setItem('token', token);
      set({ user: data.user, token, isAuthenticated: true, loading: false, error: null });
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.error || 'Login failed. Please check your credentials.';
      set({ loading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  signup: async (userData) => {
    try {
      const response = await authApi.signup(userData);
      const { token, data } = response.data;
      // Always store token and set authenticated — App.jsx checks user.status
      // to show PendingApprovalScreen for pending users
      localStorage.setItem('token', token);
      set({ user: data.user, token, isAuthenticated: true, loading: false });
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Registration failed' };
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false, loading: false, error: null });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      set({ loading: false });
      return;
    }
    try {
      const response = await authApi.verify();
      set({ user: response.data.user, isAuthenticated: true, loading: false });
    } catch (error) {
      localStorage.removeItem('token');
      set({ user: null, token: null, isAuthenticated: false, loading: false });
    }
  },
}));

export default useAuthStore;
