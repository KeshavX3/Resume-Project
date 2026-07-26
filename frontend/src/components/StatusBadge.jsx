import React from 'react';
import { Circle, Clock, CheckCircle2, AlertOctagon } from 'lucide-react';

const statusConfig = {
  Todo: {
    bg: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    dot: 'bg-slate-400',
    icon: Circle
  },
  'In Progress': {
    bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    dot: 'bg-blue-400',
    icon: Clock
  },
  Review: {
    bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    dot: 'bg-amber-400',
    icon: AlertOctagon
  },
  Completed: {
    bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-400',
    icon: CheckCircle2
  },
  Planning: {
    bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    dot: 'bg-purple-400',
    icon: Circle
  },
  'On Hold': {
    bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    dot: 'bg-rose-400',
    icon: AlertOctagon
  }
};

export const StatusBadge = ({ status = 'Todo', showIcon = true }) => {
  const config = statusConfig[status] || statusConfig.Todo;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border ${config.bg}`}>
      {showIcon ? <Icon className="w-3 h-3" /> : <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />}
      {status}
    </span>
  );
};
