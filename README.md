# Web Server Reconnaissance, Configuration Auditing, and Vulnerability Reporting System

An enterprise-grade, defensive web application designed for cybersecurity engineers, DevSecOps teams, and system administrators to perform authorized web server reconnaissance, configuration auditing, automated vulnerability identification, risk scoring, and professional PDF reporting.

![CyberRecon Dashboard](https://img.shields.io/badge/Security-Defensive_Auditing-cyan)
![Python](https://img.shields.io/badge/Python-3.11_|_3.13-blue)
![Flask](https://img.shields.io/badge/Backend-Flask_REST_API-00f0ff)
![React](https://img.shields.io/badge/Frontend-React_18_+_Vite-61dafb)
![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38bdf8)
![Database](https://img.shields.io/badge/Database-PostgreSQL_/_SQLite-336791)
![Reporting](https://img.shields.io/badge/Reporting-ReportLab_PDF-e11d48)

---

## 1. Project Abstract & Objectives

Modern web applications frequently suffer from subtle misconfigurations, missing security headers, outdated cryptographic protocols, exposed server tokens, and unintentional port exposures.

This platform automates non-destructive web server reconnaissance and configuration auditing to help administrators identify weaknesses in their own infrastructure before adversaries can exploit them.

### Primary Engineering Objectives:
1. **Automated Passive Reconnaissance:** Identify target domains, DNS zone records (A, AAAA, MX, NS, TXT, CNAME), IP resolution, reverse DNS PTRs, web server banners, backend frameworks, and open service ports.
2. **Deep Configuration Auditing:** Inspect HTTP security headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, Cache-Control), validate SSL/TLS certificate validity, expiry, cipher suites, TLS protocol version, verify HTTP-to-HTTPS redirection, analyze cookie security attributes (`Secure`, `HttpOnly`, `SameSite`), and detect exposed sensitive files or directory listings.
3. **Risk Scoring & Vulnerability Intelligence:** Classify findings using standard CVSS v3.1 base metrics, map issues to MITRE CWE classifications, calculate an overall Security Posture Score (0–100%) and Letter Grade (A+ to F), and provide step-by-step technical remediation snippets for web servers (Nginx, Apache, PHP, Express, Django).
4. **Automated PDF Report Generation:** Produce print-ready, high-resolution executive audit documentation via ReportLab featuring executive summaries, severity distribution matrices, checklist audits, and remediation guidelines.
5. **Ethical Security & SSRF Safeguards:** Enforce strict authorization confirmation, block cloud metadata endpoints (e.g. `169.254.169.254`), prevent SSRF against restricted ranges, and restrict operations to non-destructive checks only.

---

## 2. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite | High-performance SPA with fast HMR |
| **Styling** | Tailwind CSS | Dark cybersecurity theme (Navy/Black, Cyan/Blue glow) |
| **Charts** | Recharts | Interactive severity distribution and scan trend charts |
| **Icons** | Lucide React | Modern cybersecurity icon suite |
| **Backend** | Python Flask | RESTful API with modular Flask Blueprints |
| **Database** | PostgreSQL / SQLite | Relational persistence with SQLAlchemy ORM |
| **Reconnaissance** | Python `socket`, `dnspython`, `requests` | DNS records, port discovery, and technology fingerprinting |
| **Auditing** | Python `ssl`, `cryptography`, `certifi` | TLS certificate validation, cipher inspection, header auditing |
| **Reporting** | ReportLab | Programmatic vector PDF generation |
| **Auth** | PyJWT, Werkzeug | Secure password hashing (pbkdf2) and JWT token authentication |

---

## 3. System Architecture & Workflow

```
[ Security Auditor / Admin ]
             │
             ▼
   [ React + Vite Frontend Dashboard ]
   ├── Authentication & Role Access
   ├── New Scan Wizard (Authorization Confirmation)
   ├── Interactive Charts & Security Score Gauge
   └── Findings Inspector & PDF Downloader
             │
             ▼ REST API (JWT Authenticated)
   [ Flask Backend Engine ]
   ├── SSRF & Target Validator ────► (Blocks 169.254.169.254 / Private IP ranges)
   ├── Module 1: Reconnaissance ───► DNS Lookup, Banner Grab, Port Scanner, Tech Detect
   ├── Module 2: Configuration ────► Security Headers, SSL/TLS Handshake, Cookies, Paths
   ├── Module 3: Reporting ────────► CVSS v3.1 Evaluation & Security Score Formula
   └── ReportLab Engine ───────────► Generates Executive PDF Security Reports
             │
             ▼
   [ PostgreSQL / SQLite Database ]
   ├── Users & AuthorizedTargets
   ├── Scans & ReconnaissanceResults
   ├── ConfigurationAudits & Vulnerabilities
   └── Reports Metadata
```

---

## 4. Main Security Modules

### Module 1: Web Server Reconnaissance
- **DNS Enumeration:** Queries A, AAAA, MX, NS, TXT, and CNAME records via DNS resolvers.
- **IP & Network Resolution:** Resolves target IP addresses and performs reverse DNS (PTR) lookups.
- **Web Server Banner Fingerprinting:** Inspects HTTP `Server`, `X-Powered-By`, and `Via` headers.
- **Technology Stack Identification:** Detects web servers (Nginx, Apache, Cloudflare, IIS, Caddy), frameworks (React, Vue, Next.js, Django, Express, WordPress), and languages (PHP, ASP.NET).
- **Authorized Port & Service Discovery:** Multi-threaded socket scanner auditing ports `80`, `443`, `8080`, `8443`, `8000`, `21`, `22`, `25`, `53`, `3306`, `5432`, `6379`, `27017`.
- **Response Latency Profiling:** Measures Round-Trip Time (RTT) in milliseconds.

### Module 2: Configuration Auditing
- **HTTP Security Header Audit:**
  - `Strict-Transport-Security` (HSTS): Checks `max-age`, `includeSubDomains`, `preload`.
  - `Content-Security-Policy` (CSP): Inspects script and object source directives.
  - `X-Frame-Options`: Verifies Clickjacking defense (`DENY` / `SAMEORIGIN`).
  - `X-Content-Type-Options`: Verifies MIME-sniffing prevention (`nosniff`).
  - `Referrer-Policy`: Audits outbound referrer information leakage.
  - `Permissions-Policy`: Restricts browser hardware access (camera, microphone, geolocation).
  - `Cache-Control`: Ensures authenticated routes are not cached publicly.
- **SSL/TLS Cryptographic Validation:**
  - Connects using Python `ssl` with trusted CA verification (`certifi`).
  - Validates Issuer, Subject/Common Name, Certificate Validity, and Days to Expiration.
  - Identifies negotiated TLS protocol version (TLSv1.2, TLSv1.3) and active Cipher Suite.
  - Verifies automatic HTTP (port 80) to HTTPS (port 443) redirection.
- **Cookie Security Analysis:**
  - Audits session cookies for missing `Secure`, `HttpOnly`, and `SameSite` flags.
- **Directory Listing & Exposed Files Detection:**
  - Non-destructive probes for `/.git/HEAD`, `/.env`, `/robots.txt`, `/server-status`, and directory index listings (`Index of /`).

### Module 3: Vulnerability Intelligence & Scoring
- **Automated Correlation:** Translates misconfigurations into structured security findings.
- **Severity Classification:** Classified into `Critical`, `High`, `Medium`, `Low`, and `Informational`.
- **CVSS v3.1 Scoring:** Computes standard CVSS vectors and base scores (e.g. `CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N`).
- **Security Score Algorithm (0–100%):**
  $$\text{Score} = \max(0, 100 - (25 \cdot C + 15 \cdot H + 7 \cdot M + 3 \cdot L + 1 \cdot I))$$
  - `90–100`: Grade A+
  - `80–89`: Grade A
  - `70–79`: Grade B
  - `60–69`: Grade C
  - `50–59`: Grade D
  - `<50`: Grade F
- **Actionable Remediation:** Supplies copyable server configuration snippets for Nginx, Apache, PHP, and modern web frameworks.

---

## 5. Database Schema

The database model is defined via SQLAlchemy ORM and available as raw SQL DDL in [`database/schema.sql`](file:///d:/Ethical%20hacking%20cap/database/schema.sql):

- **`users`**: User authentication, password hashes, organizations, and roles.
- **`authorized_targets`**: Whitelist of target domains, IPs, descriptions, and authorization approvers.
- **`scans`**: Scan sessions, target URLs, status, security score, grade, and duration.
- **`reconnaissance_results`**: Domain, DNS records JSON, IP lists, tech stack JSON, open ports JSON, response latency.
- **`configuration_audits`**: SSL details, cipher, days left, headers verification flags, cookie flags JSON, exposed paths JSON.
- **`vulnerabilities`**: Vulnerability title, category, severity, CVSS score, CVSS vector, CWE ID, description, impact, remediation snippet, evidence.
- **`reports`**: PDF report file metadata, storage paths, file size in KB, generation timestamps.

---

## 6. Quick Start Guide

### Step 1: Backend Setup

```powershell
# Open terminal in project root
cd "D:\Ethical hacking cap"

# Virtual environment is already configured in venv/
# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Run the Flask backend server
python backend/run.py
```
Backend runs at: `http://127.0.0.1:5000`

### Step 2: Frontend Setup

```powershell
# Open a second terminal
cd "D:\Ethical hacking cap\frontend"

# Start Vite React server (with openssl CA for Windows compatibility)
$env:NODE_OPTIONS="--use-openssl-ca"
npm run dev
```
Frontend runs at: `http://localhost:5173`

---

## 7. Default Credentials

The system automatically initializes demonstration data on startup:
- **Username:** `cyber_admin`
- **Password:** `Admin@12345`

---

## 8. REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new security auditor |
| `POST` | `/api/auth/login` | Authenticate and obtain JWT token |
| `GET` | `/api/auth/me` | Fetch active user profile |
| `GET` | `/api/stats/dashboard` | Aggregated dashboard metrics, severity counts, and history trend |
| `POST` | `/api/scans` | Launch new authorized security scan |
| `GET` | `/api/scans` | List all historical scans |
| `GET` | `/api/scans/<id>` | Full scan details (Recon + Audit + Vulnerabilities) |
| `DELETE` | `/api/scans/<id>` | Delete scan record and associated results |
| `GET` | `/api/vulnerabilities` | Query vulnerabilities with severity/category filters |
| `GET` | `/api/vulnerabilities/<id>` | Deep-dive vulnerability details and remediation |
| `GET` | `/api/targets` | List authorized target domains |
| `POST` | `/api/targets` | Register a new authorized target domain |
| `GET` | `/api/reports` | List generated PDF reports |
| `POST` | `/api/reports/generate/<id>` | Trigger PDF report generation for a scan |
| `GET` | `/api/reports/download/<id>` | Download the PDF security report |

---

## 9. Security & Legal Notice

This application is strictly designed for authorized administrative auditing and defensive evaluation of websites and servers that you own or have explicit written permission to test. Non-destructive checks only are performed. Do not use this tool against unauthorized systems.

#   C y b e r - R e c o n  
 