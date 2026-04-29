import React, { useState } from 'react';
import { Mail, ArrowLeft, Key, CheckCircle2, Layers } from 'lucide-react';

const ForgotPasswordPage = ({ onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-8 font-sans">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="bg-indigo-600 p-10 text-white relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <div className="grid grid-cols-6 h-full">
                 {[...Array(6)].map((_, i) => <div key={i} className="border-r border-white/20 h-full"></div>)}
              </div>
           </div>
           
           <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <Layers size={24} />
                <span className="font-black tracking-tight">FlowForge ERP</span>
              </div>
              <h1 className="text-3xl font-black mb-2">Reset Access</h1>
              <p className="text-indigo-100 font-medium">Verify your identity to regenerate your secure access key.</p>
           </div>
        </div>

        <div className="p-10">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Corporate Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-medium"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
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
                  <>Send Reset Key <Key size={20} /></>
                )}
              </button>

              <button
                type="button"
                onClick={onBackToLogin}
                className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-indigo-600 font-black text-sm uppercase tracking-widest transition-colors"
              >
                <ArrowLeft size={16} /> Back to Sign In
              </button>
            </form>
          ) : (
            <div className="text-center py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={40} />
               </div>
               <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Check Your Inbox</h3>
               <p className="text-slate-500 dark:text-slate-400 font-medium mb-8 leading-relaxed">
                 We've sent a temporary access key and instructions to <br />
                 <span className="text-indigo-600 font-bold">{email}</span>
               </p>
               <button
                 onClick={onBackToLogin}
                 className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white font-black py-4 rounded-2xl shadow-xl transition-all active:scale-95"
               >
                 Return to Login
               </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
