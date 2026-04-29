import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const MainLayout = ({ children, activeTab, onTabChange, pageTitle, pageSubtitle }) => {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
      {/* Sidebar - Hidden on mobile, fixed on desktop */}
      <Sidebar activeTab={activeTab} onTabChange={onTabChange} />

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-[280px] flex flex-col min-w-0 transition-all duration-300">
        <Header title={pageTitle} subtitle={pageSubtitle} />
        
        {/* Scrollable Content */}
        <div className="flex-1 p-6 md:p-10 animate-in fade-in slide-in-from-bottom-4 duration-700 overflow-y-auto">
          <div className="max-w-7xl mx-auto pb-20">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
