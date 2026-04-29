import React, { useState } from 'react';
import { authApi } from '../services/api';
import { toast } from '../store/toastStore';
import useAuthStore from '../store/authStore';
import { Lock, User, Eye, EyeOff, Shield, Bell, Palette } from 'lucide-react';

const SettingsView = () => {
  const { user, logout } = useAuthStore();
  const [activeSection, setActiveSection] = useState('profile');

  // Password change state
  const [pwForm, setPwForm] = useState({ passwordCurrent: '', password: '', passwordConfirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (pwForm.password !== pwForm.passwordConfirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setPwLoading(true);
    try {
      await authApi.updatePassword({
        passwordCurrent: pwForm.passwordCurrent,
        password: pwForm.password,
        passwordConfirm: pwForm.passwordConfirm,
      });
      toast.success('Password updated! Please log in again.');
      setPwForm({ passwordCurrent: '', password: '', passwordConfirm: '' });
      // Auto-logout after password change for security
      setTimeout(logout, 2000);
    } catch (err) {
      const msg = err.response?.data?.error || 'Password update failed';
      toast.error(msg);
    } finally {
      setPwLoading(false);
    }
  };

  const sections = [
    { id: 'profile', label: 'Profile', icon: <User size={18} /> },
    { id: 'security', label: 'Security', icon: <Lock size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-700">
      <div>
        <h2 className="text-3xl font-black text-slate-900">Account Settings</h2>
        <p className="text-slate-500 font-medium mt-1">Manage your profile and security preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar nav */}
        <div className="space-y-1">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all text-left ${
                activeSection === s.id
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              {s.icon}
              {s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="md:col-span-3 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {/* ── PROFILE ─────────────────────────────────────────── */}
          {activeSection === 'profile' && (
            <div className="p-7 space-y-6">
              <h3 className="font-black text-slate-800 text-lg border-b border-slate-100 pb-4">Profile Information</h3>
              <div className="flex items-center gap-5">
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`}
                  alt={user?.name}
                  className="w-20 h-20 rounded-3xl border-2 border-slate-200"
                />
                <div>
                  <h2 className="text-xl font-black text-slate-900">{user?.name}</h2>
                  <p className="text-slate-500 font-medium">{user?.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-black bg-brand-50 text-brand-600 px-2.5 py-1 rounded-full capitalize">
                      {user?.role}
                    </span>
                    <span className="text-xs font-black bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                      {user?.department}
                    </span>
                    <span className="text-xs font-black bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full capitalize">
                      {user?.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                {[
                  { label: 'Employee ID', value: user?._id?.slice(-8).toUpperCase() || '—' },
                  { label: 'Joined', value: user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : '—' },
                  { label: 'Tasks Assigned', value: user?.tasksAssigned ?? '—' },
                  { label: 'Tasks Completed', value: user?.tasksCompleted ?? '—' },
                ].map(f => (
                  <div key={f.label} className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{f.label}</p>
                    <p className="font-black text-slate-900 mt-1">{f.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SECURITY ─────────────────────────────────────────── */}
          {activeSection === 'security' && (
            <div className="p-7 space-y-6">
              <h3 className="font-black text-slate-800 text-lg border-b border-slate-100 pb-4 flex items-center gap-2">
                <Shield size={18} className="text-brand-500" /> Change Password
              </h3>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 ring-brand-500/20 outline-none focus:bg-white transition-all font-medium pr-12"
                      placeholder="Enter your current password"
                      value={pwForm.passwordCurrent}
                      onChange={e => setPwForm({ ...pwForm, passwordCurrent: e.target.value })}
                      required
                    />
                    <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                      {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">New Password</label>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 ring-brand-500/20 outline-none focus:bg-white transition-all font-medium pr-12"
                      placeholder="At least 6 characters"
                      value={pwForm.password}
                      onChange={e => setPwForm({ ...pwForm, password: e.target.value })}
                      required
                      minLength={6}
                    />
                    <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                      {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Confirm New Password</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 ring-brand-500/20 outline-none focus:bg-white transition-all font-medium"
                    placeholder="Repeat new password"
                    value={pwForm.passwordConfirm}
                    onChange={e => setPwForm({ ...pwForm, passwordConfirm: e.target.value })}
                    required
                  />
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-700 font-medium">
                  ⚠ After changing your password, you will be automatically logged out for security.
                </div>

                <button
                  type="submit"
                  disabled={pwLoading}
                  className="w-full bg-brand-500 hover:bg-brand-600 text-white font-black py-3.5 rounded-2xl shadow-lg shadow-brand-500/20 transition-all active:scale-95 disabled:opacity-60"
                >
                  {pwLoading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}

          {/* ── NOTIFICATIONS ─────────────────────────────────────── */}
          {activeSection === 'notifications' && (
            <div className="p-7 space-y-5">
              <h3 className="font-black text-slate-800 text-lg border-b border-slate-100 pb-4">Notification Preferences</h3>
              {[
                { label: 'Task assigned to me', desc: 'Get notified when a new task is assigned', enabled: true },
                { label: 'Deadline approaching', desc: 'Alert when deadline is within 4 hours', enabled: true },
                { label: 'Task overdue', desc: 'Alert when task passes its deadline', enabled: true },
                { label: 'Team updates', desc: 'Notify when team member completes/fails a task', enabled: false },
                { label: 'System announcements', desc: 'Platform updates and maintenance notices', enabled: false },
              ].map((pref, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div>
                    <p className="font-bold text-slate-800">{pref.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{pref.desc}</p>
                  </div>
                  <div className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative ${pref.enabled ? 'bg-brand-500' : 'bg-slate-300'}`}>
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${pref.enabled ? 'left-[22px]' : 'left-0.5'}`} />
                  </div>
                </div>
              ))}
              <p className="text-xs text-slate-400 text-center pt-2">
                Email/SMS notifications require backend SMTP/Twilio configuration.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
