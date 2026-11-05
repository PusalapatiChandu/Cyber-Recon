import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewScan from './pages/NewScan';
import ReconResults from './pages/ReconResults';
import AuditResults from './pages/AuditResults';
import Vulnerabilities from './pages/Vulnerabilities';
import VulnerabilityDetail from './pages/VulnerabilityDetail';
import ScanHistory from './pages/ScanHistory';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function MainApp() {
  const { isAuthenticated, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [authView, setAuthView] = useState('login'); // 'login' or 'register'
  const [selectedScanId, setSelectedScanId] = useState(null);
  const [selectedVulnId, setSelectedVulnId] = useState(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0d14] flex items-center justify-center font-mono text-cyan-400 text-xs">
        INITIALIZING CYBER AUDITOR SYSTEM...
      </div>
    );
  }

  // Not logged in -> Show Login or Register
  if (!isAuthenticated) {
    if (authView === 'register') {
      return <Register onNavigate={(view) => setAuthView(view)} />;
    }
    return <Login onNavigate={(view) => setAuthView(view)} />;
  }

  const handleSelectVuln = (id) => {
    setSelectedVulnId(id);
    setCurrentTab('vuln_detail');
  };

  const handleScanCompleted = (scanId) => {
    setSelectedScanId(scanId);
    setCurrentTab('recon');
  };

  return (
    <div className="min-h-screen bg-[#0a0d14] text-slate-100 flex flex-col font-sans">
      <Navbar onNavigate={setCurrentTab} currentTab={currentTab} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar currentTab={currentTab} onNavigate={setCurrentTab} />

        <main className="flex-1 overflow-y-auto bg-[#0a0d14] cyber-grid-bg">
          {currentTab === 'dashboard' && (
            <Dashboard
              onNavigate={setCurrentTab}
              onSelectScan={(id) => setSelectedScanId(id)}
            />
          )}

          {currentTab === 'new_scan' && (
            <NewScan
              onNavigate={setCurrentTab}
              onScanCompleted={handleScanCompleted}
            />
          )}

          {currentTab === 'recon' && (
            <ReconResults
              selectedScanId={selectedScanId}
              onNavigate={setCurrentTab}
            />
          )}

          {currentTab === 'audit' && (
            <AuditResults
              selectedScanId={selectedScanId}
              onNavigate={setCurrentTab}
            />
          )}

          {currentTab === 'vulnerabilities' && (
            <Vulnerabilities
              selectedScanId={selectedScanId}
              onSelectVuln={handleSelectVuln}
            />
          )}

          {currentTab === 'vuln_detail' && (
            <VulnerabilityDetail
              vulnId={selectedVulnId}
              onBack={() => setCurrentTab('vulnerabilities')}
            />
          )}

          {currentTab === 'history' && (
            <ScanHistory
              onNavigate={setCurrentTab}
              onSelectScan={(id) => setSelectedScanId(id)}
            />
          )}

          {currentTab === 'reports' && (
            <Reports onNavigate={setCurrentTab} />
          )}

          {currentTab === 'settings' && (
            <Settings />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

