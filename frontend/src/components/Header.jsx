import React from 'react';
import { Bell, Search, Globe, ShieldCheck } from 'lucide-react';
import NotificationBell from './NotificationBell';

const Header = ({ title, subtitle }) => {
  return (
    <header className="h-24 glass dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 px-10 flex items-center justify-between sticky top-0 z-[50]">
      <div className="flex flex-col">
        <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{title}</h2>
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{subtitle}</p>
      </div>

      <div className="flex items-center gap-6">
        {/* Intelligence Search Bar */}
        <div className="hidden xl:flex items-center gap-3 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl border border-transparent focus-within:border-indigo-500 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all w-80 group">
          <Search size={16} className="text-slate-400 group-focus-within:text-indigo-500" />
          <input 
            type="text" 
            placeholder="Intelligence search..." 
            className="bg-transparent border-none text-xs font-bold focus:ring-0 w-full text-slate-900 dark:text-white"
          />
          <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-white dark:bg-slate-800 px-1.5 font-mono text-[10px] font-black text-slate-400">
            ⌘K
          </kbd>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-10 w-px bg-slate-200 dark:bg-slate-800 mx-2 hidden sm:block"></div>
          
          <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-all relative">
            <Globe size={20} />
          </button>
          
          <NotificationBell />

          <div className="h-10 w-px bg-slate-200 dark:bg-slate-800 mx-2 hidden sm:block"></div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-100 dark:border-emerald-500/20">
             <ShieldCheck size={14} />
             <span className="text-[10px] font-black uppercase tracking-widest">Secure Node</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
