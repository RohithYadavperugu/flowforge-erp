import React from 'react';

/**
 * Reusable skeleton loading components
 * Usage: <SkeletonCard /> or <SkeletonTable rows={5} />
 */

// Single pulsing block
const Pulse = ({ className = '' }) => (
  <div className={`bg-slate-200 rounded-xl animate-pulse ${className}`} />
);

// KPI Card skeleton (matches KPICard layout)
export const SkeletonKPI = () => (
  <div className="bg-white rounded-[2rem] border border-slate-100 p-6 space-y-4 shadow-sm">
    <div className="flex items-center justify-between">
      <Pulse className="h-3 w-24" />
      <Pulse className="h-10 w-10 rounded-2xl" />
    </div>
    <Pulse className="h-8 w-16" />
    <Pulse className="h-2 w-full rounded-full" />
  </div>
);

// Task card skeleton
export const SkeletonCard = () => (
  <div className="bg-white rounded-[2rem] border border-slate-100 p-6 space-y-4 shadow-sm">
    <div className="flex items-center justify-between">
      <Pulse className="h-3 w-20" />
      <Pulse className="h-5 w-16 rounded-full" />
    </div>
    <Pulse className="h-5 w-3/4" />
    <Pulse className="h-3 w-full" />
    <Pulse className="h-3 w-2/3" />
    <div className="flex items-center justify-between pt-2">
      <Pulse className="h-8 w-8 rounded-full" />
      <Pulse className="h-6 w-20 rounded-full" />
    </div>
  </div>
);

// Table row skeleton
const SkeletonRow = () => (
  <tr>
    <td className="py-4 pl-4">
      <div className="flex items-center gap-3">
        <Pulse className="h-10 w-10 rounded-full shrink-0" />
        <div className="space-y-2">
          <Pulse className="h-3 w-28" />
          <Pulse className="h-2 w-20" />
        </div>
      </div>
    </td>
    <td className="py-4"><Pulse className="h-3 w-20" /></td>
    <td className="py-4"><Pulse className="h-3 w-16" /></td>
    <td className="py-4 pr-4 text-right"><Pulse className="h-7 w-20 ml-auto rounded-xl" /></td>
  </tr>
);

// Table skeleton
export const SkeletonTable = ({ rows = 4 }) => (
  <table className="w-full">
    <tbody className="divide-y divide-slate-50">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </tbody>
  </table>
);

// KPI grid skeleton (4 cards)
export const SkeletonKPIGrid = ({ count = 4 }) => (
  <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${count} gap-6`}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonKPI key={i} />
    ))}
  </div>
);

// Card grid skeleton
export const SkeletonCardGrid = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

// Default export — full dashboard skeleton
const SkeletonLoader = () => (
  <div className="space-y-8">
    <SkeletonKPIGrid count={4} />
    <SkeletonCardGrid count={3} />
  </div>
);

export default SkeletonLoader;
