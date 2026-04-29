import React, { useState, useEffect, useMemo } from 'react';
import useAuthStore from '../store/authStore';
import useTaskStore from '../store/taskStore';
import KPICard from '../components/KPICard';
import SkeletonLoader from '../components/SkeletonLoader';
import { 
  ShieldAlert, Users, Clock, CheckCircle2, Database,
  Layout, RefreshCw, ChevronRight, Search, UserCheck,
  UserX, MoreVertical, Activity, BarChart3, TrendingUp,
  AlertCircle, Globe, Layers, Filter, Eye
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

const DEPT_COLORS = {
  'CRM': 'bg-blue-500',
  'Production': 'bg-indigo-500',
  'Store': 'bg-emerald-500',
  'Commercial': 'bg-amber-500',
  'After Sales Service': 'bg-rose-500',
};

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const { tasks, fetchTasks } = useTaskStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
    fetchTasks();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setUsers(res.data.data || res.data);
    } catch (err) {
      toast.error('Failed to load organizational data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      await api.patch(`/users/${userId}/approve`);
      toast.success('✅ User authorization granted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Authorization failed');
    }
  };

  const handleDeactivate = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      toast.success('🔒 User access revoked');
      fetchData();
    } catch (err) {
      toast.error('Deactivation failed');
    }
  };

  const stats = useMemo(() => {
    const managers = users.filter(u => u.role === 'manager');
    const employees = users.filter(u => u.role === 'employee');
    const pending = users.filter(u => u.status === 'pending_approval');
    return {
      totalUsers: users.length,
      managers: managers.length,
      employees: employees.length,
      pending: pending.length,
      activeTasks: tasks.filter(t => t.status === 'in_progress').length,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      overdueTasks: tasks.filter(t => t.status !== 'completed' && t.status !== 'failed' && new Date(t.deadline) < new Date()).length,
    };
  }, [users, tasks]);

  const pendingUsers = users.filter(u => u.status === 'pending_approval');
  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const TABS = [
    { id: 'overview', label: 'Overview', icon: <Layout size={15} /> },
    { id: 'pending', label: 'Auth Requests', icon: <ShieldAlert size={15} />, count: stats.pending },
    { id: 'directory', label: 'Directory', icon: <Users size={15} /> },
    { id: 'tasks', label: 'Global Tasks', icon: <Clock size={15} /> },
  ];

  if (loading) return <SkeletonLoader />;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* ── Header: Global System Control (Blue Theme) ── */}
      <div className="bg-blue-600 dark:bg-blue-700 p-8 rounded-2xl border border-blue-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full pointer-events-none"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-16 h-16 bg-black rounded-xl flex items-center justify-center text-blue-500 shadow-2xl">
            <ShieldAlert size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              System Control Center
            </h1>
            <p className="text-blue-100 font-bold flex items-center gap-2 mt-1">
              Logged in as <span className="text-white font-black">{user.name}</span> · <span className="opacity-60 uppercase text-xs">Full Authority</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <button onClick={() => { fetchData(); fetchTasks(); toast.info('Systems Resynced'); }}
            className="w-12 h-12 bg-black/20 hover:bg-black/30 border border-white/10 rounded-xl flex items-center justify-center text-white transition-all backdrop-blur-md">
            <RefreshCw size={20} />
          </button>
          <div className="flex items-center gap-2 px-6 py-3 bg-black text-red-500 rounded-xl font-black text-xs uppercase tracking-widest shadow-2xl">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            Live Override
          </div>
        </div>
      </div>

      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Workforce" value={stats.totalUsers} icon={<Users size={20} />} color="blue" />
        <KPICard label="Pending Auth" value={stats.pending} icon={<ShieldAlert size={20} />} color="orange" />
        <KPICard label="Active Tasks" value={stats.activeTasks} icon={<Clock size={20} />} color="indigo" />
        <KPICard label="Completed Today" value={stats.completedTasks} icon={<CheckCircle2 size={20} />} color="emerald" />
      </div>

      {/* ── Pending Alert Banner ── */}
      {stats.pending > 0 && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-5 rounded-2xl flex items-center justify-between text-white shadow-xl shadow-amber-500/20 animate-in slide-in-from-top-2 duration-400">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <AlertCircle size={22} />
            </div>
            <div>
              <p className="font-black tracking-tight">{stats.pending} Authorization Request{stats.pending > 1 ? 's' : ''} Awaiting Review</p>
              <p className="text-amber-100 text-xs font-medium">Review and approve or deny pending access below</p>
            </div>
          </div>
          <button onClick={() => setActiveTab('pending')} className="bg-white/20 hover:bg-white/30 px-5 py-2.5 rounded-xl text-sm font-black transition-all active:scale-95">
            Review Now →
          </button>
        </div>
      )}

      {/* ── Main Workspace ── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-xl shadow-slate-200/30 dark:shadow-none overflow-hidden">
        {/* Nav */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl gap-1 flex-wrap">
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all ${
                  activeTab === tab.id 
                   ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' 
                   : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}>
                {tab.icon} {tab.label}
                {tab.count > 0 && <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">{tab.count}</span>}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 w-64 text-slate-900 dark:text-white placeholder:text-slate-400" />
          </div>
        </div>

        {/* ── Overview Tab ── */}
        {activeTab === 'overview' && (
          <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Dept Load */}
            <div className="space-y-6">
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="text-indigo-500" size={20} /> Department Overview
              </h3>
              <div className="space-y-4">
                {['CRM', 'Production', 'Store', 'Commercial', 'After Sales Service'].map(dept => {
                  const deptUsers = users.filter(u => u.department === dept);
                  const deptTasks = tasks.filter(t => t.department === dept);
                  const pct = stats.totalUsers ? Math.round((deptUsers.length / Math.max(stats.totalUsers, 1)) * 100) : 0;
                  return (
                    <div key={dept} className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 group hover:border-indigo-200 dark:hover:border-indigo-800 transition-all">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${DEPT_COLORS[dept] || 'bg-slate-400'}`}></div>
                          <span className="font-black text-slate-900 dark:text-white text-sm">{dept}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                          <span>{deptUsers.length} Staff</span>
                          <span>{deptTasks.length} Tasks</span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className={`h-full ${DEPT_COLORS[dept] || 'bg-slate-400'} rounded-full transition-all duration-500`} style={{ width: `${Math.max(pct, 4)}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pending Requests Preview */}
            <div className="space-y-6">
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <AlertCircle className="text-amber-500" size={20} /> Auth Requests
              </h3>
              {pendingUsers.length === 0 ? (
                <div className="py-16 flex flex-col items-center text-center bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                  <CheckCircle2 size={36} className="text-emerald-400 mb-3" />
                  <p className="font-black text-slate-900 dark:text-white">All Clear</p>
                  <p className="text-sm text-slate-400 font-medium mt-1">No pending authorizations</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingUsers.slice(0, 5).map(u => (
                    <div key={u._id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-between border border-slate-100 dark:border-slate-800 group hover:border-amber-200 dark:hover:border-amber-800 transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center font-black text-lg">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-slate-900 dark:text-white text-sm">{u.name}</p>
                          <p className="text-xs text-slate-400 font-medium capitalize">{u.role} · {u.department}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleApprove(u._id)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-indigo-500/20">
                          Approve
                        </button>
                        <button onClick={() => handleDeactivate(u._id)}
                          className="bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 p-2 rounded-xl transition-all">
                          <UserX size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {pendingUsers.length > 5 && (
                    <button onClick={() => setActiveTab('pending')} className="w-full py-3 text-center text-sm font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors">
                      View all {pendingUsers.length} requests →
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Auth Requests Tab ── */}
        {activeTab === 'pending' && (
          <div className="p-8">
            {pendingUsers.length === 0 ? (
              <div className="py-24 flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-500/10 rounded-3xl flex items-center justify-center mb-6">
                  <CheckCircle2 size={40} className="text-emerald-500" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">No Pending Requests</h3>
                <p className="text-slate-400 font-medium">All user accounts have been processed.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingUsers.map(u => (
                  <div key={u._id} className="p-6 bg-gradient-to-r from-amber-50 to-white dark:from-amber-900/10 dark:to-slate-900 rounded-3xl border border-amber-100 dark:border-amber-800/40 flex items-center justify-between gap-4 group hover:shadow-lg transition-all animate-in slide-in-from-bottom-2 duration-300">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center font-black text-2xl shadow-sm">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-black text-slate-900 dark:text-white">{u.name}</h4>
                          <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">Pending</span>
                          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full text-white ${u.role === 'manager' ? 'bg-indigo-500' : 'bg-emerald-500'}`}>{u.role}</span>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{u.email}</p>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">{u.department} Department · Joined {new Date(u.joinDate || u.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button onClick={() => handleDeactivate(u._id)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl font-black text-xs uppercase tracking-widest transition-all active:scale-95">
                        <UserX size={14} /> Deny
                      </button>
                      <button onClick={() => handleApprove(u._id)}
                        className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-indigo-500/25">
                        <UserCheck size={14} /> Authorize
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Directory Tab ── */}
        {activeTab === 'directory' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  <th className="px-8 py-5">Identity</th>
                  <th className="px-8 py-5">Role</th>
                  <th className="px-8 py-5">Department</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map(u => (
                  <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center font-black">
                          {u.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-slate-900 dark:text-white text-sm">{u.name}</p>
                          <p className="text-xs text-slate-400 font-medium">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                        u.role === 'admin' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                        u.role === 'manager' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' :
                        'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}>{u.role}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${DEPT_COLORS[u.department] || 'bg-slate-400'}`}></div>
                        <span className="text-sm font-bold text-slate-600 dark:text-slate-300">{u.department}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                        u.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                        u.status === 'pending_approval' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>{u.status?.replace('_', ' ')}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        {u.status === 'pending_approval' && (
                          <button onClick={() => handleApprove(u._id)}
                            className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all shadow-lg shadow-indigo-500/20" title="Approve">
                            <UserCheck size={14} />
                          </button>
                        )}
                        {u.role !== 'admin' && u.status !== 'inactive' && (
                          <button onClick={() => handleDeactivate(u._id)}
                            className="p-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 text-red-500 rounded-lg transition-all" title="Deactivate">
                            <UserX size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <div className="py-20 text-center text-slate-400">
                <p className="font-bold">No results found.</p>
              </div>
            )}
          </div>
        )}

        {/* ── Global Tasks Tab ── */}
        {activeTab === 'tasks' && (
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {tasks.map(task => (
                <div key={task._id} className="group relative bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-lg dark:hover:shadow-indigo-900/20 transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${DEPT_COLORS[task.department] || 'bg-slate-400'}`}></div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{task.department}</span>
                    </div>
                    <div className={`w-2.5 h-2.5 rounded-full ${
                      task.status === 'completed' ? 'bg-emerald-500' : 
                      task.status === 'in_progress' ? 'bg-blue-500 animate-pulse' : 'bg-amber-500'
                    }`}></div>
                  </div>
                  <h4 className="font-black text-slate-900 dark:text-white mb-2 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{task.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-5 font-medium leading-relaxed">{task.description}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black text-white">
                        {task.assignedTo?.name?.charAt(0) || '?'}
                      </div>
                      <span className="text-[10px] font-black text-slate-400">{task.assignedTo?.name || 'Unassigned'}</span>
                    </div>
                    <span className="text-[10px] font-bold text-red-500">
                      {task.deadline ? new Date(task.deadline).toLocaleDateString() : '—'}
                    </span>
                  </div>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className="col-span-full py-24 flex flex-col items-center text-center">
                  <Clock size={48} className="text-slate-200 dark:text-slate-700 mb-4" />
                  <p className="font-black text-xl text-slate-400">No tasks in the system yet.</p>
                  <p className="text-slate-300 dark:text-slate-600 font-medium mt-1">Tasks will appear here once managers assign them.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
