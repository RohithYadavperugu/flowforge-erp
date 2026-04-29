import React from 'react';
import { Clock, User as UserIcon, Building2, AlertCircle } from 'lucide-react';
import { formatDistanceToNow, isPast } from 'date-fns';

const TaskCard = ({ task, onClick }) => {
  const isOverdue = task.status !== 'completed' && isPast(new Date(task.deadline));

  const priorityColors = {
    low: 'bg-slate-100 text-slate-700',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    urgent: 'bg-red-100 text-red-700',
  };

  const statusColors = {
    pending: 'bg-amber-50 text-amber-700 border-amber-100',
    in_progress: 'bg-blue-50 text-blue-700 border-blue-100',
    completed: 'bg-green-50 text-green-700 border-green-100',
    failed: 'bg-red-50 text-red-700 border-red-100',
  };

  return (
    <div
      onClick={() => onClick(task)}
      className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-500 hover:shadow-xl hover:shadow-brand-500/5 transition-all duration-300 cursor-pointer group animate-in fade-in slide-in-from-bottom-4"
    >
      <div className="flex items-center justify-between mb-4">
        <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg border ${statusColors[task.status]}`}>
          {task.status.replace('_', ' ')}
        </span>
        <div className={`w-2 h-2 rounded-full ${isOverdue ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
      </div>

      <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">{task.title}</h3>
      <p className="text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed h-10">{task.description}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${priorityColors[task.priority]}`}>
          {task.priority.toUpperCase()}
        </span>
        <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-slate-100 text-slate-600 flex items-center gap-1">
          <Building2 size={10} /> {task.department}
        </span>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
        <div className="flex items-center gap-2 text-slate-500">
          <UserIcon size={14} className="text-slate-400" />
          <span className="truncate max-w-[80px]">{task.assignedTo?.name || 'Unassigned'}</span>
        </div>
        <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
          <Clock size={14} />
          <span>
            {isOverdue
              ? `Overdue`
              : formatDistanceToNow(new Date(task.deadline), { addSuffix: true })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
