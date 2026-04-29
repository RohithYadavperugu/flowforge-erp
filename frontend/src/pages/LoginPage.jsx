import React, { useState } from 'react';
import useAuthStore from '../store/authStore';
import { 
  Mail, Lock, ArrowRight, Layers, 
  Eye, EyeOff, ShieldCheck, AlertCircle 
} from 'lucide-react';

const LoginPage = ({ onBackToLanding, onNavigateToSignup, onForgotPassword }) => {
  const { login, loading, error } = useAuthStore();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(formData);
    // On success App.jsx useEffect on isAuthenticated will switch view to dashboard
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row font-sans">
      {/* ── Left Side: Branding & Info ── */}
      <div className="lg:w-2/5 bg-indigo-600 p-12 flex flex-col justify-between relative overflow-hidden text-white">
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
            <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Layers className="text-white" size={24} />
            </div>
            FlowForge <span className="opacity-60 dark:text-blue-400">ERP</span>
          </button>

          <h2 className="text-4xl md:text-5xl font-black leading-tight mb-8">
            Access the Core of <br />
            Your Operations.
          </h2>
          <p className="text-indigo-100 text-lg font-medium max-w-sm leading-relaxed mb-12">
            Securely manage every department, track live tasks, and synchronize your production cycle from one terminal.
          </p>
        </div>

        <div className="relative z-10 space-y-8">
           <div className="flex gap-4 items-start">
              <div className="shrink-0 w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                 <ShieldCheck size={20} />
              </div>
              <div>
                 <h4 className="font-bold mb-1">Enterprise Encryption</h4>
                 <p className="text-sm text-indigo-200">Military-grade AES-256 session protection.</p>
              </div>
           </div>
           <div className="pt-8 border-t border-white/10 text-indigo-200 text-xs font-black uppercase tracking-[0.2em]">
              Precision Engineering • Workflow Unified
           </div>
        </div>
      </div>

      {/* ── Right Side: Login Form ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-md">
          <div className="mb-12 text-center lg:text-left">
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-3">Sign In</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Welcome back! Please enter your credentials.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 p-4 rounded-2xl flex items-center gap-3 animate-shake">
                <AlertCircle className="text-red-500 shrink-0" size={20} />
                <p className="text-sm font-bold text-red-700 dark:text-red-400">{error}</p>
              </div>
            )}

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
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Access Key</label>
                <button 
                  type="button" 
                  onClick={onForgotPassword}
                  className="text-xs font-black text-indigo-600 hover:text-indigo-500 uppercase tracking-widest"
                >
                  Forgot Key?
                </button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-medium"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-indigo-500 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all active:scale-95 text-lg"
            >
              {loading ? (
                <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>Authorize Access <ArrowRight size={20} /></>
              )}
            </button>
          </form>

          <div className="mt-10 pt-10 border-t border-slate-200 dark:border-slate-800 text-center">
            <p className="text-slate-500 dark:text-slate-400 font-medium mb-6">Need organizational credentials?</p>
            <button 
              onClick={onNavigateToSignup}
              className="inline-flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-black px-8 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all active:scale-95 shadow-sm"
            >
              Join the Forge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
