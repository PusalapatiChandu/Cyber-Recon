import React, { useState, useEffect } from 'react';
import {
  Sliders,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  Cookie,
  FolderLock,
  AlertTriangle,
  Info,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { api } from '../services/api';

export default function AuditResults({ selectedScanId, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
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
        console.error("Error loading audit data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentScanId]);

  if (loading) {
    return (
      <div className="p-8 text-center text-xs font-mono text-slate-400">
        Loading Configuration Audit Results...
      </div>
    );
  }

  const audit = data?.configuration_audit;
  const recon = data?.reconnaissance;
  const scan = data?.scan;

  if (!audit) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <div className="p-6 bg-[#111726] border border-slate-800 rounded-xl">
          <p className="text-xs text-slate-400">No configuration audit results available yet.</p>
          <button
            onClick={() => onNavigate('new_scan')}
            className="mt-4 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
          >
            Run Security Audit
          </button>
        </div>
      </div>
    );
  }

  // Header audit items
  const headerAuditItems = [
    {
      name: 'Strict-Transport-Security (HSTS)',
      key: 'hsts',
      passed: audit.hsts_configured,
      value: audit.hsts_value,
      recommended: 'max-age=31536000; includeSubDomains; preload',
      desc: 'Enforces HTTPS encryption and prevents SSL-stripping MitM attacks.'
    },
    {
      name: 'Content-Security-Policy (CSP)',
      key: 'csp',
      passed: audit.csp_configured,
      value: audit.csp_value,
      recommended: "default-src 'self'; script-src 'self'; object-src 'none'",
      desc: 'Restricts script, stylesheet, and asset sources to block Cross-Site Scripting (XSS).'
    },
    {
      name: 'X-Frame-Options',
      key: 'x_frame_options',
      passed: !!audit.x_frame_options,
      value: audit.x_frame_options,
      recommended: 'SAMEORIGIN or DENY',
      desc: 'Prevents clickjacking attacks by forbidding framing in external iframes.'
    },
    {
      name: 'X-Content-Type-Options',
      key: 'x_content_type_options',
      passed: !!audit.x_content_type_options,
      value: audit.x_content_type_options,
      recommended: 'nosniff',
      desc: 'Disables browser MIME sniffing to prevent malicious script executions.'
    },
    {
      name: 'Referrer-Policy',
      key: 'referrer_policy',
      passed: !!audit.referrer_policy,
      value: audit.referrer_policy,
      recommended: 'strict-origin-when-cross-origin',
      desc: 'Controls how much referrer information is leaked to third-party endpoints.'
    },
    {
      name: 'Permissions-Policy',
      key: 'permissions_policy',
      passed: !!audit.permissions_policy,
      value: audit.permissions_policy,
      recommended: 'camera=(), microphone=(), geolocation=()',
      desc: 'Restricts sensitive browser hardware APIs like camera, microphone, and geolocation.'
    },
    {
      name: 'Cache-Control',
      key: 'cache_control',
      passed: !!audit.cache_control,
      value: audit.cache_control,
      recommended: 'no-store, max-age=0',
      desc: 'Ensures sensitive authenticated data is not cached by public proxies.'
    }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111726]/60 border border-slate-800 p-5 rounded-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-1">
            <Sliders className="w-4 h-4" />
            Module 2: Configuration Auditing & Compliance
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <span>{recon?.domain || scan?.target_url}</span>
            <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
              audit.headers_score >= 70 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
              audit.headers_score >= 40 ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
              'bg-rose-500/10 text-rose-400 border-rose-500/30'
            }`}>
              Headers Compliance: {audit.headers_score}%
            </span>
          </h1>
        </div>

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
                  #{s.id} - {s.target_url.replace('https://', '').replace('http://', '').split('/')[0]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* SSL/TLS Certificate Breakdown Card */}
      <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className={`w-4 h-4 ${audit.ssl_valid ? 'text-emerald-400' : 'text-rose-400'}`} />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              SSL / TLS Certificate & Encryption Verification
            </h2>
          </div>
          <span className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider border ${
            audit.ssl_valid
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
          }`}>
            {audit.ssl_valid ? 'VALID CERTIFICATE' : 'CERTIFICATE INVALID'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="bg-[#0a0d14] p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">ISSUER / CA</span>
            <span className="text-xs font-semibold text-white block mt-1 truncate">
              {audit.ssl_issuer || 'N/A'}
            </span>
          </div>

          <div className="bg-[#0a0d14] p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">EXPIRATION DATE</span>
            <span className="text-xs font-mono font-semibold text-white block mt-1">
              {audit.ssl_expiry_date || 'N/A'}
            </span>
            <span className={`text-[10px] mt-0.5 block ${audit.ssl_days_left <= 14 ? 'text-rose-400 font-bold' : 'text-emerald-400'}`}>
              {audit.ssl_days_left !== null ? `${audit.ssl_days_left} days remaining` : ''}
            </span>
          </div>

          <div className="bg-[#0a0d14] p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">PROTOCOL & VERSION</span>
            <span className="text-xs font-mono font-semibold text-cyan-300 block mt-1">
              {audit.ssl_version || 'N/A'}
            </span>
          </div>

          <div className="bg-[#0a0d14] p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">HTTP to HTTPS REDIRECT</span>
            <span className={`text-xs font-semibold block mt-1 ${audit.https_redirect ? 'text-emerald-400' : 'text-amber-400'}`}>
              {audit.https_redirect ? 'Enforced (301/302)' : 'Not Automatic'}
            </span>
          </div>
        </div>

        {audit.ssl_cipher && (
          <div className="bg-[#0a0d14] p-3 rounded-lg border border-slate-800 text-xs font-mono text-slate-300">
            <span className="text-slate-400 mr-2">Negotiated Cipher Suite:</span>
            <span className="text-cyan-400">{audit.ssl_cipher}</span>
          </div>
        )}
      </div>

      {/* HTTP Security Headers Compliance Checklist */}
      <div className="bg-[#111726]/90 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              HTTP Security Headers Audit
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Compliance Score: <b className="text-white">{audit.headers_score}%</b>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0d121f] text-slate-400 font-semibold border-b border-slate-800 text-[10px] uppercase">
              <tr>
                <th className="py-3 px-4">Security Header</th>
                <th className="py-3 px-4">Verification Status</th>
                <th className="py-3 px-4">Current Value</th>
                <th className="py-3 px-4">Standard / Recommendation</th>
                <th className="py-3 px-4">Security Objective</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {headerAuditItems.map((item) => (
                <tr key={item.key} className="hover:bg-slate-800/20">
                  <td className="py-3 px-4 font-semibold text-white">
                    {item.name}
                  </td>
                  <td className="py-3 px-4">
                    {item.passed ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        PASSED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
                        <XCircle className="w-3.5 h-3.5" />
                        MISSING
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300 max-w-xs truncate text-[11px]">
                    {item.value || <span className="text-rose-400/80 italic">Header absent</span>}
                  </td>
                  <td className="py-3 px-4 font-mono text-cyan-400/80 max-w-xs truncate text-[11px]">
                    {item.recommended}
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px] max-w-xs">
                    {item.desc}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cookies & Directory Listing Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cookie Security Flags */}
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Cookie className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Cookie Security Flags ({audit.cookies?.length || 0})
            </h2>
          </div>

          {audit.cookies?.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No cookies were issued during response inspection.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#0d121f] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Cookie Name</th>
                    <th className="py-2.5 px-3">Secure</th>
                    <th className="py-2.5 px-3">HttpOnly</th>
                    <th className="py-2.5 px-3">SameSite</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {audit.cookies.map((c, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-3 text-cyan-300 font-bold">{c.name}</td>
                      <td className="py-2.5 px-3">
                        {c.secure ? (
                          <span className="text-emerald-400 font-bold">YES</span>
                        ) : (
                          <span className="text-rose-400 font-bold">NO (Insecure)</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {c.httponly ? (
                          <span className="text-emerald-400 font-bold">YES</span>
                        ) : (
                          <span className="text-amber-400 font-bold">NO (XSS Risk)</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={c.samesite === 'None' ? 'text-amber-400' : 'text-slate-300'}>
                          {c.samesite || 'None'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Directory Listing & Exposed Paths */}
        <div className="bg-[#111726]/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderLock className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Exposed Paths & Directory Indexing
              </h2>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
              audit.directory_listing_detected
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            }`}>
              {audit.directory_listing_detected ? 'DIRECTORY INDEX ENABLED' : 'INDEXING BLOCKED'}
            </span>
          </div>

          {audit.exposed_paths?.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No sensitive paths or files were exposed.</p>
          ) : (
            <div className="space-y-2">
              {audit.exposed_paths.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-[#0a0d14] border border-slate-800 text-xs">
                  <div>
                    <span className="font-mono text-cyan-300 font-semibold">{p.path}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">{p.description}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    p.severity === 'Critical' ? 'bg-rose-500/20 text-rose-400' :
                    p.severity === 'High' ? 'bg-orange-500/20 text-orange-400' :
                    p.severity === 'Medium' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-slate-800 text-slate-300'
                  }`}>
                    HTTP {p.status_code}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
