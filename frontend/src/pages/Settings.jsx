import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  User,
  Shield,
  Plus,
  Trash2,
  Server,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Building
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function Settings() {
  const { user } = useAuth();
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Target Form
  const [newDomain, setNewDomain] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [confirmedAuth, setConfirmedAuth] = useState(false);
  const [targetError, setTargetError] = useState('');
  const [targetSuccess, setTargetSuccess] = useState('');

  const fetchTargets = async () => {
    try {
      const res = await api.getTargets();
      setTargets(res.targets || []);
    } catch (err) {
      console.error("Failed to load targets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTargets();
  }, []);

  const handleAddTarget = async (e) => {
    e.preventDefault();
    setTargetError('');
    setTargetSuccess('');

    if (!newDomain) {
      setTargetError('Please provide a domain or hostname.');
      return;
    }

    if (!confirmedAuth) {
      setTargetError('You must confirm target authorization.');
      return;
    }

    try {
      await api.addTarget({
        domain: newDomain,
        description: newDesc,
        confirmed_authorization: true
      });
      setNewDomain('');
      setNewDesc('');
      setConfirmedAuth(false);
      setTargetSuccess('Target registered and authorized for security auditing.');
      fetchTargets();
    } catch (err) {
      setTargetError(err.message || 'Failed to authorize target.');
    }
  };

  const handleDeleteTarget = async (id) => {
    if (!confirm('Remove target from authorized list?')) return;
    try {
      await api.deleteTarget(id);
      setTargets(targets.filter((t) => t.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to remove target.');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-[#111726]/60 border border-slate-800 p-5 rounded-xl backdrop-blur-md">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
          <SettingsIcon className="w-4 h-4" />
          System Configuration & Target Authorization
        </div>
        <h1 className="text-xl font-extrabold text-white tracking-tight">
          Auditor Profile & Scope Management
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage authorized testing boundaries, ethical scan permissions, and system parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile & Scanner Specs */}
        <div className="space-y-6">
          {/* User Profile Card */}
          <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Auditor Profile
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">USERNAME</span>
                <span className="font-bold text-white font-mono mt-0.5 block">{user?.username}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">EMAIL</span>
                <span className="text-slate-300 font-mono mt-0.5 block">{user?.email}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">ORGANIZATION</span>
                <span className="text-slate-300 mt-0.5 block">{user?.organization || 'Cyber Defense Lab'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">ROLE</span>
                <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-bold font-mono uppercase inline-block mt-0.5">
                  {user?.role || 'Security Auditor'}
                </span>
              </div>
            </div>
          </div>

          {/* Scanner Security Controls */}
          <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Security & SSRF Guard
              </h2>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0a0d14] border border-slate-800">
                <span className="text-slate-300">Cloud Metadata Blocking</span>
                <span className="text-emerald-400 font-mono font-bold">169.254.169.254 BLOCKED</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0a0d14] border border-slate-800">
                <span className="text-slate-300">Scanning Methodology</span>
                <span className="text-cyan-400 font-mono font-bold">Passive / Non-Destructive</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0a0d14] border border-slate-800">
                <span className="text-slate-300">Default Scan Timeout</span>
                <span className="text-slate-300 font-mono">30 Seconds</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0a0d14] border border-slate-800">
                <span className="text-slate-300">Target Authorization Check</span>
                <span className="text-emerald-400 font-mono font-bold">Required & Logged</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Authorized Targets Management */}
        <div className="lg:col-span-2 space-y-6">
          {/* Add Target Box */}
          <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Authorize New Target Domain
              </h2>
            </div>

            {targetError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{targetError}</span>
              </div>
            )}

            {targetSuccess && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{targetSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAddTarget} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Target Domain / Hostname
                  </label>
                  <input
                    type="text"
                    required
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    placeholder="e.g. portal.company.com"
                    className="w-full bg-[#0a0d14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Scope Description / Asset Name
                  </label>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="e.g. Production API Gateway"
                    className="w-full bg-[#0a0d14] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-[#0a0d14] border border-slate-800 rounded-lg p-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmedAuth}
                    onChange={(e) => setConfirmedAuth(e.target.checked)}
                    className="mt-0.5 rounded border-slate-700 text-cyan-500 focus:ring-cyan-400"
                  />
                  <span className="text-[11px] text-slate-300 leading-relaxed">
                    I confirm this target belongs to my organization or I have documented permission from the server owner to execute audits.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_12px_rgba(0,240,255,0.2)] flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Register Authorized Target
              </button>
            </form>
          </div>

          {/* Authorized Targets Table */}
          <div className="bg-[#111726]/90 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Approved Target Scopes ({targets.length})
              </h2>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs font-mono text-slate-400">
                Loading Targets...
              </div>
            ) : targets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No authorized targets registered yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0d121f] text-slate-400 border-b border-slate-800 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Domain / Hostname</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Authorized By</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {targets.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-800/20">
                        <td className="py-3 px-4 font-mono text-cyan-300 font-bold">
                          {t.domain}
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {t.description || 'Web Server'}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            {t.authorization_status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                          {t.authorized_by || user?.username}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeleteTarget(t.id)}
                            className="p-1.5 rounded bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                            title="Remove Target"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

