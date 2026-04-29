import React from 'react';

const KPICard = ({ label, value, icon, trend, color }) => {
  const colorMap = {
    blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30',
    emerald: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/30',
    orange: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-900/30',
    red: 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30',
    indigo: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-900/30',
  };

  const barColor = {
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    indigo: 'bg-indigo-500',
  };

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-5 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-2xl hover:translate-y-[-4px] transition-all duration-300 group relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700"></div>
      
      <div className="flex items-start justify-between relative z-10">
        <div className={`p-3 rounded-xl border ${colorMap[color] || colorMap.indigo} group-hover:rotate-[10deg] transition-transform duration-300 shadow-sm`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full ${trend > 0 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="mt-5 relative z-10">
        <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em] mb-1">{label}</p>
        <div className="flex items-baseline gap-1.5">
           <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</h3>
           <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Units</span>
        </div>
      </div>
      <div className="mt-6 w-full bg-slate-100 dark:bg-slate-800/50 h-1.5 rounded-full overflow-hidden relative z-10">
        <div className={`h-full rounded-full ${barColor[color] || barColor.indigo} transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(79,70,229,0.4)]`} style={{ width: '65%' }}></div>
      </div>
    </div>
  );
};

export default KPICard;
