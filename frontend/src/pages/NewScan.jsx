import React, { useState } from 'react';
import {
  ShieldAlert,
  Globe,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Play,
  Loader2,
  Server,
  Lock,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';

export default function NewScan({ onNavigate, onScanCompleted }) {
  const [targetUrl, setTargetUrl] = useState('');
  const [scanType, setScanType] = useState('full');
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Progress states during live scan
  const [activeStep, setActiveStep] = useState(0);

  const scanSteps = [
    { title: 'Target Validation & SSRF Check', desc: 'Validating hostname, DNS resolution, and IP boundary checks' },
    { title: 'Web Server Reconnaissance', desc: 'Querying DNS records, server banners, technologies, and open ports' },
    { title: 'Configuration Auditing', desc: 'Verifying HTTP headers, SSL/TLS certificates, cookies, and exposed paths' },
    { title: 'Vulnerability Assessment', desc: 'Calculating CVSS scores, risk classification, and security score' },
    { title: 'Report Generation', desc: 'Compiling findings into database and generating PDF security report' }
  ];

  const handleStartScan = async (e) => {
    e.preventDefault();
    setError('');

    if (!targetUrl) {
      setError('Please provide a target domain or URL.');
      return;
    }

    if (!authorized) {
      setError('You must confirm target authorization before initiating any security check.');
      return;
    }

    setLoading(true);
    setActiveStep(1);

    try {
      // Step interval simulation while backend thread executes
      const stepInterval = setInterval(() => {
        setActiveStep((prev) => (prev < 4 ? prev + 1 : prev));
      }, 2500);

      const res = await api.startScan({
        target_url: targetUrl,
        scan_type: scanType,
        confirmed_authorization: true
      });

      const scanId = res.scan?.id;

      // Poll until scan completes
      let attempts = 0;
      const pollTimer = setInterval(async () => {
        attempts++;
        try {
          const detail = await api.getScanDetail(scanId);
          if (detail.scan.status === 'completed') {
            clearInterval(pollTimer);
            clearInterval(stepInterval);
            setActiveStep(5);
            setTimeout(() => {
              onScanCompleted(scanId);
              onNavigate('recon');
            }, 1200);
          } else if (detail.scan.status === 'failed' || attempts > 25) {
            clearInterval(pollTimer);
            clearInterval(stepInterval);
            setError(detail.scan.error_message || 'Scan timed out or encountered an error.');
            setLoading(false);
          }
        } catch (pollErr) {
          console.warn("Poll check:", pollErr);
        }
      }, 2000);

    } catch (err) {
      setError(err.message || 'Failed to initiate security scan.');
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-cyan-400" />
          Initiate Authorized Security Scan
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Perform non-destructive web server reconnaissance and automated configuration auditing.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-xs text-rose-300">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block">Scan Initialization Warning</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {loading ? (
        /* Live Scanner Progress Box */
        <div className="bg-[#111726]/90 border border-cyan-500/30 rounded-2xl p-8 backdrop-blur-md shadow-[0_0_30px_rgba(0,240,255,0.1)] space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">
                  AUDITING TARGET: <span className="text-cyan-400 font-mono">{targetUrl}</span>
                </h3>
                <p className="text-xs text-slate-400">Executing passive reconnaissance and security modules...</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-mono animate-pulse">
              PHASE {Math.min(activeStep, 5)} OF 5
            </span>
          </div>

          {/* Stepper */}
          <div className="space-y-4">
            {scanSteps.map((step, idx) => {
              const stepNum = idx + 1;
              const isDone = activeStep > stepNum;
              const isCurrent = activeStep === stepNum;
              return (
                <div
                  key={step.title}
                  className={`flex items-start gap-3.5 p-3 rounded-lg border transition-all ${
                    isCurrent
                      ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200'
                      : isDone
                      ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-300'
                      : 'bg-[#0a0d14]/40 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="mt-0.5">
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px] font-mono">
                        {stepNum}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-xs font-semibold ${isCurrent ? 'text-cyan-300' : isDone ? 'text-white' : 'text-slate-400'}`}>
                      {step.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Scan Setup Form */
        <form onSubmit={handleStartScan} className="bg-[#111726]/90 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-6">
          {/* Target URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 uppercase tracking-wider mb-2">
              Target Domain or URL
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://example.com or demo.myserver.org"
                className="w-full bg-[#0a0d14] border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Enter fully qualified domain name or URL. Protocols (`http://` or `https://`) are accepted.
            </p>
          </div>

          {/* Scan Type Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 uppercase tracking-wider mb-2">
              Assessment Scope
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { id: 'full', label: 'Full Security Audit', desc: 'Reconnaissance + Configuration Auditing + Vulnerability Assessment' },
                { id: 'recon_only', label: 'Passive Recon Only', desc: 'DNS, IP identification, server banners, tech stack, and ports' },
                { id: 'audit_only', label: 'Config Audit Only', desc: 'Security headers, SSL/TLS analysis, cookies, and sensitive paths' },
              ].map((opt) => (
                <div
                  key={opt.id}
                  onClick={() => setScanType(opt.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    scanType === opt.id
                      ? 'bg-cyan-500/10 border-cyan-500 text-white shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                      : 'bg-[#0a0d14] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold text-white mb-1">{opt.label}</p>
                  <p className="text-[11px] text-slate-400 leading-normal">{opt.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Target Authorization Agreement Checkbox */}
          <div className="bg-[#0a0d14] border border-amber-500/30 rounded-xl p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={authorized}
                onChange={(e) => setAuthorized(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-400"
              />
              <div className="text-xs leading-relaxed text-slate-300">
                <span className="font-bold text-amber-400 block mb-0.5">Authorization & Ethical Scope Acknowledgment:</span>
                I explicitly certify that I am the verified owner, administrator, or possess documented written authorization
                to conduct web reconnaissance and configuration auditing on this target. I acknowledge that all checks performed
                are non-destructive.
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(0,240,255,0.3)] cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            Launch Cybersecurity Assessment
          </button>
        </form>
      )}
    </div>
  );
}

