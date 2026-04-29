import React, { useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Analytics from './pages/Analytics';
import MISReports from './pages/MISReports';
import SheetsPanel from './pages/SheetsPanel';
import MainLayout from './components/MainLayout';
import PendingApprovalScreen from './components/PendingApprovalScreen';
import SettingsView from './components/SettingsView';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import Toast from './components/Toast';
import useThemeStore from './store/themeStore';
import useAuthStore from './store/authStore';
import './App.css';

function App() {
  const { user, isAuthenticated, loading, checkAuth } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [view, setView] = useState('landing'); // landing | login | signup | dashboard

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Apply theme to document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    console.log('Theme changed to:', theme);
  }, [theme]);

  useEffect(() => {
    if (isAuthenticated) {
      setView('dashboard');
    } else {
      if (view === 'dashboard') setView('landing');
    }
  }, [isAuthenticated]);

  // ── Loading splash ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center text-slate-900 dark:text-white transition-colors duration-500">
        <div className="relative mb-6">
          <div className="w-16 h-16 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">⚙️</span>
          </div>
        </div>
        <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">
          ManufactureOps
        </p>
        <p className="text-xs text-slate-600 mt-2">Initializing secure session...</p>
      </div>
    );
  }

  // ── Auth flow ─────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    if (view === 'login') return (
      <>
        <LoginPage 
          onBackToLanding={() => setView('landing')} 
          onNavigateToSignup={() => setView('signup')}
          onForgotPassword={() => setView('forgot-password')}
        />
        
      </>
    );
    if (view === 'signup') return (
      <>
        <SignupPage 
          onBackToLogin={() => setView('login')} 
          onBackToLanding={() => setView('landing')}
        />
        
      </>
    );
    if (view === 'forgot-password') return (
      <>
        <ForgotPasswordPage 
          onBackToLogin={() => setView('login')} 
        />
        
      </>
    );
    return (
      <>
        <LandingPage 
          onNavigateToLogin={() => setView('login')} 
          onNavigateToSignup={() => setView('signup')}
        />
        
      </>
    );
  }

  // ── Pending Approval ──────────────────────────────────────────────────
  if (user?.status === 'pending_approval') {
    return (
      <>
        <PendingApprovalScreen />
      </>
    );
  }

  // ── Page titles ───────────────────────────────────────────────────────
  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Operational Console';
      case 'analytics': return 'Analytics & MIS';
      case 'mis': return 'Strategic MIS Reports';
      case 'admin': return 'Global System Control';
      case 'sheets': return 'Google Sheets Integration';
      case 'settings': return 'Account Settings';
      default: return 'ManufactureOps';
    }
  };

  const getPageSubtitle = () => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `Enterprise Instance • Live Feedback • ${time}`;
  };

  // ── Render correct dashboard based on role ────────────────────────────
  const renderDashboard = () => {
    if (user.role === 'admin') return <AdminDashboard />;
    if (user.role === 'manager') return <ManagerDashboard />;
    return <EmployeeDashboard />;
  };

  return (
    <>
      <MainLayout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pageTitle={getPageTitle()}
        pageSubtitle={getPageSubtitle()}
      >
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'analytics' && <Analytics />}
        {activeTab === 'mis' && <MISReports />}
        {activeTab === 'admin' && user.role === 'admin' && <AdminDashboard />}
        {activeTab === 'sheets' && user.role === 'admin' && <SheetsPanel />}
        {activeTab === 'settings' && <SettingsView />}
      </MainLayout>

      

      {/* Global toast container — renders on top of everything */}
      <Toast />
    </>
  );
}


export default App;
