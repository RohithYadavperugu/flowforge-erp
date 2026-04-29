import React from 'react';
import useAuthStore from '../store/authStore';
import { 
  Layout, Users, Clock, BarChart3, 
  Settings, LogOut, ShieldAlert, Database,
  Layers, Activity, CheckCircle2
} from 'lucide-react';

const Sidebar = ({ activeTab, onTabChange }) => {
  const { user, logout } = useAuthStore();

  const menuItems = [
    { id: 'dashboard', label: 'Operational Console', icon: <Layout size={20} />, roles: ['admin', 'manager', 'employee'] },
    { id: 'analytics', label: 'Strategic Analytics', icon: <BarChart3 size={20} />, roles: ['admin', 'manager'] },
    { id: 'admin', label: 'Global System Control', icon: <ShieldAlert size={20} />, roles: ['admin'] },
    { id: 'sheets', label: 'Cloud Ledger (Sheets)', icon: <Database size={20} />, roles: ['admin'] },
    { id: 'settings', label: 'Terminal Settings', icon: <Settings size={20} />, roles: ['admin', 'manager', 'employee'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside className="w-[280px] h-screen fixed left-0 top-0 bg-slate-900 dark:bg-black flex flex-col z-[60] border-r border-slate-800">
      {/* Branding */}
      <div className="p-8 mb-4">
        <div className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
            <Layers className="text-white" size={24} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight text-white">FlowForge</span>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 -mt-1">Enterprise ERP</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2">
        {filteredMenu.map(item => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm font-black transition-all group ${
              activeTab === item.id 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/10' 
                : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <div className={`transition-transform group-hover:scale-110 ${activeTab === item.id ? 'text-white' : 'text-slate-600 group-hover:text-indigo-400'}`}>
               {item.icon}
            </div>
            {item.label}
            {activeTab === item.id && (
               <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
            )}
          </button>
        ))}
      </nav>

      {/* User Section */}
      <div className="p-6 mt-auto">
        <div className="p-5 bg-slate-800/50 dark:bg-slate-900/50 rounded-3xl border border-slate-800/50 mb-4">
           <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center font-black text-white shadow-lg">
                 {user?.name?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                 <p className="font-black text-white truncate text-sm">{user?.name}</p>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{user?.role} • {user?.department}</p>
              </div>
           </div>
           <button 
             onClick={logout}
             className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all"
           >
             <LogOut size={16} /> Disconnect Terminal
           </button>
        </div>
        
        <div className="text-center">
           <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.3em]">Precision Core v2.4.0</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
