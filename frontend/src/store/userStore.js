import { create } from 'zustand';
import { userApi } from '../services/api';
import { toast } from './toastStore';

const useUserStore = create((set, get) => ({
  users: [],
  loading: false,
  error: null,

  fetchUsers: async () => {
    set({ loading: true, error: null });
    try {
      const response = await userApi.getAll();
      set({ users: response.data.data, loading: false });
    } catch (error) {
      set({ loading: false, error: error.message });
    }
  },

  updateUser: async (id, data) => {
    try {
      const response = await userApi.update(id, data);
      set((state) => ({
        users: state.users.map((u) => (u._id === id ? response.data.data : u)),
      }));
      toast.success('User updated successfully');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  deactivateUser: async (id) => {
    try {
      await userApi.deactivate(id);
      set((state) => ({
        users: state.users.map((u) =>
          u._id === id ? { ...u, status: 'inactive' } : u
        ),
      }));
      toast.info('User deactivated');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
}));

export default useUserStore;
