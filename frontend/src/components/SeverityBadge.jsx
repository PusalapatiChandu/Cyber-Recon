import React from 'react';

export default function SeverityBadge({ severity, className = '' }) {
  const sev = (severity || 'Informational').toLowerCase();

  const styles = {
    critical: 'bg-red-500/15 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]',
    high: 'bg-orange-500/15 text-orange-400 border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.2)]',
    medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]',
    low: 'bg-blue-500/15 text-blue-400 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]',
    informational: 'bg-slate-500/15 text-slate-400 border-slate-500/30'
  };

  const currentStyle = styles[sev] || styles.informational;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${currentStyle} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
        sev === 'critical' ? 'bg-red-400' :
        sev === 'high' ? 'bg-orange-400' :
        sev === 'medium' ? 'bg-amber-400' :
        sev === 'low' ? 'bg-blue-400' : 'bg-slate-400'
      }`} />
      {severity}
    </span>
  );
}

