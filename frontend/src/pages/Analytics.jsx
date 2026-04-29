import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../services/api';
import KPICard from '../components/KPICard';
import SkeletonLoader, { SkeletonKPIGrid } from '../components/SkeletonLoader';
import {
  TrendingUp, Users, CheckCircle2, AlertTriangle,
  BarChart3, Trophy, Activity, RefreshCw
} from 'lucide-react';

const DEPT_COLORS = {
  CRM: '#3b82f6',
  Production: '#8b5cf6',
  Store: '#10b981',
  Commercial: '#f59e0b',
  'After Sales Service': '#ef4444',
};

const BarChart = ({ data, maxVal }) => (
  <div className="flex items-end gap-2 h-32">
    {data.map((item, i) => (
      <div key={i} className="flex flex-col items-center gap-1 flex-1">
        <span className="text-[10px] font-bold text-slate-500">{item.value}%</span>
        <div className="w-full rounded-t-xl transition-all duration-1000" style={{
          height: `${(item.value / maxVal) * 100}%`,
          backgroundColor: item.color || '#6366f1',
          minHeight: '4px',
        }} />
        <span className="text-[9px] font-bold text-slate-400 text-center leading-tight truncate w-full">{item.label}</span>
      </div>
    ))}
  </div>
);

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeChart, setActiveChart] = useState('departments');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsApi.getGlobal();
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <SkeletonLoader />;
  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-center">
      <AlertTriangle className="mx-auto mb-2" />
      <p className="font-bold">{error}</p>
      <button onClick={load} className="mt-3 text-brand-500 font-bold hover:underline">Retry</button>
    </div>
  );

  const { summary, departmentStats = [], dailyTrend = [], topPerformers = [], recentTasks = [], failureRates = [] } = data || {};

  const deptChartData = departmentStats.map(d => ({
    label: d._id?.replace('After Sales Service', 'After Sales') || '-',
    value: Math.round(d.completionRate || 0),
    color: DEPT_COLORS[d._id] || '#6366f1',
  }));

  const failureChartData = failureRates.map(d => ({
    label: d.department?.replace('After Sales Service', 'After Sales'),
    value: d.failureRate,
    color: '#ef4444',
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* ── Header: Analytics Command (Blue Theme) ── */}
      <div className="bg-blue-600 dark:bg-blue-700 p-8 rounded-2xl border border-blue-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full pointer-events-none"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-16 h-16 bg-black rounded-xl flex items-center justify-center text-blue-500 shadow-2xl">
            <TrendingUp size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Operational Intelligence
            </h1>
            <p className="text-blue-100 font-bold flex items-center gap-2 mt-1">
              <Activity size={16} /> Data Integrity Active · <RefreshCw size={16} /> Real-time Feed
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <button onClick={load}
            className="w-12 h-12 bg-black/20 hover:bg-black/30 border border-white/10 rounded-xl flex items-center justify-center text-white transition-all backdrop-blur-md">
            <RefreshCw size={20} />
          </button>
          <div className="flex items-center gap-2 px-6 py-3 bg-black text-blue-500 rounded-xl font-black text-xs uppercase tracking-widest shadow-2xl">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            System Online
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-5">
        <KPICard label="Total Tasks" value={summary?.total || 0} icon={<BarChart3 size={22} />} color="blue" />
        <KPICard label="Completed" value={summary?.completed || 0} icon={<CheckCircle2 size={22} />} color="green" />
        <KPICard label="In Progress" value={summary?.inProgress || 0} icon={<Activity size={22} />} color="orange" />
        <KPICard label="Failed" value={summary?.failed || 0} icon={<AlertTriangle size={22} />} color="red" />
        <KPICard label="Success Rate" value={`${Math.round(summary?.completionRate || 0)}%`} icon={<TrendingUp size={22} />} color="purple" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Department Completion Chart */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-black text-slate-800 flex items-center gap-2">
              <BarChart3 size={18} className="text-brand-500" /> Department Completion Rates
            </h3>
          </div>
          {deptChartData.length > 0 ? (
            <BarChart data={deptChartData} maxVal={100} />
          ) : (
            <div className="h-32 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
          )}
          <div className="mt-4 space-y-2">
            {departmentStats.map(d => (
              <div key={d._id} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: DEPT_COLORS[d._id] || '#6366f1' }} />
                <span className="text-xs font-bold text-slate-600 flex-1">{d._id}</span>
                <div className="w-32 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${d.completionRate || 0}%`, backgroundColor: DEPT_COLORS[d._id] || '#6366f1' }} />
                </div>
                <span className="text-xs font-black text-slate-700 w-10 text-right">{Math.round(d.completionRate || 0)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Breakdown Donut-style */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2">
            <Activity size={18} className="text-brand-500" /> Task Status Distribution
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Completed', val: summary?.completed || 0, total: summary?.total, color: 'bg-emerald-500' },
              { label: 'In Progress', val: summary?.inProgress || 0, total: summary?.total, color: 'bg-blue-500' },
              { label: 'Pending', val: summary?.pending || 0, total: summary?.total, color: 'bg-amber-400' },
              { label: 'Failed', val: summary?.failed || 0, total: summary?.total, color: 'bg-red-500' },
            ].map(s => (
              <div key={s.label} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600">{s.label}</span>
                  <span className="text-slate-900">{s.val} ({s.total > 0 ? Math.round((s.val / s.total) * 100) : 0}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className={`h-full rounded-full ${s.color} transition-all duration-1000`} style={{ width: `${s.total > 0 ? (s.val / s.total) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Summary boxes */}
          <div className="grid grid-cols-2 gap-3 mt-6">
            {departmentStats.map(d => (
              <div key={d._id} className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: DEPT_COLORS[d._id] || '#6366f1' }} />
                  <span className="text-[10px] font-black text-slate-500 uppercase truncate">{d._id}</span>
                </div>
                <p className="text-lg font-black text-slate-900">{d.total}</p>
                <p className="text-[10px] text-slate-400">{d.completed} done · {d.failed} failed</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performers + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Performers */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-black text-slate-800 mb-5 flex items-center gap-2">
            <Trophy size={18} className="text-amber-500" /> Top Performers
          </h3>
          {topPerformers.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No completed tasks yet</p>
          ) : (
            <div className="space-y-3">
              {topPerformers.map((p, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className={`w-8 h-8 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 ${
                    i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-slate-200 text-slate-600' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {i + 1}
                  </div>
                  <img src={p.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.email}`} className="w-10 h-10 rounded-full border border-slate-200" alt={p.name} />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 truncate">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.department}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-900">{p.completedCount}</p>
                    <p className="text-[10px] text-slate-400">completed</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-black text-slate-800 mb-5 flex items-center gap-2">
            <Activity size={18} className="text-brand-500" /> Recent Activity
          </h3>
          <div className="space-y-3">
            {recentTasks.slice(0, 6).map(t => (
              <div key={t._id} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className={`w-2 h-8 rounded-full shrink-0 ${
                  t.status === 'completed' ? 'bg-emerald-400' :
                  t.status === 'failed' ? 'bg-red-400' :
                  t.status === 'in_progress' ? 'bg-blue-400' : 'bg-amber-400'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 text-sm truncate">{t.title}</p>
                  <p className="text-xs text-slate-400">{t.department} · {t.assignedTo?.name || 'Unassigned'}</p>
                </div>
                <span className="text-[10px] font-black text-slate-400 shrink-0">
                  {new Date(t.updatedAt || t.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
            {recentTasks.length === 0 && (
              <p className="text-slate-400 text-sm text-center py-8">No recent activity</p>
            )}
          </div>
        </div>
      </div>

      {/* 30-day Trend */}
      {dailyTrend.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-black text-slate-800 mb-5 flex items-center gap-2">
            <TrendingUp size={18} className="text-brand-500" /> 30-Day Task Trend
          </h3>
          <div className="flex items-end gap-1 h-24 overflow-x-auto">
            {dailyTrend.map((day, i) => {
              const maxCreated = Math.max(...dailyTrend.map(d => d.created), 1);
              return (
                <div key={i} className="flex flex-col items-center gap-1 flex-1 min-w-[20px] group relative">
                  <div
                    className="w-full bg-brand-200 rounded-t-lg transition-all duration-300 group-hover:bg-brand-500"
                    style={{ height: `${(day.created / maxCreated) * 80}%`, minHeight: '4px' }}
                  />
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    {day._id}: {day.created} tasks
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-bold">
            <span>{dailyTrend[0]?._id}</span>
            <span>{dailyTrend[dailyTrend.length - 1]?._id}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
