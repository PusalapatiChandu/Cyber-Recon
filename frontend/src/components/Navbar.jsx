import React from 'react';
import { Shield, Bell, Terminal, User, LogOut, CheckCircle, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onNavigate, currentTab }) {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#0a0d14]/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.4)]">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white text-base tracking-wide flex items-center gap-2">
            CYBER<span className="text-cyan-400">RECON</span>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/60">
              AUDIT v2.4
            </span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-2 ml-6 text-xs text-slate-400">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-mono text-emerald-400">AUDITOR ENGINE READY</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">Scope: Authorized Web Targets Only</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Quick Scan Action */}
        <button
          onClick={() => onNavigate('new_scan')}
          className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all cursor-pointer"
        >
          <Terminal className="w-3.5 h-3.5" />
          + NEW AUDIT
        </button>

        {/* User Badge */}
        {user ? (
          <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
            <div 
              onClick={() => onNavigate('settings')} 
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-cyan-500/30 flex items-center justify-center text-cyan-400 text-xs font-bold group-hover:border-cyan-400 transition-colors">
                {user.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-medium text-slate-200 group-hover:text-cyan-300 transition-colors">{user.username}</p>
                <p className="text-[10px] text-slate-400 capitalize">{user.role || 'Security Auditor'}</p>
              </div>
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onNavigate('login')}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}

