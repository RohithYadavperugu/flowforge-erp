import { create } from 'zustand';

const useNotificationStore = create((set) => ({
  notifications: [],

  addNotification: (notification) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification = {
      id,
      read: false,
      timestamp: new Date(),
      ...notification
    };
    set((state) => ({
      notifications: [newNotification, ...state.notifications]
    }));
    return id;
  },

  markAsRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    }));
  },

  clearAll: () => set({ notifications: [] }),
}));

export default useNotificationStore;
