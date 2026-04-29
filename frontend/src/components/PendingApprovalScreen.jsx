import React from 'react';
import { Clock, ShieldAlert, LogOut } from 'lucide-react';
import useAuthStore from '../store/authStore';

const PendingApprovalScreen = () => {
  const { logout, user } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 text-center">
      <div className="bg-white dark:bg-slate-900 max-w-md w-full p-12 rounded-[3rem] shadow-2xl dark:shadow-none border border-slate-100 dark:border-slate-800 flex flex-col items-center animate-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-amber-50 dark:bg-amber-500/10 rounded-[2rem] flex items-center justify-center text-amber-500 mb-8 overflow-hidden relative">
          <Clock size={48} className="relative z-10 animate-pulse" />
          <div className="absolute inset-0 bg-amber-100/50 dark:bg-amber-500/20 scale-150 blur-xl"></div>
        </div>

        <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Authorization Pending</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium mb-8 leading-relaxed">
          Operational clearance for <span className="text-indigo-600 dark:text-indigo-400 font-black">{user.name}</span> is currently under review by {user.role === 'manager' ? 'the Global Administrator' : 'your Department Manager'}.
        </p>

        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl w-full mb-8 text-left space-y-3 border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
            <ShieldAlert size={14} className="text-amber-500" /> Security Protocol
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
            Status: <span className="text-amber-600 dark:text-amber-400 font-black uppercase tracking-widest text-[10px] ml-1">Restricted Access</span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500 leading-relaxed">
            Your department credentials have been logged. You will be automatically redirected once authorization is granted.
          </p>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-slate-400 hover:text-red-500 font-black text-xs uppercase tracking-widest transition-all hover:translate-y-[-1px]"
        >
          <LogOut size={16} /> Terminate Session
        </button>
      </div>
    </div>
  );
};

export default PendingApprovalScreen;
