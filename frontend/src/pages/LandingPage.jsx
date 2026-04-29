import React from 'react';
import { 
  ArrowRight, Shield, Clock, BarChart3, Users, 
  CheckCircle2, Layout, Zap, Globe, 
  Settings, Activity, Layers, Database
} from 'lucide-react';

const LandingPage = ({ onNavigateToLogin, onNavigateToSignup }) => {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-100 selection:text-indigo-700 overflow-x-hidden layered-grid">
      {/* ── Background Grid ── */}
      <div className="fixed inset-0 opacity-[0.4] pointer-events-none z-0"></div>

      {/* ── Navigation ── */}
      <nav className="fixed top-0 left-0 right-0 z-[60] bg-blue-500 dark:bg-blue-600 border-b border-blue-400/30 shadow-md">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-lg">
              <Layers className="text-blue-500" size={20} />
            </div>
            <span className="text-2xl font-black tracking-tight text-black">
              FlowForge <span className="text-black/60 uppercase text-sm">ERP</span>
            </span>
          </div>
          <div className="flex items-center gap-6 relative z-10">
            <button 
              onClick={onNavigateToLogin}
              className="text-base font-black text-black hover:opacity-70 transition-all px-4"
            >
              Sign In
            </button>
            <button 
              onClick={onNavigateToSignup}
              className="bg-black hover:bg-slate-900 text-blue-500 text-sm font-black px-8 py-3.5 rounded-2xl transition-all shadow-xl active:scale-95"
            >
              Initialize Node
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <header className="relative pt-44 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 rounded-full text-sm font-black uppercase tracking-wider mb-8 animate-fade-in border border-indigo-100 dark:border-indigo-500/20">
                <Zap size={16} />
                Next-Gen Operational Control
              </div>
              <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-8 text-slate-900 dark:text-blue-500">
                FlowForge <br />
                <span className="text-indigo-600 dark:text-blue-400">ERP</span>
              </h1>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6">
                "From Procurement to Payload — One Unified Terminal."
              </p>
              <p className="text-xl text-slate-500 dark:text-slate-400 leading-relaxed mb-12 max-w-xl mx-auto lg:mx-0">
                Centralize every operational node with enterprise-grade precision. Streamline workflows across your entire organizational infrastructure.
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <button 
                  onClick={onNavigateToSignup}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-8 py-4.5 rounded-[1.5rem] text-lg flex items-center gap-3 transition-all group shadow-2xl shadow-indigo-500/30 active:scale-95"
                >
                  Join the Forge <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button 
                  onClick={onNavigateToLogin}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-black px-8 py-4.5 rounded-[1.5rem] text-lg hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all active:scale-95 shadow-sm"
                >
                  Access Dashboard
                </button>
              </div>
            </div>
            
            {/* Hero Visual - Large Mock */}
            <div className="flex-1 w-full max-w-2xl">
               <div className="relative">
                  <div className="absolute -inset-4 bg-indigo-500/20 blur-[120px] rounded-full"></div>
                  <div className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl p-8 rounded-[3rem] border border-slate-200/50 dark:border-slate-800/50 shadow-2xl space-y-8">
                     <div className="flex items-center gap-4 mb-4">
                       <div className="flex gap-1.5">
                         <div className="w-3 h-3 rounded-full bg-red-400"></div>
                         <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                         <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                       </div>
                       <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
                     </div>
                     {/* Large KPIs */}
                     <div className="grid grid-cols-3 gap-5">
                       {[
                         { label: 'Live Tasks', val: '24', color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-500/10' },
                         { label: 'Completed', val: '183', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
                         { label: 'System Sync', val: '99%', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-500/10' },
                       ].map(k => (
                         <div key={k.label} className={`${k.bg} p-6 rounded-3xl border border-white/50 dark:border-white/5 shadow-sm`}>
                           <p className={`text-3xl font-black ${k.color}`}>{k.val}</p>
                           <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{k.label}</p>
                         </div>
                       ))}
                     </div>
                     {/* Mock Task Flow */}
                     <div className="space-y-4">
                       {[
                         { title: 'Operational Deployment Alpha', status: 'In Progress', color: 'bg-indigo-500' },
                         { title: 'Resource Allocation Phase 2', status: 'Pending Approval', color: 'bg-amber-500' },
                       ].map((t) => (
                         <div key={t.title} className="flex items-center gap-5 p-5 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800/50 group hover:border-indigo-500/50 transition-all">
                           <div className={`w-1.5 h-10 rounded-full ${t.color}`}></div>
                           <div className="flex-1">
                             <p className="text-sm font-black text-slate-900 dark:text-white truncate">{t.title}</p>
                             <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{t.status}</p>
                           </div>
                           <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center text-indigo-600 shadow-sm">
                             <CheckCircle2 size={18} />
                           </div>
                         </div>
                       ))}
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Organizational Nodes (Department Cards) ── */}
      <section className="py-32 relative bg-slate-50/50 dark:bg-slate-900/20">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-24">
             <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">Operational Matrix</h2>
             <p className="text-xl text-slate-500 dark:text-slate-400 font-medium max-w-2xl mx-auto">Five dedicated sectors working in perfect synchronization to power your manufacturing workflow.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { name: 'CRM', icon: <Globe size={28} />, color: 'bg-blue-600', text: 'Client Relations' },
              { name: 'Production', icon: <Activity size={28} />, color: 'bg-emerald-600', text: 'Floor Ops' },
              { name: 'Store', icon: <Database size={28} />, color: 'bg-amber-600', text: 'Inventory' },
              { name: 'Commercial', icon: <Zap size={28} />, color: 'bg-indigo-600', text: 'Business Dev' },
              { name: 'After Sales Service', icon: <Shield size={28} />, color: 'bg-rose-600', text: 'Client Support' }
            ].map((dept, i) => (
              <div key={dept.name} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 transition-all group shadow-xl hover:translate-y-[-8px]">
                <div className={`w-14 h-14 ${dept.color} rounded-2xl flex items-center justify-center text-white mb-8 shadow-xl group-hover:scale-110 transition-transform`}>
                  {dept.icon}
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">{dept.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">{dept.text}</p>
                <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Active Node</span>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Grid Feature Section (Enlarged) ── */}
      <section className="py-32 relative border-t border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {[
              { title: 'Global Control', desc: 'Admins maintain total oversight of departments, approvals, and system-wide performance metrics.', icon: <Shield size={32} />, color: 'text-red-500' },
              { title: 'Operational Sync', desc: 'Managers bridge the gap between goals and execution with dedicated departmental workspace.', icon: <Users size={32} />, color: 'text-indigo-500' },
              { title: 'Live Task Engine', desc: 'Employees receive real-time updates and execute tasks with absolute priority clarity.', icon: <Zap size={32} />, color: 'text-amber-500' },
              { title: 'Cloud Ledger', desc: 'Every status change and completion is automatically synchronized with Google Sheets.', icon: <Database size={32} />, color: 'text-emerald-500' },
              { title: 'MIS Reporting', desc: 'Generate strategic reports and track organizational KPIs with sub-second latency.', icon: <BarChart3 size={32} />, color: 'text-blue-500' },
              { title: 'Security First', desc: 'Approval-based access control ensures every user is verified and authorized.', icon: <CheckCircle2 size={32} />, color: 'text-rose-500' }
            ].map((feature, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-12 rounded-[3rem] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 transition-all group shadow-2xl">
                <div className={`w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-10 border border-slate-100 dark:border-slate-700 group-hover:scale-110 transition-transform ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-6">{feature.title}</h3>
                <p className="text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* ── Footer ── */}
      <footer className="py-12 bg-blue-500 dark:bg-blue-600 relative border-t border-blue-400/30">
        <div className="max-w-6xl mx-auto px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center shadow-lg">
              <Layers className="text-blue-500" size={16} />
            </div>
            <span className="text-lg font-black tracking-tight text-black">
              FlowForge <span className="text-black/60 uppercase">ERP</span>
            </span>
          </div>
          <p className="text-black font-black text-[10px] uppercase tracking-[0.3em] opacity-80">
            © {new Date().getFullYear()} FlowForge ERP. All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
