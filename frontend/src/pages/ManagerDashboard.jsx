import React, { useState, useEffect, useMemo } from 'react';
import useAuthStore from '../store/authStore';
import useTaskStore from '../store/taskStore';
import KPICard from '../components/KPICard';
import SkeletonLoader from '../components/SkeletonLoader';
import DeadlineTimer from '../components/DeadlineTimer';
import { 
  Plus, Users, Clock, CheckCircle2, 
  AlertCircle, RefreshCw, X,
  Calendar, Layout, Briefcase, History,
  UserCheck, ChevronDown, CheckCircle, Activity
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const PRIORITY_CONFIG = {
  low: { label: 'Low', class: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' },
  medium: { label: 'Medium', class: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  high: { label: 'High', class: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const ManagerDashboard = () => {
  const { user } = useAuthStore();
  const { tasks, loading, fetchTasks, createTask } = useTaskStore();
  const [teamMembers, setTeamMembers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('tasks');
  const [creating, setCreating] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '', description: '', assignedTo: '', deadline: '', priority: 'medium',
  });

  useEffect(() => {
    fetchTasks({ department: user.department });
    fetchTeam();
  }, [user.department]);

  const fetchTeam = async () => {
    try {
      const res = await api.get(`/users`);
      setTeamMembers(res.data.data || res.data);
    } catch (err) {
      toast.error('Failed to sync team data');
    }
  };

  const handleApproveStaff = async (userId) => {
    try {
      await api.patch(`/users/${userId}/approve`);
      toast.success('✅ Staff member authorized');
      fetchTeam();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Authorization failed');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return toast.error('Task title is required');
    if (!newTask.assignedTo) return toast.error('Please select an operative');
    if (!newTask.deadline) return toast.error('Please set a deadline');
    setCreating(true);
    const result = await createTask({ ...newTask, department: user.department });
    setCreating(false);
    if (result.success) {
      setShowModal(false);
      setNewTask({ title: '', description: '', assignedTo: '', deadline: '', priority: 'medium' });
      toast.success('📋 Task deployed to operative');
    }
  };

  const stats = useMemo(() => {
    const deptTasks = tasks.filter(t => t.department === user.department);
    const active = deptTasks.filter(t => t.status !== 'completed' && t.status !== 'failed');
    const completed = deptTasks.filter(t => t.status === 'completed');
    const overdue = active.filter(t => new Date(t.deadline) < new Date());
    return {
      active: active.length, completed: completed.length, overdue: overdue.length,
      completionRate: deptTasks.length ? Math.round((completed.length / deptTasks.length) * 100) : 0,
      total: deptTasks.length,
    };
  }, [tasks, user.department]);

  const activeTasks = tasks.filter(t => t.department === user.department && t.status !== 'completed' && t.status !== 'failed');
  const historyTasks = tasks.filter(t => t.department === user.department && (t.status === 'completed' || t.status === 'failed'));
  const activeTeam = teamMembers.filter(u => u.status === 'active');
  const pendingTeam = teamMembers.filter(u => u.status === 'pending_approval');

  const TABS = [
    { id: 'tasks', label: 'Active Tasks', icon: <Briefcase size={15} />, count: activeTasks.length },
    { id: 'history', label: 'History', icon: <History size={15} />, count: historyTasks.length },
    { id: 'approvals', label: 'Staff Requests', icon: <UserCheck size={15} />, count: pendingTeam.length },
  ];

  const DEPARTMENTS = ['CRM', 'Production', 'Store', 'Commercial', 'After Sales Service'];

  if (loading && tasks.length === 0) return <SkeletonLoader />;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* ── Header: Unified Command Center (Blue Theme) ── */}
      <div className="bg-blue-600 dark:bg-blue-700 p-8 rounded-2xl border border-blue-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full pointer-events-none"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-16 h-16 bg-black rounded-xl flex items-center justify-center text-blue-500 shadow-2xl">
            <Layout size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              {user.department} <span className="opacity-60 text-lg uppercase">Ops Console</span>
            </h1>
            <p className="text-blue-100 font-bold flex items-center gap-2 mt-1">
              <Users size={16} /> {activeTeam.length} Active Personnel | <Activity size={16} /> Secure Link Active
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <button onClick={() => { fetchTasks({ department: user.department }); fetchTeam(); }}
            className="w-12 h-12 bg-black/20 hover:bg-black/30 border border-white/10 rounded-xl flex items-center justify-center text-white transition-all backdrop-blur-md">
            <RefreshCw size={20} />
          </button>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-black hover:bg-slate-900 text-blue-500 font-black px-6 py-3 rounded-xl transition-all shadow-2xl active:scale-95">
            <Plus size={20} /> Create Task
          </button>
        </div>
      </div>

      {/* ── Horizontal Department Matrix (Polished) ── */}
      <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar shadow-sm">
        {DEPARTMENTS.map(dept => (
          <div key={dept} className={`px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-default ${
            user.department === dept 
              ? 'bg-blue-600 text-white shadow-md' 
              : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}>
            {dept}
          </div>
        ))}
      </div>

      {/* ── KPI Grid (Realistic Scale) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard label="Active Tasks" value={stats.active} icon={<Clock size={20} />} color="indigo" />
        <KPICard label="Completion Rate" value={`${stats.completionRate}%`} icon={<CheckCircle2 size={20} />} color="emerald" />
        <KPICard label="Overdue" value={stats.overdue} icon={<AlertCircle size={20} />} color="red" />
        <KPICard label="Total Team" value={activeTeam.length} icon={<Users size={20} />} color="blue" />
      </div>

      {/* ── Pending Staff Alert ── */}
      {pendingTeam.length > 0 && (
        <div className="bg-slate-900 dark:bg-indigo-600 p-6 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between text-white shadow-2xl shadow-indigo-500/20 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-full bg-grid opacity-10"></div>
          <div className="flex items-center gap-4 relative z-10 mb-4 md:mb-0">
            <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10">
              <UserCheck size={28} className="animate-bounce" />
            </div>
            <div>
              <h4 className="text-xl font-black tracking-tight">Security Clearance Required</h4>
              <p className="text-indigo-200 dark:text-indigo-100 text-sm font-medium">{pendingTeam.length} Personnel awaiting terminal access authorization.</p>
            </div>
          </div>
          <button onClick={() => setActiveTab('approvals')} className="bg-white text-slate-900 hover:bg-indigo-50 px-8 py-3.5 rounded-2xl font-black text-sm transition-all active:scale-95 relative z-10 shadow-xl">
            Grant Access Now →
          </button>
        </div>
      )}

      {/* ── Operational Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Workspace: 8 Columns */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/40 p-2 rounded-3xl border border-slate-200/50 dark:border-slate-700/50">
            <div className="flex items-center gap-2">
              {TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                    activeTab === tab.id 
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-white shadow-lg' 
                      : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}>
                  {tab.icon} {tab.label}
                  {tab.count > 0 && (
                    <span className={`px-2 py-0.5 rounded-md text-[10px] ${activeTab === tab.id ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="min-h-[500px]">
            {activeTab === 'tasks' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeTasks.length === 0 ? (
                  <div className="col-span-full py-32 bg-white/50 dark:bg-slate-900/50 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] text-center">
                    <div className="w-24 h-24 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 size={48} />
                    </div>
                    <h4 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Zero Directives Found</h4>
                    <p className="text-slate-400 font-medium mb-10 max-w-xs mx-auto">The departmental workspace is currently clear of active tasks.</p>
                    <button onClick={() => setShowModal(true)}
                      className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black shadow-2xl shadow-indigo-500/20 hover:scale-105 transition-all">
                      Deploy First Directive
                    </button>
                  </div>
                ) : (
                  activeTasks.map(t => (
                    <div key={t._id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-6 hover:shadow-2xl hover:border-indigo-500/50 transition-all group relative overflow-hidden">
                      <div className={`absolute top-0 right-0 w-24 h-24 opacity-[0.03] group-hover:opacity-[0.1] transition-opacity -mr-8 -mt-8 rounded-full ${t.priority === 'high' ? 'bg-red-500' : 'bg-indigo-500'}`}></div>
                      
                      <div className="flex items-center justify-between mb-4 relative z-10">
                        <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-lg border ${STATUS_BADGE[t.status]}`}>
                          {t.status.replace('_', ' ')}
                        </span>
                        <div className={`w-2.5 h-2.5 rounded-full ${t.priority === 'high' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)] animate-pulse' : t.priority === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                      </div>
                      
                      <h4 className="text-lg font-black text-slate-900 dark:text-white mb-3 leading-tight group-hover:text-indigo-600 transition-colors">{t.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-6 line-clamp-2 leading-relaxed">{t.description}</p>
                      
                      <div className="flex items-center justify-between pt-5 border-t border-slate-100 dark:border-slate-800 relative z-10">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center font-black text-white shadow-lg text-xs">
                            {t.assignedTo?.name?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="text-[11px] font-black text-slate-900 dark:text-white leading-none mb-0.5">{t.assignedTo?.name || 'Unassigned'}</p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Operative</p>
                          </div>
                        </div>
                        <DeadlineTimer deadline={t.deadline} status={t.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xl">
                {historyTasks.length === 0 ? (
                  <div className="py-24 text-center text-slate-400">
                    <History size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="text-xl font-black">Archive Empty</p>
                    <p className="text-sm font-medium">No completed directives found in the historical logs.</p>
                  </div>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                        <th className="px-8 py-5">Directive</th>
                        <th className="px-8 py-5">Assigned Operative</th>
                        <th className="px-8 py-5">Final Status</th>
                        <th className="px-8 py-5">Completion Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {historyTasks.map(t => (
                        <tr key={t._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-8 py-5 font-black text-slate-900 dark:text-white text-base">{t.title}</td>
                          <td className="px-8 py-5 font-bold text-slate-500 dark:text-slate-400 text-sm">{t.assignedTo?.name}</td>
                          <td className="px-8 py-5">
                            <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border ${STATUS_BADGE[t.status]}`}>{t.status}</span>
                          </td>
                          <td className="px-8 py-5 text-xs font-bold text-slate-400">{t.deadline ? new Date(t.deadline).toLocaleDateString() : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === 'approvals' && (
              <div className="space-y-6">
                {pendingTeam.length === 0 ? (
                  <div className="py-24 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] text-center">
                    <UserCheck size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                    <p className="text-xl font-black text-slate-400">Clearance Logs Empty</p>
                  </div>
                ) : (
                  pendingTeam.map(u => (
                    <div key={u._id} className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] flex items-center justify-between gap-6 hover:shadow-2xl transition-all group">
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center font-black text-2xl group-hover:scale-110 transition-transform">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <h5 className="text-xl font-black text-slate-900 dark:text-white">{u.name}</h5>
                          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{u.email} · Registered {new Date(u.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <button onClick={() => handleApproveStaff(u._id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl shadow-indigo-500/20 active:scale-95">
                        Authorize Terminal Access
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: 4 Columns */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <h3 className="font-black text-slate-900 dark:text-white flex items-center gap-3 text-lg">
                <Users className="text-indigo-600" size={24} /> Operative Matrix
              </h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{activeTeam.length} Active in {user.department}</p>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeTeam.length === 0 ? (
                <div className="py-20 text-center">
                  <Users size={48} className="mx-auto mb-4 text-slate-200 dark:text-slate-800" />
                  <p className="text-base font-black text-slate-400 uppercase tracking-widest">No Operatives Found</p>
                </div>
              ) : (
                activeTeam.map(member => {
                  const memberTasks = tasks.filter(t => t.assignedTo?._id === member._id || t.assignedTo === member._id);
                  const done = memberTasks.filter(t => t.status === 'completed').length;
                  const pct = memberTasks.length ? Math.round((done / memberTasks.length) * 100) : 0;
                  return (
                    <div key={member._id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center font-black text-slate-500 dark:text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all text-base shadow-sm">
                          {member.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-slate-900 dark:text-white text-base truncate">{member.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{memberTasks.length} Active Directives</p>
                        </div>
                        <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">{pct}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Create Task Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-400">
            <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
              <div>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Deploy Directive</h3>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">{user.department} Operational Command</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-14 h-14 bg-white dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 rounded-2xl flex items-center justify-center text-slate-500 transition-all shadow-sm">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-3">Directive Identifier *</label>
                    <input type="text" required value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})}
                      placeholder="Enter mission objective..."
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-base font-bold text-slate-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-3">Assigned Operative *</label>
                    <select required value={newTask.assignedTo} onChange={e => setNewTask({...newTask, assignedTo: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-base font-bold text-slate-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all">
                      <option value="">Select operative...</option>
                      {activeTeam.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-3">Operational Priority</label>
                    <select value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-base font-bold text-slate-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all">
                      <option value="low">Low Priority</option>
                      <option value="medium">Standard Priority</option>
                      <option value="high">Critical Priority</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-3">Deadline Horizon *</label>
                    <input type="date" required value={newTask.deadline} onChange={e => setNewTask({...newTask, deadline: e.target.value})}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-base font-bold text-slate-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all" />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-3">Operational Briefing</label>
                <textarea rows={4} value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})}
                  placeholder="Provide detailed mission parameters..."
                  className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-base font-bold text-slate-900 dark:text-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all resize-none" />
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-black rounded-2xl transition-all uppercase tracking-widest text-sm">
                  Abort
                </button>
                <button type="submit" disabled={creating}
                  className="flex-[2] py-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-black rounded-2xl shadow-2xl shadow-indigo-500/30 transition-all active:scale-[0.98] uppercase tracking-widest text-sm">
                  {creating ? 'Processing...' : 'Execute Deployment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;
