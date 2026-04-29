import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

/**
 * DeadlineTimer — Live countdown to task deadline
 *
 * Props:
 *   deadline: Date string or Date object
 *   status: task status string
 *   compact: boolean — show only color indicator dot (no text)
 */
const DeadlineTimer = ({ deadline, status, compact = false }) => {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    if (status === 'completed') {
      setTimeLeft({ done: true });
      return;
    }
    if (status === 'failed') {
      setTimeLeft({ failed: true });
      return;
    }

    const compute = () => {
      const now = Date.now();
      const end = new Date(deadline).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft({ overdue: true, ms: Math.abs(diff) });
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setTimeLeft({ days, hours, minutes, seconds, ms: diff });
    };

    compute();
    const interval = setInterval(compute, 1000);
    return () => clearInterval(interval);
  }, [deadline, status]);

  if (!timeLeft) return null;

  // ── Completed ──────────────────────────────────────────────────────────
  if (timeLeft.done) {
    if (compact) return <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />;
    return (
      <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
        <Clock size={12} /> Completed
      </span>
    );
  }

  // ── Failed ─────────────────────────────────────────────────────────────
  if (timeLeft.failed) {
    if (compact) return <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />;
    return (
      <span className="flex items-center gap-1 text-xs font-bold text-slate-500">
        <Clock size={12} /> Failed
      </span>
    );
  }

  // ── Overdue ────────────────────────────────────────────────────────────
  if (timeLeft.overdue) {
    const overdueDays = Math.floor(timeLeft.ms / 86400000);
    const overdueHours = Math.floor((timeLeft.ms % 86400000) / 3600000);
    const overdueText = overdueDays > 0
      ? `${overdueDays}d ${overdueHours}h overdue`
      : `${overdueHours}h overdue`;

    if (compact) return <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />;
    return (
      <span className="flex items-center gap-1 text-xs font-bold text-red-600 animate-pulse">
        <Clock size={12} /> ⚠ {overdueText}
      </span>
    );
  }

  // ── Determine urgency color ────────────────────────────────────────────
  const totalMs = timeLeft.ms;
  const ONE_HOUR = 3600000;
  const FOUR_HOURS = 4 * ONE_HOUR;
  const ONE_DAY = 86400000;

  let colorClass, dotClass;
  if (totalMs < ONE_HOUR) {
    colorClass = 'text-red-600';
    dotClass = 'bg-red-500 animate-pulse';
  } else if (totalMs < FOUR_HOURS) {
    colorClass = 'text-amber-600';
    dotClass = 'bg-amber-400';
  } else if (totalMs < ONE_DAY) {
    colorClass = 'text-yellow-600';
    dotClass = 'bg-yellow-400';
  } else {
    colorClass = 'text-emerald-600';
    dotClass = 'bg-emerald-400';
  }

  // ── Compact: just a color dot ──────────────────────────────────────────
  if (compact) {
    return <span className={`w-2 h-2 rounded-full ${dotClass} inline-block`} />;
  }

  // ── Full timer display ─────────────────────────────────────────────────
  if (timeLeft.days > 0) {
    return (
      <span className={`flex items-center gap-1 text-xs font-bold ${colorClass}`}>
        <Clock size={12} />
        {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m
      </span>
    );
  }

  return (
    <span className={`flex items-center gap-1 text-xs font-mono font-bold ${colorClass}`}>
      <Clock size={12} />
      {String(timeLeft.hours).padStart(2, '0')}:
      {String(timeLeft.minutes).padStart(2, '0')}:
      {String(timeLeft.seconds).padStart(2, '0')}
    </span>
  );
};

export default DeadlineTimer;
