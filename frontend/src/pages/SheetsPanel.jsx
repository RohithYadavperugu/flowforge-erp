import React, { useState, useEffect, useCallback } from 'react';
import { sheetsApi } from '../services/api';
import { toast } from '../store/toastStore';
import {
  FileSpreadsheet, RefreshCw, CheckCircle2, XCircle,
  AlertCircle, Clock, Database, Wifi, WifiOff, Play
} from 'lucide-react';

const SheetsPanel = () => {
  const [status, setStatus] = useState(null);
  const [config, setConfig] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadStatus = useCallback(async () => {
    try {
      const [statusRes, configRes] = await Promise.all([
        sheetsApi.getStatus(),
        sheetsApi.getConfig(),
      ]);
      setStatus(statusRes.data.data);
      setConfig(configRes.data.data);
    } catch (err) {
      toast.error('Failed to load Sheets status');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await sheetsApi.sync();
      toast.success(res.data.message);
      await loadStatus();
    } catch (err) {
      toast.error('Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handleDeadlineCheck = async () => {
    try {
      const res = await sheetsApi.triggerDeadlineCheck();
      toast.info(res.data.message);
    } catch (err) {
      toast.error('Deadline check failed');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-slate-100 rounded-3xl h-32" />
        ))}
      </div>
    );
  }

  const isConnected = status?.sheets?.connected;
  const isSimulated = status?.sheets?.simulated;
  const lastSync = status?.sheets?.lastSync;
  const deadlineStatus = status?.deadlineChecker;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Google Sheets Integration</h2>
          <p className="text-slate-500 font-medium mt-1">
            Bi-directional sync between dashboard and Google Sheets
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDeadlineCheck}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 hover:text-orange-600 hover:border-orange-300 rounded-2xl transition-all font-bold text-sm"
          >
            <Clock size={16} /> Run Deadline Check
          </button>
          <button
            onClick={handleSync}
            disabled={syncing}
            className="flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl transition-all font-bold text-sm shadow-lg shadow-brand-500/20 disabled:opacity-60 active:scale-95"
          >
            <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>
      </div>

      {/* Connection Status */}
      <div className={`flex items-center gap-4 p-6 rounded-3xl border ${
        isConnected
          ? 'bg-emerald-50 border-emerald-200'
          : isSimulated
          ? 'bg-amber-50 border-amber-200'
          : 'bg-red-50 border-red-200'
      }`}>
        {isConnected ? (
          <Wifi className="text-emerald-500 shrink-0" size={24} />
        ) : (
          <WifiOff className="text-amber-500 shrink-0" size={24} />
        )}
        <div className="flex-1">
          <p className={`font-black text-lg ${isConnected ? 'text-emerald-800' : 'text-amber-800'}`}>
            {isConnected ? '✓ Google Sheets Connected' : '⚠ Demo Mode (Simulated)'}
          </p>
          <p className={`text-sm font-medium mt-0.5 ${isConnected ? 'text-emerald-600' : 'text-amber-600'}`}>
            {isConnected
              ? `Spreadsheet ID: ${status?.sheets?.spreadsheetId}`
              : 'Add GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, and GOOGLE_SHEET_ID to .env to enable real sync'}
          </p>
        </div>
        {lastSync && (
          <div className="text-right shrink-0">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Last Sync</p>
            <p className="font-bold text-slate-700 text-sm">{new Date(lastSync).toLocaleString()}</p>
          </div>
        )}
      </div>

      {/* How Sync Works */}
      <div className="bg-white rounded-3xl border border-slate-200 p-7 shadow-sm">
        <h3 className="font-black text-slate-800 mb-5 flex items-center gap-2">
          <Database size={18} className="text-brand-500" /> How Bi-Directional Sync Works
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: '📥',
              title: 'Inbound: Sheets → DB',
              desc: 'Every 15 minutes (+ manual), the system reads all sheet tabs and upserts new/changed records into MongoDB.',
              color: 'bg-blue-50 border-blue-100',
            },
            {
              icon: '📤',
              title: 'Outbound: DB → Sheets',
              desc: 'When a task is created or status changes (in progress, completed, failed), the corresponding sheet row is updated automatically.',
              color: 'bg-emerald-50 border-emerald-100',
            },
            {
              icon: '⏰',
              title: 'Auto-Fail Detection',
              desc: 'Every 5 minutes, overdue tasks are automatically marked "failed" and the change is written back to Google Sheets.',
              color: 'bg-amber-50 border-amber-100',
            },
          ].map(s => (
            <div key={s.title} className={`${s.color} border rounded-2xl p-5`}>
              <div className="text-3xl mb-3">{s.icon}</div>
              <h4 className="font-black text-slate-800 mb-2">{s.title}</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sheet Schemas */}
      {config?.sheets && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-black text-slate-800 flex items-center gap-2">
              <FileSpreadsheet size={18} className="text-brand-500" /> Sheet Configuration
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Each department maps to a sheet tab. Sync frequency: {config.syncFrequency}
            </p>
          </div>
          <div className="divide-y divide-slate-50">
            {config.sheets.map(sheet => (
              <div key={sheet.name} className="flex items-center gap-6 px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3 w-48 shrink-0">
                  <FileSpreadsheet size={18} className="text-emerald-500" />
                  <div>
                    <p className="font-bold text-slate-900">{sheet.name}</p>
                    <p className="text-xs text-slate-400">Tab: {sheet.tabName}</p>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-1">
                    {sheet.columns.map(col => (
                      <span key={col} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{col}</span>
                    ))}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  {isConnected ? (
                    <CheckCircle2 size={18} className="text-emerald-500" />
                  ) : (
                    <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">Demo</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Deadline Checker Status */}
      {deadlineStatus && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-black text-slate-800 mb-4 flex items-center gap-2">
            <Clock size={18} className="text-orange-500" /> Auto-Deadline Checker
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 rounded-2xl p-4">
              <p className="text-xs font-black text-slate-400 uppercase">Status</p>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${deadlineStatus.running ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                <span className="font-black text-slate-900">{deadlineStatus.running ? 'Running' : 'Stopped'}</span>
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4">
              <p className="text-xs font-black text-slate-400 uppercase">Interval</p>
              <p className="font-black text-slate-900 mt-1">{deadlineStatus.checkIntervalMs / 60000}m</p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4">
              <p className="text-xs font-black text-slate-400 uppercase">Last Run</p>
              <p className="font-black text-slate-900 text-sm mt-1">
                {deadlineStatus.lastRun ? new Date(deadlineStatus.lastRun).toLocaleTimeString() : 'Never'}
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4">
              <p className="text-xs font-black text-slate-400 uppercase">Last Failed</p>
              <p className={`font-black mt-1 ${deadlineStatus.failedInLastRun > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {deadlineStatus.failedInLastRun} tasks
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Data Flow Diagram */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white">
        <h3 className="font-black text-white mb-5 flex items-center gap-2">
          <Play size={18} className="text-brand-400" /> System Data Flow
        </h3>
        <div className="font-mono text-sm text-slate-300 leading-loose space-y-1">
          <p className="text-slate-500">// INBOUND (every 15 min + manual)</p>
          <p><span className="text-emerald-400">Google Sheets</span> <span className="text-slate-500">→ API Read →</span> <span className="text-blue-400">Sync Service</span> <span className="text-slate-500">→ Upsert →</span> <span className="text-purple-400">MongoDB</span> <span className="text-slate-500">→</span> <span className="text-amber-400">Dashboard</span></p>
          <p className="mt-4 text-slate-500">// OUTBOUND (on task create/update)</p>
          <p><span className="text-amber-400">Dashboard</span> <span className="text-slate-500">→ API Write →</span> <span className="text-purple-400">MongoDB</span> <span className="text-slate-500">+ →</span> <span className="text-blue-400">Sheets Service</span> <span className="text-slate-500">→ Update Row →</span> <span className="text-emerald-400">Google Sheets</span></p>
          <p className="mt-4 text-slate-500">// AUTO-FAIL (every 5 min, cron)</p>
          <p><span className="text-red-400">Deadline Checker</span> <span className="text-slate-500">→ Find overdue →</span> <span className="text-purple-400">MongoDB</span> <span className="text-slate-500">status=failed →</span> <span className="text-emerald-400">Google Sheets</span> <span className="text-slate-500">row update</span></p>
        </div>
      </div>
    </div>
  );
};

export default SheetsPanel;
