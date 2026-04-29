import React, { useState, useEffect, useMemo } from 'react';
import useTaskStore from '../store/taskStore';
import useAuthStore from '../store/authStore';
import KPICard from '../components/KPICard';
import SkeletonLoader from '../components/SkeletonLoader';
import DeadlineTimer from '../components/DeadlineTimer';
import { 
  ClipboardList, CheckCircle2, Clock, 
  AlertTriangle, LayoutGrid, List, 
  RefreshCw, ChevronRight, Play, CheckCircle,
  AlertCircle, Zap, X, Calendar, Flag, User
} from 'lucide-react';
import { toast } from 'react-toastify';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', dot: 'bg-amber-500' },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', dot: 'bg-blue-500 animate-pulse' },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', dot: 'bg-emerald-500' },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', dot: 'bg-red-500' },
};

const PRIORITY_STRIP = {
  high: 'bg-red-500',
  medium: 'bg-amber-500',
  low: 'bg-emerald-500',
};

const EmployeeDashboard = () => {
  const { user } = useAuthStore();
  const { tasks, loading, fetchTasks, updateTaskStatus } = useTaskStore();
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedTask, setSelectedTask] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const active = tasks.filter(t => t.status === 'in_progress').length;
    const overdue = tasks.filter(t => t.status !== 'completed' && t.status !== 'failed' && new Date(t.deadline) < new Date()).length;
    const completionRate = total ? Math.round((completed / total) * 100) : 0;
    return { total, completed, active, overdue, completionRate };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    let list = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);
    return list.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  }, [tasks, filter]);

  const handleStatusUpdate = async (taskId, newStatus) => {
    setUpdatingId(taskId);
    const res = await updateTaskStatus(taskId, newStatus);
    if (res.success && selectedTask?._id === taskId) {
      setSelectedTask(prev => ({ ...prev, status: newStatus }));
    }
    setUpdatingId(null);
  };

  if (loading && tasks.length === 0) return <SkeletonLoader />;

  const FILTER_TABS = [
    { id: 'all', label: 'All Tasks' },
    { id: 'pending', label: 'Pending' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'completed', label: 'Completed' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* ── Header: Operative Terminal (Blue Theme) ── */}
      <div className="bg-blue-600 dark:bg-blue-700 p-8 rounded-2xl border border-blue-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full pointer-events-none"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-16 h-16 bg-black rounded-xl flex items-center justify-center text-blue-500 shadow-2xl">
            <Zap size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Operative Console
            </h1>
            <p className="text-blue-100 font-bold flex items-center gap-2 mt-1">
              {user.name} · <span className="text-white font-black">{user.department}</span> · {stats.total} tasks active
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <button onClick={() => { fetchTasks(); toast.success('Tasks synced'); }}
            className="w-12 h-12 bg-black/20 hover:bg-black/30 border border-white/10 rounded-xl flex items-center justify-center text-white transition-all backdrop-blur-md">
            <RefreshCw size={20} />
          </button>
          <div className="flex items-center gap-2 px-6 py-3 bg-black text-blue-500 rounded-xl font-black text-xs uppercase tracking-widest shadow-2xl">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            System Online
          </div>
        </div>
      </div>

      {/* ── Overdue Alert ── */}
      {stats.overdue > 0 && (
        <div className="bg-gradient-to-r from-red-500 to-rose-500 p-5 rounded-2xl flex items-center justify-between text-white shadow-xl shadow-red-500/20 animate-in slide-in-from-top-2 duration-400">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <AlertCircle size={22} />
            </div>
            <div>
              <p className="font-black tracking-tight">🚨 {stats.overdue} Task{stats.overdue > 1 ? 's' : ''} Overdue</p>
              <p className="text-red-100 text-xs font-medium">Immediate action required — contact your manager</p>
            </div>
          </div>
          <button onClick={() => setFilter('in_progress')} className="bg-white/20 hover:bg-white/30 px-5 py-2.5 rounded-xl text-sm font-black transition-all active:scale-95">
            View Active →
          </button>
        </div>
      )}

      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Tasks" value={stats.total} icon={<ClipboardList size={20} />} color="blue" />
        <KPICard label="In Progress" value={stats.active} icon={<Clock size={20} />} color="indigo" />
        <KPICard label="Completed" value={stats.completed} icon={<CheckCircle2 size={20} />} color="emerald" />
        <KPICard label="Overdue" value={stats.overdue} icon={<AlertTriangle size={20} />} color="red" />
      </div>

      {/* ── Tasks Workspace ── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-xl shadow-slate-200/30 dark:shadow-none overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl gap-1 flex-wrap">
            {FILTER_TABS.map(f => (
              <button key={f.id} onClick={() => setFilter(f.id)}
                className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all ${
                  filter === f.id 
                   ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' 
                   : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}>
                {f.label}
                {f.id === 'all' ? ` (${tasks.length})` : ` (${tasks.filter(t => t.status === f.id).length})`}
              </button>
            ))}
          </div>
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1">
            <button onClick={() => setViewMode('grid')}
              className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-400'}`}>
              <LayoutGrid size={16} />
            </button>
            <button onClick={() => setViewMode('list')}
              className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-400'}`}>
              <List size={16} />
            </button>
          </div>
        </div>

        {/* Task Content */}
        <div className="p-8">
          {filteredTasks.length === 0 ? (
            <div className="py-24 text-center">
              <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <ClipboardList size={36} className="text-slate-300 dark:text-slate-600" />
              </div>
              <h3 className="text-xl font-black text-slate-400 mb-2">No tasks in this category</h3>
              <p className="text-slate-300 dark:text-slate-600 font-medium">Tasks assigned by your manager will appear here.</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredTasks.map(task => {
                const isOverdue = task.status !== 'completed' && task.status !== 'failed' && new Date(task.deadline) < new Date();
                return (
                  <div key={task._id} onClick={() => setSelectedTask(task)}
                    className={`relative bg-slate-50 dark:bg-slate-800/50 border rounded-3xl p-6 cursor-pointer group transition-all hover:shadow-xl hover:-translate-y-1 ${
                      isOverdue 
                        ? 'border-red-200 dark:border-red-800 hover:border-red-400 dark:hover:border-red-600' 
                        : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700'
                    }`}>
                    {/* Priority Strip */}
                    <div className={`absolute top-0 left-0 w-1 h-full rounded-l-3xl ${PRIORITY_STRIP[task.priority] || 'bg-slate-300'}`}></div>
                    
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${STATUS_CONFIG[task.status]?.dot}`}></div>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md ${STATUS_CONFIG[task.status]?.color}`}>
                          {STATUS_CONFIG[task.status]?.label}
                        </span>
                      </div>
                      <ChevronRight className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" size={16} />
                    </div>
                    
                    <h3 className="text-base font-black text-slate-900 dark:text-white mb-2 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{task.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium line-clamp-2 mb-5 leading-relaxed">{task.description}</p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
                      <DeadlineTimer deadline={task.deadline} status={task.status} />
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                        task.priority === 'high' ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' :
                        task.priority === 'medium' ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400' :
                        'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}>{task.priority}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTasks.map(task => (
                <div key={task._id} onClick={() => setSelectedTask(task)}
                  className="py-5 flex items-center justify-between group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/30 -mx-4 px-4 rounded-2xl transition-all">
                  <div className="flex items-center gap-5">
                    <div className={`w-1.5 h-10 rounded-full ${PRIORITY_STRIP[task.priority] || 'bg-slate-300'}`}></div>
                    <div className={`w-2.5 h-2.5 rounded-full ${STATUS_CONFIG[task.status]?.dot}`}></div>
                    <div>
                      <h4 className="font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-sm">{task.title}</h4>
                      <p className="text-xs text-slate-400 font-medium capitalize">{task.priority} priority · {task.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <DeadlineTimer deadline={task.deadline} status={task.status} />
                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${STATUS_CONFIG[task.status]?.color}`}>
                      {STATUS_CONFIG[task.status]?.label}
                    </span>
                    <ChevronRight className="text-slate-300 group-hover:text-indigo-500 transition-all" size={18} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Task Detail Modal ── */}
      {selectedTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className={`h-2 ${PRIORITY_STRIP[selectedTask.priority] || 'bg-slate-300'}`}></div>
            <div className="p-8 pb-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${STATUS_CONFIG[selectedTask.status]?.dot}`}></div>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${STATUS_CONFIG[selectedTask.status]?.color}`}>
                    {STATUS_CONFIG[selectedTask.status]?.label}
                  </span>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                    selectedTask.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    selectedTask.priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}>{selectedTask.priority} Priority</span>
                </div>
                <button onClick={() => setSelectedTask(null)} className="w-9 h-9 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl flex items-center justify-center text-slate-500 transition-all">
                  <X size={16} />
                </button>
              </div>

              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-3 leading-tight">{selectedTask.title}</h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8">{selectedTask.description || 'No description provided.'}</p>

              {/* Task Meta */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar size={12} className="text-slate-400" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Due Date</p>
                  </div>
                  <p className="font-black text-slate-900 dark:text-white text-sm">
                    {selectedTask.deadline ? new Date(selectedTask.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No deadline'}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock size={12} className="text-slate-400" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Time Left</p>
                  </div>
                  <DeadlineTimer deadline={selectedTask.deadline} status={selectedTask.status} />
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <User size={12} className="text-slate-400" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</p>
                  </div>
                  <p className="font-black text-slate-900 dark:text-white text-sm">{selectedTask.department}</p>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedTask.status !== 'completed' && selectedTask.status !== 'failed' && (
                <div className="flex gap-3">
                  {selectedTask.status !== 'in_progress' ? (
                    <button onClick={() => handleStatusUpdate(selectedTask._id, 'in_progress')}
                      disabled={updatingId === selectedTask._id}
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98]">
                      {updatingId === selectedTask._id ? 'Starting...' : <><Play size={18} /> Start Task</>}
                    </button>
                  ) : (
                    <button onClick={() => handleStatusUpdate(selectedTask._id, 'completed')}
                      disabled={updatingId === selectedTask._id}
                      className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-500/20 transition-all active:scale-[0.98]">
                      {updatingId === selectedTask._id ? 'Completing...' : <><CheckCircle size={18} /> Mark Complete</>}
                    </button>
                  )}
                  <button onClick={() => handleStatusUpdate(selectedTask._id, 'failed')}
                    disabled={updatingId === selectedTask._id}
                    className="px-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-black rounded-2xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-all active:scale-[0.98]">
                    Failed
                  </button>
                </div>
              )}
              
              {selectedTask.status === 'completed' && (
                <div className="p-5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-2xl flex items-center gap-4 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 size={28} />
                  <div>
                    <p className="font-black">Task Completed Successfully</p>
                    <p className="text-sm font-medium opacity-70">This task has been logged and reported to your manager.</p>
                  </div>
                </div>
              )}
              
              {selectedTask.status === 'failed' && (
                <div className="p-5 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-2xl flex items-center gap-4 text-red-700 dark:text-red-400">
                  <AlertCircle size={28} />
                  <div>
                    <p className="font-black">Task Marked as Failed</p>
                    <p className="text-sm font-medium opacity-70">Your manager has been notified. Please follow up.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
