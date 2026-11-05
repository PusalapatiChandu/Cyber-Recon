import React, { useState, useEffect } from 'react';
import {
  Radio,
  Server,
  Network,
  Cpu,
  Layers,
  Clock,
  ShieldCheck,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { api } from '../services/api';

export default function ReconResults({ selectedScanId, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [headerFilter, setHeaderFilter] = useState('');
  const [allScans, setAllScans] = useState([]);
  const [currentScanId, setCurrentScanId] = useState(selectedScanId);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const scansRes = await api.getScans();
        setAllScans(scansRes.scans || []);

        const targetId = currentScanId || scansRes.scans?.[0]?.id;
        if (targetId) {
          setCurrentScanId(targetId);
          const detail = await api.getScanDetail(targetId);
          setData(detail);
        }
      } catch (err) {
        console.error("Error loading reconnaissance data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentScanId]);

  if (loading) {
    return (
      <div className="p-8 text-center text-xs font-mono text-slate-400">
        Loading Reconnaissance Data...
      </div>
    );
  }

  const recon = data?.reconnaissance;
  const scan = data?.scan;

  if (!recon) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <div className="p-6 bg-[#111726] border border-slate-800 rounded-xl">
          <p className="text-xs text-slate-400">No reconnaissance results available yet.</p>
          <button
            onClick={() => onNavigate('new_scan')}
            className="mt-4 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
          >
            Run Reconnaissance Scan
          </button>
        </div>
      </div>
    );
  }

  const filteredHeaders = Object.entries(recon.response_headers || {}).filter(
    ([k, v]) =>
      k.toLowerCase().includes(headerFilter.toLowerCase()) ||
      String(v).toLowerCase().includes(headerFilter.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Target Selector & Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111726]/60 border border-slate-800 p-5 rounded-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4" />
            Module 1: Web Server Reconnaissance
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <span>{recon.domain}</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              HTTP {recon.status_code || 200}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">{scan?.target_url}</p>
        </div>

        {/* Scan Picker */}
        {allScans.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Target Audit:</span>
            <select
              value={currentScanId}
              onChange={(e) => setCurrentScanId(Number(e.target.value))}
              className="bg-[#0a0d14] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
            >
              {allScans.map((s) => (
                <option key={s.id} value={s.id}>
                  #{s.id} - {s.target_url.replace('https://', '').replace('http://', '').split('/')[0]} ({new Date(s.started_at).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Recon Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-4">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">PRIMARY IP ADDRESS</span>
          <div className="text-base font-mono font-bold text-cyan-400 mt-1">
            {recon.ip_addresses?.[0] || 'Unresolved'}
          </div>
          <span className="text-[11px] text-slate-400 font-mono block mt-1 truncate">
            PTR: {recon.reverse_dns || 'No Reverse DNS'}
          </span>
        </div>

        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-4">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">SERVER BANNER</span>
          <div className="text-base font-mono font-bold text-white mt-1 truncate">
            {recon.server_banner || 'Not Disclosed'}
          </div>
          <span className="text-[11px] text-slate-400 font-mono block mt-1">
            Powered By: {recon.powered_by || 'Hidden'}
          </span>
        </div>

        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-4">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">RESPONSE LATENCY</span>
          <div className="text-base font-mono font-bold text-emerald-400 mt-1">
            {recon.latency_ms || 0} ms
          </div>
          <span className="text-[11px] text-slate-400 font-mono block mt-1">
            Protocol: {recon.http_version || 'HTTP/1.1'}
          </span>
        </div>

        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-4">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">OPEN SERVICES DETECTED</span>
          <div className="text-base font-mono font-bold text-amber-400 mt-1">
            {recon.open_ports?.length || 0} Ports
          </div>
          <span className="text-[11px] text-slate-400 font-mono block mt-1">
            Authorized scan mode
          </span>
        </div>
      </div>

      {/* Technology Stack & Open Ports Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Technology Detection */}
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Detected Technology Stack ({recon.tech_stack?.length || 0})
            </h2>
          </div>

          {recon.tech_stack?.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No explicit server framework fingerprints detected.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recon.tech_stack.map((tech, idx) => (
                <div key={idx} className="bg-[#0a0d14] border border-slate-800 p-3 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-cyan-300">{tech.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase">
                      {tech.category}
                    </span>
                  </div>
                  {tech.version && (
                    <p className="text-[11px] font-mono text-slate-400 mt-1 truncate">
                      {tech.version}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Authorized Open Ports Table */}
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Discovered Ports & Services ({recon.open_ports?.length || 0})
            </h2>
          </div>

          {recon.open_ports?.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No standard external ports responded during the scan.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#0d121f] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Port</th>
                    <th className="py-2.5 px-3">Service</th>
                    <th className="py-2.5 px-3">State</th>
                    <th className="py-2.5 px-3">Latency</th>
                    <th className="py-2.5 px-3">Banner / Signature</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {recon.open_ports.map((p, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/20">
                      <td className="py-2 px-3 text-cyan-300 font-bold">{p.port}/tcp</td>
                      <td className="py-2 px-3 text-white">{p.service}</td>
                      <td className="py-2 px-3">
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          {p.state}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-400">{p.latency_ms} ms</td>
                      <td className="py-2 px-3 text-slate-400 truncate max-w-[140px]">
                        {p.banner || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* DNS Records Breakdown */}
      <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Server className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">DNS Zone Records</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(recon.dns_records || {}).map(([type, records]) => (
            <div key={type} className="bg-[#0a0d14] border border-slate-800/90 rounded-lg p-3">
              <span className="text-xs font-bold font-mono text-cyan-400 block mb-1">
                {type} Records ({records?.length || 0})
              </span>
              {records?.length === 0 ? (
                <span className="text-[11px] text-slate-400 italic">No {type} records resolved</span>
              ) : (
                <ul className="space-y-1">
                  {records.map((r, i) => (
                    <li key={i} className="text-[11px] font-mono text-slate-300 break-all bg-slate-900/60 px-2 py-1 rounded">
                      {r}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* HTTP Response Headers Inspector */}
      <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              HTTP Response Headers ({Object.keys(recon.response_headers || {}).length})
            </h2>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={headerFilter}
              onChange={(e) => setHeaderFilter(e.target.value)}
              placeholder="Filter headers..."
              className="bg-[#0a0d14] border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="bg-[#0a0d14] border border-slate-800 rounded-lg p-3 max-h-72 overflow-y-auto font-mono text-xs">
          <table className="w-full text-left">
            <tbody>
              {filteredHeaders.map(([k, v]) => (
                <tr key={k} className="border-b border-slate-900 hover:bg-slate-900/40">
                  <td className="py-1.5 pr-4 text-cyan-300 font-semibold whitespace-nowrap">{k}:</td>
                  <td className="py-1.5 text-slate-300 break-all">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

