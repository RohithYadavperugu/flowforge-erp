import React, { useEffect, useRef } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import useToastStore from '../store/toastStore';

const ICONS = {
  success: <CheckCircle size={20} className="text-emerald-500 shrink-0" />,
  error: <XCircle size={20} className="text-red-500 shrink-0" />,
  warning: <AlertTriangle size={20} className="text-amber-500 shrink-0" />,
  info: <Info size={20} className="text-blue-500 shrink-0" />,
};

const BORDER_COLORS = {
  success: 'border-l-emerald-500',
  error: 'border-l-red-500',
  warning: 'border-l-amber-500',
  info: 'border-l-blue-500',
};

const PROGRESS_COLORS = {
  success: 'bg-emerald-500',
  error: 'bg-red-500',
  warning: 'bg-amber-500',
  info: 'bg-blue-500',
};

const ToastItem = ({ id, type = 'info', message, duration = 4000 }) => {
  const removeToast = useToastStore((s) => s.removeToast);
  const progressRef = useRef(null);

  useEffect(() => {
    if (progressRef.current) {
      progressRef.current.style.transition = `width ${duration}ms linear`;
      progressRef.current.style.width = '0%';
    }
  }, [duration]);

  return (
    <div
      className={`
        relative flex items-start gap-3 bg-white rounded-2xl shadow-2xl shadow-slate-900/15
        border border-slate-100 border-l-4 ${BORDER_COLORS[type]}
        p-4 pr-10 min-w-[300px] max-w-sm
        animate-in slide-in-from-right-full duration-300 ease-out
      `}
    >
      {ICONS[type]}
      <p className="text-sm font-semibold text-slate-800 leading-snug flex-1">{message}</p>
      <button
        onClick={() => removeToast(id)}
        className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 transition-colors"
      >
        <X size={16} />
      </button>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-100 rounded-b-2xl overflow-hidden">
        <div
          ref={progressRef}
          className={`h-full ${PROGRESS_COLORS[type]} w-full`}
        />
      </div>
    </div>
  );
};

/**
 * Toast container — place once at root level in App.jsx
 * Renders all active toasts in the bottom-right corner
 */
const Toast = () => {
  const toasts = useToastStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem {...t} />
        </div>
      ))}
    </div>
  );
};

export default Toast;
