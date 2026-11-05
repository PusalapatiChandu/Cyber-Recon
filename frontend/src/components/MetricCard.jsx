import React from 'react';

export default function MetricCard({ title, value, subtext, icon: Icon, color = 'cyan', glow = false }) {
  const colorMap = {
    cyan: {
      border: 'border-cyan-500/20 hover:border-cyan-500/50',
      iconBg: 'bg-cyan-500/10 text-cyan-400',
      glow: 'shadow-[0_0_20px_rgba(0,240,255,0.15)]'
    },
    blue: {
      border: 'border-blue-500/20 hover:border-blue-500/50',
      iconBg: 'bg-blue-500/10 text-blue-400',
      glow: 'shadow-[0_0_20px_rgba(0,112,243,0.15)]'
    },
    red: {
      border: 'border-rose-500/20 hover:border-rose-500/50',
      iconBg: 'bg-rose-500/10 text-rose-400',
      glow: 'shadow-[0_0_20px_rgba(244,63,94,0.15)]'
    },
    amber: {
      border: 'border-amber-500/20 hover:border-amber-500/50',
      iconBg: 'bg-amber-500/10 text-amber-400',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]'
    },
    emerald: {
      border: 'border-emerald-500/20 hover:border-emerald-500/50',
      iconBg: 'bg-emerald-500/10 text-emerald-400',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]'
    }
  };

  const scheme = colorMap[color] || colorMap.cyan;

  return (
    <div className={`bg-[#111726]/90 border ${scheme.border} rounded-xl p-5 transition-all duration-300 relative overflow-hidden group ${glow ? scheme.glow : ''}`}>
      {/* Top glowing accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
          {subtext && <p className="text-xs text-slate-400 mt-1.5">{subtext}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-lg border border-white/5 ${scheme.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

