import React, { useMemo, useState, useEffect } from 'react';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, Title
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import useTaskStore from '../store/taskStore';
import useAuthStore from '../store/authStore';
import KPICard from '../components/KPICard';
import SkeletonLoader from '../components/SkeletonLoader';
import { 
  PieChart, BarChart, TrendingUp, Users, 
  Target, Download, Calendar, Activity, 
  BarChart3, RefreshCw
} from 'lucide-react';
import api from '../services/api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const MISReports = () => {
  const { tasks, fetchTasks } = useTaskStore();
  const { user } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
    fetchWorkforce();
  }, []);

  const fetchWorkforce = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data || res.data);
    } catch (err) {
      console.error('Failed to fetch workforce data');
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const overdue = tasks.filter(t => t.status !== 'completed' && t.status !== 'failed' && new Date(t.deadline) < new Date()).length;

    // Group by department
    const depts = {};
    tasks.forEach(t => {
      depts[t.department] = (depts[t.department] || 0) + 1;
    });

    // Employee Efficiency Calculation
    const employeeMetrics = users.filter(u => u.role === 'employee').map(emp => {
      const empTasks = tasks.filter(t => t.assignedTo?._id === emp._id || t.assignedTo === emp._id);
      const empCompleted = empTasks.filter(t => t.status === 'completed').length;
      return {
        name: emp.name,
        dept: emp.department,
        total: empTasks.length,
        completed: empCompleted,
        rate: empTasks.length ? Math.round((empCompleted / empTasks.length) * 100) : 0
      };
    }).sort((a, b) => b.rate - a.rate);

    return { total, completed, inProgress, pending, overdue, depts, employeeMetrics };
  }, [tasks, users]);

  if (loading) return <SkeletonLoader />;

  const chartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { font: { weight: 'bold' }, usePointStyle: true, padding: 20 }
      }
    }
  };

  const pieData = {
    labels: ['Completed', 'In Progress', 'Pending'],
    datasets: [{
      data: [stats.completed, stats.inProgress, stats.pending],
      backgroundColor: ['#22c55e', '#6366f1', '#f59e0b'],
      borderWidth: 0,
    }],
  };

  const barData = {
    labels: Object.keys(stats.depts),
    datasets: [{
      label: 'Allocated Tasks',
      data: Object.values(stats.depts),
      backgroundColor: '#6366f1',
      borderRadius: 12,
      barThickness: 32
    }],
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* ── Header ── */}
      <div className="bg-blue-600 dark:bg-blue-700 p-8 rounded-2xl border border-blue-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full pointer-events-none"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-16 h-16 bg-black rounded-xl flex items-center justify-center text-blue-500 shadow-2xl">
            <BarChart3 size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Strategic MIS Reports
            </h1>
            <p className="text-blue-100 font-bold flex items-center gap-2 mt-1">
              <Target size={16} /> Precision Metrics · <Activity size={16} /> Real-time Feed
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <button onClick={() => { fetchTasks(); fetchWorkforce(); }}
            className="w-12 h-12 bg-black/20 hover:bg-black/30 border border-white/10 rounded-xl flex items-center justify-center text-white transition-all backdrop-blur-md">
            <RefreshCw size={20} />
          </button>
          <button className="flex items-center gap-2 bg-black hover:bg-slate-900 text-blue-500 font-black px-6 py-3 rounded-xl transition-all shadow-2xl active:scale-95">
            <Download size={20} /> Export Audit
          </button>
        </div>
      </div>

      {/* ── Strategic KPIs ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard label="Operational Health" value={`${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%`} color="emerald" trend={4.2} />
        <KPICard label="Global Workload" value={stats.total} color="indigo" trend={12} />
        <KPICard label="Auth'd Personnel" value={users.length} color="blue" />
        <KPICard label="Critical Latency" value={stats.overdue} color="red" trend={-2.1} />
      </div>

      {/* ── Visual Intelligence ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black flex items-center gap-3 text-slate-900 dark:text-white">
              <PieChart className="text-indigo-500" /> Organizational Throughput
            </h3>
          </div>
          <div className="h-72 flex justify-center">
            <Pie data={pieData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black flex items-center gap-3 text-slate-900 dark:text-white">
              <BarChart className="text-indigo-500" /> Node Load Distribution
            </h3>
          </div>
          <div className="h-72">
            <Bar data={barData} options={{ ...chartOptions, scales: { y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } } } }} />
          </div>
        </div>
      </div>

      {/* ── Workforce Efficiency Leaderboard ── */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            <Users className="text-blue-500" /> Operational Workforce Metrics
          </h3>
          <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
            Efficiency Ranking
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-5">Individual</th>
                <th className="px-8 py-5">Node</th>
                <th className="px-8 py-5">Task Capacity</th>
                <th className="px-8 py-5">Success Rate</th>
                <th className="px-8 py-5 text-right">Performance Index</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {stats.employeeMetrics.map((emp, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center font-black">
                        {emp.name.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white text-sm">{emp.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-tight">{emp.dept}</span>
                  </td>
                  <td className="px-8 py-5 font-bold text-slate-600 dark:text-slate-400">
                    {emp.completed} / {emp.total}
                  </td>
                  <td className="px-8 py-5">
                    <div className="w-full max-w-[120px] h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${emp.rate}%` }}></div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <span className={`text-sm font-black ${emp.rate > 80 ? 'text-emerald-500' : emp.rate > 50 ? 'text-blue-500' : 'text-amber-500'}`}>
                      {emp.rate}%
                    </span>
                  </td>
                </tr>
              ))}
              {stats.employeeMetrics.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-8 py-12 text-center text-slate-400 font-bold">
                    Initializing personnel data...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MISReports;
