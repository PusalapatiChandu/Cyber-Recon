const API_BASE = '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('cyber_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    ...getAuthHeaders(),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(url, { ...options, headers });
    
    // Handle unauthenticated response
    if (res.status === 401 && !endpoint.includes('/auth/login')) {
      // localStorage.removeItem('cyber_token');
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP error! Status: ${res.status}`);
    }
    return data;
  } catch (err) {
    console.error(`API Error [${endpoint}]:`, err);
    throw err;
  }
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  // Stats
  getDashboardStats: () => request('/stats/dashboard'),

  // Scans
  getScans: () => request('/scans'),
  getScanDetail: (id) => request(`/scans/${id}`),
  startScan: (payload) => request('/scans', { method: 'POST', body: JSON.stringify(payload) }),
  deleteScan: (id) => request(`/scans/${id}`, { method: 'DELETE' }),

  // Targets
  getTargets: () => request('/targets'),
  addTarget: (payload) => request('/targets', { method: 'POST', body: JSON.stringify(payload) }),
  deleteTarget: (id) => request(`/targets/${id}`, { method: 'DELETE' }),

  // Vulnerabilities
  getVulnerabilities: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/vulnerabilities${query ? `?${query}` : ''}`);
  },
  getVulnerabilityDetail: (id) => request(`/vulnerabilities/${id}`),

  // Reports
  getReports: () => request('/reports'),
  generateReport: (scanId) => request(`/reports/generate/${scanId}`, { method: 'POST' }),
  getDownloadReportUrl: (reportId) => {
    const token = localStorage.getItem('cyber_token');
    return `${API_BASE}/reports/download/${reportId}${token ? `?token=${token}` : ''}`;
  }
};

