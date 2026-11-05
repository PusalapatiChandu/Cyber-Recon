import React, { useState, useEffect } from 'react';
import {
  Bug,
  Search,
  Filter,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import SeverityBadge from '../components/SeverityBadge';

export default function Vulnerabilities({ onSelectVuln, selectedScanId }) {
  const [vulns, setVulns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    async function loadVulns() {
      setLoading(true);
      try {
        const params = {};
        if (selectedScanId) params.scan_id = selectedScanId;
        const res = await api.getVulnerabilities(params);
        setVulns(res.vulnerabilities || []);
      } catch (err) {
        console.error("Failed to load vulnerabilities:", err);
      } finally {
        setLoading(false);
      }
    }
    loadVulns();
  }, [selectedScanId]);

  const severities = ['ALL', 'Critical', 'High', 'Medium', 'Low', 'Informational'];
  const categories = ['ALL', 'Headers', 'SSL/TLS', 'Information Disclosure', 'Cookie Security', 'Network Configuration', 'Access Control'];

  const filteredVulns = vulns.filter((v) => {
    const matchesSearch =
      v.title.toLowerCase().includes(search.toLowerCase()) ||
      v.description.toLowerCase().includes(search.toLowerCase()) ||
      (v.cwe_id && v.cwe_id.toLowerCase().includes(search.toLowerCase()));
    const matchesSev = selectedSeverity === 'ALL' || v.severity === selectedSeverity;
    const matchesCat = selectedCategory === 'ALL' || v.category === selectedCategory;
    return matchesSearch && matchesSev && matchesCat;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111726]/60 border border-slate-800 p-5 rounded-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
            <Bug className="w-4 h-4" />
            Module 3: Vulnerability Intelligence & Classification
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Identified Security Findings ({vulns.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            CVSS v3.1 base scoring, risk analysis, and actionable remediation guidance.
          </p>
        </div>

        {/* Severity Quick Filters */}
        <div className="flex flex-wrap gap-1.5">
          {severities.map((sev) => (
            <button
              key={sev}
              onClick={() => setSelectedSeverity(sev)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                selectedSeverity === sev
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                  : 'bg-[#0a0d14] text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vulnerabilities by title, description, or CWE ID..."
            className="w-full bg-[#111726] border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full md:w-auto bg-[#111726] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Vulnerabilities Table / Cards */}
      {loading ? (
        <div className="p-8 text-center text-xs font-mono text-slate-400">
          Loading vulnerabilities...
        </div>
      ) : filteredVulns.length === 0 ? (
        <div className="bg-[#111726] border border-slate-800 rounded-xl p-10 text-center space-y-2">
          <ShieldAlert className="w-8 h-8 text-slate-500 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Vulnerabilities Found</h3>
          <p className="text-xs text-slate-400">
            No matching findings for the selected filter criteria.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVulns.map((v) => (
            <div
              key={v.id}
              onClick={() => onSelectVuln(v.id)}
              className="bg-[#111726]/90 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4.5 transition-all duration-200 cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3">
                  <SeverityBadge severity={v.severity} />
                  <span className="text-[11px] font-mono font-bold text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                    CVSS {v.cvss_score.toFixed(1)}
                  </span>
                  {v.cwe_id && (
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
                      {v.cwe_id}
                    </span>
                  )}
                  <span className="text-[10px] text-slate-400 font-mono uppercase">
                    • {v.category}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {v.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {v.description}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                <span className="text-xs text-cyan-400 group-hover:text-cyan-300 font-semibold flex items-center gap-1">
                  Inspect Finding
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

