import React, { useState, useEffect } from 'react';
import {
  History,
  Search,
  Trash2,
  FileDown,
  Eye,
  PlusCircle,
  Clock,
  RefreshCw,
  Sliders,
  Radio
} from 'lucide-react';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';

export default function ScanHistory({ onNavigate, onSelectScan }) {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchScans = async () => {
    setLoading(true);
    try {
      const res = await api.getScans();
      setScans(res.scans || []);
    } catch (err) {
      console.error("Failed to load scan history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this scan record and its findings?')) return;
    try {
      await api.deleteScan(id);
      setScans(scans.filter((s) => s.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete scan.');
    }
  };

  const filteredScans = scans.filter((s) => {
    const matchesSearch = s.target_url.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || s.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111726]/60 border border-slate-800 p-5 rounded-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
            <History className="w-4 h-4" />
            Audit Records & Archive
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Security Scan History ({scans.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review historical reconnaissance snapshots, configuration diffs, and security score trends.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchScans}
            className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-cyan-400 transition-colors cursor-pointer"
            title="Refresh Scan List"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('new_scan')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono shadow-[0_0_15px_rgba(0,240,255,0.25)] transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            NEW SCAN
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scans by target URL..."
            className="w-full bg-[#111726] border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 font-mono focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {['ALL', 'completed', 'running', 'failed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'bg-[#111726] text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      <div className="bg-[#111726]/90 border border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-slate-400">
            Loading Scan History...
          </div>
        ) : filteredScans.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No security scans found matching your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0d121f] text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Target Web URL</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Security Score</th>
                  <th className="py-3 px-4">Vulnerability Breakdown</th>
                  <th className="py-3 px-4">Execution Time</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredScans.map((scan) => (
                  <tr
                    key={scan.id}
                    onClick={() => {
                      onSelectScan(scan.id);
                      onNavigate('recon');
                    }}
                    className="hover:bg-slate-800/30 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-cyan-300 font-semibold group-hover:underline">
                        {scan.target_url}
                      </div>
                      <div className="text-[10px] text-slate-400 capitalize">
                        {scan.scan_type} Scan
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={scan.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-sm ${
                          scan.security_score >= 80 ? 'text-emerald-400' :
                          scan.security_score >= 60 ? 'text-amber-400' : 'text-rose-400'
                        }`}>
                          {scan.security_score}%
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 font-mono text-slate-300 border border-slate-700">
                          {scan.security_grade}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        {scan.critical_count > 0 && <SeverityBadge severity="Critical" className="!text-[10px] !px-1.5" />}
                        {scan.high_count > 0 && <SeverityBadge severity="High" className="!text-[10px] !px-1.5" />}
                        {scan.medium_count > 0 && <SeverityBadge severity="Medium" className="!text-[10px] !px-1.5" />}
                        {scan.low_count > 0 && <SeverityBadge severity="Low" className="!text-[10px] !px-1.5" />}
                        {scan.total_findings === 0 && (
                          <span className="text-emerald-400 font-mono text-[11px]">0 Findings</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono">
                      {scan.duration_seconds ? `${scan.duration_seconds}s` : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                      {scan.started_at ? new Date(scan.started_at).toLocaleString() : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            onSelectScan(scan.id);
                            onNavigate('recon');
                          }}
                          title="View Recon"
                          className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 transition-colors"
                        >
                          <Radio className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            onSelectScan(scan.id);
                            onNavigate('audit');
                          }}
                          title="View Audit"
                          className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-teal-400 transition-colors"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(scan.id, e)}
                          title="Delete Scan Record"
                          className="p-1.5 rounded bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

