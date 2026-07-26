import React from 'react';
import { AlertCircle, AlertTriangle, ArrowUp, ArrowDown } from 'lucide-react';

const priorityConfig = {
  Urgent: {
    bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    icon: AlertCircle,
  },
  High: {
    bg: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    icon: AlertTriangle,
  },
  Medium: {
    bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    icon: ArrowUp,
  },
  Low: {
    bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    icon: ArrowDown,
  },
};

export const PriorityBadge = ({ priority = 'Medium', showIcon = true }) => {
  const config = priorityConfig[priority] || priorityConfig.Medium;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border ${config.bg}`}>
      {showIcon && <Icon className="w-3 h-3" />}
      {priority}
    </span>
  );
};
