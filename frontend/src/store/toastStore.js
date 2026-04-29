import { create } from 'zustand';

let _idCounter = 0;

/**
 * Global toast notification store
 * Usage: useToastStore.getState().addToast({ type: 'success', message: 'Task created!' })
 * Or import the convenience helper: import { toast } from '../store/toastStore'
 */
const useToastStore = create((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = ++_idCounter;
    set((state) => ({
      toasts: [...state.toasts, { id, ...toast }],
    }));

    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, toast.duration || 4000);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

// ── Convenience helpers ────────────────────────────────────────────────────
export const toast = {
  success: (message, opts = {}) =>
    useToastStore.getState().addToast({ type: 'success', message, ...opts }),
  error: (message, opts = {}) =>
    useToastStore.getState().addToast({ type: 'error', message, ...opts }),
  warning: (message, opts = {}) =>
    useToastStore.getState().addToast({ type: 'warning', message, ...opts }),
  info: (message, opts = {}) =>
    useToastStore.getState().addToast({ type: 'info', message, ...opts }),
};

export default useToastStore;
