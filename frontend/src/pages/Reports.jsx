import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Calendar,
  HardDrive,
  RefreshCw,
  PlusCircle,
  FileCheck,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';

export default function Reports({ onNavigate }) {
  const [reports, setReports] = useState([]);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingScanId, setGeneratingScanId] = useState(null);

  const loadReportsAndScans = async () => {
    setLoading(true);
    try {
      const [repRes, scanRes] = await Promise.all([api.getReports(), api.getScans()]);
      setReports(repRes.reports || []);
      setScans(scanRes.scans || []);
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportsAndScans();
  }, []);

  const handleGeneratePdf = async (scanId) => {
    setGeneratingScanId(scanId);
    try {
      const res = await api.generateReport(scanId);
      await loadReportsAndScans();
      alert('Security PDF Report generated successfully!');
    } catch (err) {
      alert(err.message || 'Failed to generate PDF report.');
    } finally {
      setGeneratingScanId(null);
    }
  };

  const handleDownload = (reportId) => {
    const url = api.getDownloadReportUrl(reportId);
    window.open(url, '_blank');
  };

  const totalSize = reports.reduce((acc, r) => acc + (r.file_size_kb || 0), 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Title Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111726]/60 border border-slate-800 p-5 rounded-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4" />
            PDF Report Generation & Archival
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Audit Documentation & Deliverables ({reports.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Download high-resolution, print-ready PDF vulnerability reports generated via ReportLab.
          </p>
        </div>

        <button
          onClick={loadReportsAndScans}
          className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-cyan-400 transition-colors self-start sm:self-auto cursor-pointer"
          title="Refresh Reports"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Reports Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">TOTAL REPORTS</span>
            <span className="text-2xl font-bold text-white mt-1 block">{reports.length} Documents</span>
          </div>
          <div className="p-3 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <FileCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">STORAGE CONSUMED</span>
            <span className="text-2xl font-bold text-emerald-400 mt-1 block">{totalSize.toFixed(1)} KB</span>
          </div>
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <HardDrive className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">REPORT FORMAT</span>
            <span className="text-2xl font-bold text-cyan-300 mt-1 block">PDF (ReportLab)</span>
          </div>
          <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Reports Listing Table */}
      <div className="bg-[#111726]/90 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Generated Security Audit PDF Reports
          </h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-slate-400">
            Loading Reports...
          </div>
        ) : reports.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 space-y-2">
            <p>No PDF security reports generated yet.</p>
            <p className="text-[11px] text-slate-500">
              Complete a security scan to generate an automated assessment report.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0d121f] text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Report Title & Filename</th>
                  <th className="py-3 px-4">Scan Reference</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">File Size</th>
                  <th className="py-3 px-4">Generated Timestamp</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{r.title}</div>
                      <div className="font-mono text-[11px] text-cyan-400">{r.file_name}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      Scan #{r.scan_id}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] font-bold font-mono">
                        {r.report_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      {r.file_size_kb} KB
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                      {r.generated_at ? new Date(r.generated_at).toLocaleString() : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDownload(r.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-semibold text-xs cursor-pointer transition-colors shadow-[0_0_10px_rgba(0,240,255,0.1)]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scans Pending Report Generation */}
      {scans.length > 0 && (
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Regenerate or Create Reports for Scans
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {scans.map((s) => (
              <div key={s.id} className="p-3 rounded-lg bg-[#0a0d14] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono text-cyan-300 font-semibold block truncate max-w-[200px]">
                    {s.target_url}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Score: {s.security_score}% (Grade {s.security_grade})
                  </span>
                </div>
                <button
                  onClick={() => handleGeneratePdf(s.id)}
                  disabled={generatingScanId === s.id}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-500/20 text-cyan-400 border border-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {generatingScanId === s.id ? 'Building...' : 'Generate PDF'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

