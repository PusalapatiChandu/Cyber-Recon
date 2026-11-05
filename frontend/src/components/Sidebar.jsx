import React from 'react';
import {
  LayoutDashboard,
  ShieldPlus,
  Radio,
  Sliders,
  Bug,
  History,
  FileText,
  Settings,
  ShieldAlert,
  Server
} from 'lucide-react';

export default function Sidebar({ currentTab, onNavigate }) {
  const menuItems = [
    { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
    { id: 'new_scan', label: 'New Security Scan', icon: ShieldPlus, highlight: true },
    { id: 'recon', label: 'Reconnaissance', icon: Radio },
    { id: 'audit', label: 'Configuration Audit', icon: Sliders },
    { id: 'vulnerabilities', label: 'Vulnerability Assessment', icon: Bug },
    { id: 'history', label: 'Scan History', icon: History },
    { id: 'reports', label: 'PDF Audit Reports', icon: FileText },
    { id: 'settings', label: 'Targets & Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#0a0d14] border-r border-slate-800/80 flex flex-col justify-between shrink-0 h-[calc(100vh-4rem)] sticky top-16 select-none">
      <div className="p-4 space-y-6">
        <div>
          <p className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
            AUDIT MODULES
          </p>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-cyan-300 border border-cyan-500/30 shadow-[0_0_12px_rgba(0,240,255,0.15)] font-semibold'
                      : item.highlight
                      ? 'text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300 border border-cyan-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#00f0ff]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Security Rule / Protocol Card */}
        <div className="bg-[#111726]/80 border border-slate-800 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold">
            <ShieldAlert className="w-4 h-4" />
            <span>Ethical Scan Scope</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Non-destructive auditing only. Target authorization required. SSRF protection active.
          </p>
          <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>SSRF GUARD:</span>
            <span className="text-emerald-400 font-bold">ENFORCED</span>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800/80 bg-[#0d121f]/50">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Server className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-mono text-[11px]">CYBER-CORE v2.4</span>
        </div>
        <p className="text-[10px] text-slate-400 mt-1">
          PostgreSQL / Python Flask / React
        </p>
      </div>
    </aside>
  );
}

