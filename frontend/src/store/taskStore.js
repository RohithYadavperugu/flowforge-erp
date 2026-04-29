import { create } from 'zustand';
import { taskApi } from '../services/api';
import { toast } from './toastStore';

const useTaskStore = create((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async (params) => {
    set({ loading: true, error: null });
    try {
      const response = await taskApi.getAll(params);
      set({ tasks: response.data.data, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  createTask: async (taskData) => {
    try {
      const response = await taskApi.create(taskData);
      const newTask = response.data.data;
      set({ tasks: [newTask, ...get().tasks] });

      const synced = response.data.sheetsSync;
      toast.success(
        synced?.simulated
          ? `Task "${newTask.title}" created (Sheets: simulated)`
          : `Task "${newTask.title}" created & synced to Sheets ✓`
      );
      return { success: true, data: newTask };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  updateTaskStatus: async (id, status, notes) => {
    try {
      const response = await taskApi.updateStatus(id, { status, notes });
      const updatedTask = response.data.data;

      set({
        tasks: get().tasks.map((t) => (t._id === id ? updatedTask : t)),
      });

      const statusLabels = {
        in_progress: 'marked In Progress',
        completed: 'marked Complete ✓',
        failed: 'marked Failed',
      };
      toast.success(`Task ${statusLabels[status] || status}`);
      return { success: true, data: updatedTask };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  deleteTask: async (id) => {
    try {
      await taskApi.delete(id);
      set({ tasks: get().tasks.filter((t) => t._id !== id) });
      toast.info('Task deleted');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
}));

export default useTaskStore;
