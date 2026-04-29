import React, { useState } from 'react';
import useAuthStore from '../store/authStore';
import { 
  User, Mail, Lock, Building2, Briefcase, 
  ArrowRight, Layers, ShieldAlert, CheckCircle2 
} from 'lucide-react';

const DEPARTMENTS = ['CRM', 'Production', 'Store', 'Commercial', 'After Sales Service'];

const SignupPage = ({ onBackToLogin, onBackToLanding }) => {
  const { signup } = useAuthStore();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'employee',
    department: DEPARTMENTS[0]
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    const result = await signup(formData);
    setSubmitting(false);
    if (!result.success) {
      setFormError(result.error || 'Registration failed. Please try again.');
    }
    // On success: authStore sets isAuthenticated=true + user with status
    // App.jsx will automatically redirect:
    //   - pending_approval → PendingApprovalScreen
    //   - active → their dashboard
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row font-sans">
      {/* ── Left Side ── */}
      <div className="lg:w-2/5 bg-slate-900 p-12 flex flex-col justify-between relative overflow-hidden text-white">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           <div className="grid grid-cols-6 h-full">
              {[...Array(6)].map((_, i) => <div key={i} className="border-r border-white/20 h-full"></div>)}
           </div>
        </div>

        <div className="relative z-10">
          <button 
            onClick={onBackToLanding}
            className="flex items-center gap-2 font-black text-2xl tracking-tight mb-16 group"
          >
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Layers className="text-white" size={24} />
            </div>
            FlowForge <span className="text-indigo-500 dark:text-blue-400">ERP</span>
          </button>

          <h2 className="text-4xl md:text-5xl font-black leading-tight mb-8">
            Join the Forge. <br />
            Secure Your Role.
          </h2>
          <p className="text-slate-400 text-lg font-medium max-w-sm leading-relaxed mb-12">
            Select your department and role to begin synchronizing with the corporate workflow.
          </p>
        </div>

        <div className="relative z-10 p-8 glass-dark rounded-3xl border-slate-800">
           <div className="flex items-center gap-4 mb-4">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                 <ShieldAlert size={16} />
              </div>
              <span className="font-black text-xs uppercase tracking-widest text-indigo-400">Security Protocol</span>
           </div>
           <p className="text-sm text-slate-400 leading-relaxed">
             Manager accounts are restricted to one per department and require manual Admin authorization.
           </p>
        </div>
      </div>

      {/* ── Right Side ── */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-xl">
          <div className="mb-12">
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-3">Initialize Account</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Create your organizational identity within the system.</p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formError && (
              <div className="col-span-full bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 p-4 rounded-2xl flex items-center gap-3">
                <ShieldAlert className="text-red-500 shrink-0" size={20} />
                <p className="text-sm font-bold text-red-700 dark:text-red-400">{formError}</p>
              </div>
            )}

            <div className="space-y-2 col-span-full">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  required
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-medium"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Corporate Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-medium"
                  placeholder="john@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Initial Key</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-medium"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Assigned Role</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Briefcase size={18} />
                </div>
                <select
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-black appearance-none cursor-pointer"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Department</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Building2 size={18} />
                </div>
                <select
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-black appearance-none cursor-pointer"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div className="col-span-full pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all active:scale-95 text-lg"
              >
                {submitting ? (
                  <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>Create Profile <ArrowRight size={20} /></>
                )}
              </button>
              <p className="mt-6 text-center text-slate-500 dark:text-slate-400 font-medium">
                Already part of the Forge?{' '}
                <button 
                  type="button"
                  onClick={onBackToLogin}
                  className="text-indigo-600 font-black hover:underline"
                >
                  Authorize Here
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
