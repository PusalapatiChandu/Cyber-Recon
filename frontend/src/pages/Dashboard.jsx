import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Radio,
  Sliders,
  Bug,
  Activity,
  ArrowUpRight,
  RefreshCw,
  Clock,
  ExternalLink,
  PlusCircle,
  FileText
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import MetricCard from '../components/MetricCard';
import SecurityScoreGauge from '../components/SecurityScoreGauge';
import SeverityBadge from '../components/SeverityBadge';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard({ onNavigate, onSelectScan }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to load dashboard metrics:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
        <p className="text-xs font-mono text-slate-400">Loading Cybersecurity Metrics...</p>
      </div>
    );
  }

  const overview = stats?.overview || {};
  const severityData = stats?.severity_distribution || [];
  const trendData = stats?.history_trend || [];
  const recentScans = stats?.recent_scans || [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111726]/60 border border-slate-800 p-5 rounded-xl backdrop-blur-md">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            Security Assessment Dashboard
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              LIVE AUDITING
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time web server reconnaissance, configuration auditing, and vulnerability intelligence.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors cursor-pointer"
            title="Refresh Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
          <button
            onClick={() => onNavigate('new_scan')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono shadow-[0_0_15px_rgba(0,240,255,0.25)] transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            START AUDIT
          </button>
        </div>
      </div>

      {/* Primary Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Scans Performed"
          value={overview.total_scans || 0}
          subtext={`${overview.total_targets || 0} Authorized Targets`}
          icon={Activity}
          color="cyan"
          glow={true}
        />
        <MetricCard
          title="Total Vulnerabilities"
          value={overview.total_findings || 0}
          subtext="Identified across all targets"
          icon={Bug}
          color="amber"
        />
        <MetricCard
          title="Critical & High Risks"
          value={(overview.critical_count || 0) + (overview.high_count || 0)}
          subtext={`${overview.critical_count || 0} Critical, ${overview.high_count || 0} High`}
          icon={ShieldAlert}
          color="red"
        />
        <MetricCard
          title="Avg Security Posture"
          value={`${overview.average_security_score || 100}%`}
          subtext="Server Hardening Score"
          icon={Radio}
          color="emerald"
        />
      </div>

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Security Posture Gauge */}
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Overall Security Score</h2>
              <p className="text-xs text-slate-400">Based on configuration compliance</p>
            </div>
          </div>

          <div className="my-4">
            <SecurityScoreGauge
              score={Math.round(overview.average_security_score || 100)}
              grade={
                overview.average_security_score >= 90 ? 'A+' :
                overview.average_security_score >= 80 ? 'A' :
                overview.average_security_score >= 70 ? 'B' :
                overview.average_security_score >= 60 ? 'C' :
                overview.average_security_score >= 50 ? 'D' : 'F'
              }
              size={180}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-xs pt-3 border-t border-slate-800">
            <div className="bg-[#0a0d14] p-2 rounded-lg border border-slate-800/80">
              <span className="text-slate-400 block text-[10px]">PASS PERCENTAGE</span>
              <span className="text-emerald-400 font-bold">{Math.round(overview.average_security_score || 100)}%</span>
            </div>
            <div className="bg-[#0a0d14] p-2 rounded-lg border border-slate-800/80">
              <span className="text-slate-400 block text-[10px]">RISK PENALTY</span>
              <span className="text-rose-400 font-bold">-{100 - Math.round(overview.average_security_score || 100)} pts</span>
            </div>
          </div>
        </div>

        {/* Vulnerability Severity Distribution Chart */}
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Severity Distribution</h2>
            <p className="text-xs text-slate-400">Classification of identified findings</p>
          </div>

          <div className="h-48 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ReTooltip
                  contentStyle={{ backgroundColor: '#0a0d14', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px' }}
                  itemStyle={{ color: '#00f0ff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap gap-2 justify-center text-[11px] pt-2 border-t border-slate-800">
            {severityData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0a0d14] border border-slate-800">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-slate-300">{item.name}:</span>
                <span className="font-bold text-white">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Historical Security Trend */}
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Audit Score Trend</h2>
            <p className="text-xs text-slate-400">Score performance across recent audits</p>
          </div>

          <div className="h-48 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData.length > 0 ? trendData : [{ date: 'Initial', score: 100 }]}>
                <defs>
                  <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} />
                <ReTooltip
                  contentStyle={{ backgroundColor: '#0a0d14', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="score" stroke="#00f0ff" strokeWidth={2} fillOpacity={1} fill="url(#scoreGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800">
            <span>Target Hardening Progress</span>
            <span className="text-cyan-400 font-mono font-semibold">Active Baseline</span>
          </div>
        </div>
      </div>

      {/* Recent Scan Activity Section */}
      <div className="bg-[#111726]/90 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Recent Scan Activity</h2>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
          >
            View Full History
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentScans.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No scans performed yet. Click "Start Audit" above to run your first security reconnaissance!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0d121f] text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Target Web URL</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Score & Grade</th>
                  <th className="py-3 px-4">Findings Breakdown</th>
                  <th className="py-3 px-4">Scan Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-cyan-300 font-medium truncate max-w-xs">{scan.target_url}</div>
                      <div className="text-[10px] text-slate-400 capitalize">{scan.scan_type} Audit</div>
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
                        {scan.total_findings === 0 && <span className="text-emerald-400 font-mono text-[11px]">0 Findings (Clean)</span>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                      {scan.started_at ? new Date(scan.started_at).toLocaleString() : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          onSelectScan(scan.id);
                          onNavigate('recon');
                        }}
                        className="px-2.5 py-1 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-medium transition-colors cursor-pointer text-xs"
                      >
                        Inspect Results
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
  );
}

