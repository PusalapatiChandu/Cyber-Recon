import React from 'react';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';

export default function StatusBadge({ status, className = '' }) {
  const s = (status || 'pending').toLowerCase();

  const configs = {
    completed: {
      label: 'Completed',
      style: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      icon: CheckCircle2
    },
    running: {
      label: 'Scanning',
      style: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 animate-pulse',
      icon: Loader2,
      spin: true
    },
    pending: {
      label: 'Pending',
      style: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      icon: Clock
    },
    failed: {
      label: 'Failed',
      style: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
      icon: XCircle
    }
  };

  const current = configs[s] || configs.pending;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${current.style} ${className}`}>
      <Icon className={`w-3.5 h-3.5 ${current.spin ? 'animate-spin' : ''}`} />
      <span>{current.label}</span>
    </span>
  );
}

