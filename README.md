# Web Server Reconnaissance, Configuration Auditing, and Vulnerability Reporting System

[![Security Auditing](https://img.shields.io/badge/Security-Defensive_Auditing-00f0ff?style=for-the-badge&logo=shield)](file:///d:/Ethical%20hacking%20cap)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%20%7C%203.13-3776ab?style=for-the-badge&logo=python)](file:///d:/Ethical%20hacking%20cap/backend)
[![Flask REST API](https://img.shields.io/badge/Backend-Flask_REST_API-black?style=for-the-badge&logo=flask)](file:///d:/Ethical%20hacking%20cap/backend)
[![React 18 Vite](https://img.shields.io/badge/Frontend-React_18_%2B_Vite-61dafb?style=for-the-badge&logo=react)](file:///d:/Ethical%20hacking%20cap/frontend)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38bdf8?style=for-the-badge&logo=tailwindcss)](file:///d:/Ethical%20hacking%20cap/frontend)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_%2F_SQLite-336791?style=for-the-badge&logo=postgresql)](file:///d:/Ethical%20hacking%20cap/database/schema.sql)
[![ReportLab PDF](https://img.shields.io/badge/Reporting-ReportLab_PDF-e11d48?style=for-the-badge&logo=adobeacrobatreader)](file:///d:/Ethical%20hacking%20cap/backend/app/utils/pdf_generator.py)

---

## 1. Executive Summary & Plain-English Overview

### What is this system?
The **Web Server Reconnaissance, Configuration Auditing, and Vulnerability Reporting System** (internally codenamed **CyberRecon**) is an automated cybersecurity platform built for systems administrators, penetration testers, DevSecOps teams, and compliance auditors.

Instead of running separate manual command-line tools for DNS lookups, port scanning, SSL testing, header auditing, and report writing, this system unifies the entire workflow into a **single, automated, non-destructive audit engine** controlled via a web dashboard.

### What does it do when you give it a URL?
```
1. DISCOVER          2. AUDIT CONFIGURATION          3. SCORE & REPORT
+-----------------+  +-----------------------------+  +-----------------------+
| Target Domain   |  | * 7 Security HTTP Headers   |  | * CVSS v3.1 Scores    |
| * DNS Records   |->| * SSL/TLS Ciphers & Expiry  |->| * 0-100% Health Grade |
| * Open Ports    |  | * Cookie Flags (HttpOnly)   |  | * Fix Recommendations |
| * Server Banner |  | * Sensitive Path Leaks      |  | * Executive PDF File  |
+-----------------+  +-----------------------------+  +-----------------------+
```

1. **Reconnaissance (Asset Discovery):** Identifies target IP addresses, DNS zone configurations, web server software, technology stack, and exposed service ports.
2. **Configuration Auditing (Defensive Checks):** Inspects HTTP security headers, verifies SSL/TLS encryption strength and certificate expiry, audits session cookies, checks HTTP-to-HTTPS enforcement, and detects exposed sensitive files (like `/.git` or `/.env`).
3. **Vulnerability Intelligence & Scoring:** Translates detected misconfigurations into standardized **CVSS v3.1** vulnerability ratings, calculates an overall **Security Posture Score (0–100%)** with a letter grade (**A+ to F**), and provides copy-paste remediation configurations for Nginx, Apache, PHP, and modern web frameworks.
4. **Executive PDF Generation:** Programmatically builds a vector PDF audit report complete with executive summaries, risk distribution charts, and technical remediation roadmaps ready for C-suite presentation.
5. **SSRF Safeguards:** Built with strict safety controls that block Server-Side Request Forgery (SSRF), internal loopback probes, and cloud metadata access (`169.254.169.254`).

---

## 2. System & Deployment Architecture

The system is designed with a decoupled **3-Tier Enterprise Deployment Model** separating the presentation interface, the API/business engine, and the persistent data tier.

### 2.1 Multi-Tier Deployment Architecture (Mermaid)

```mermaid
flowchart TD
    subgraph ClientTier ["1. CLIENT TIER (Presentation)"]
        User["Security Auditor / Web Browser"]
        SPA["React 18 Single Page Application<br/>(Vite + Tailwind CSS + Recharts)"]
        User <-->|HTTPS / TLS 1.3| SPA
    end

    subgraph IngressTier ["2. INGRESS & REVERSE PROXY TIER"]
        Nginx["Nginx Reverse Proxy & Load Balancer<br/>Port 80 / 443"]
        SPA <-->|Static HTML/JS/CSS Assets| Nginx
        Nginx <-->|SSL Termination & Rate Limiting| Nginx
    end

    subgraph AppTier ["3. APPLICATION SERVER TIER (WSGI / Flask)"]
        Gunicorn["Gunicorn / Waitress WSGI Server<br/>(Multi-Worker Cluster)"]
        Nginx -->|Proxy Pass /api to :5000| Gunicorn
        
        subgraph SecurityEngine ["CyberRecon Security Engine"]
            Router["Flask Blueprints API Router<br/>JWT Auth Guard"]
            SSRF["SSRF & Target Validator<br/>(Blocks 169.254.169.254 & RFC 1918)"]
            Mod1["Module 1: Reconnaissance<br/>(DNS, Ports, Banners, Tech Stack)"]
            Mod2["Module 2: Config Auditor<br/>(Headers, SSL/TLS, Cookies, Paths)"]
            Mod3["Module 3: Scoring & Intelligence<br/>(CVSS v3.1, 0-100 Score, Remediation)"]
            PDFGen["ReportLab PDF Engine<br/>(High-Resolution Vector Reports)"]
        end
        
        Gunicorn --> Router
        Router --> SSRF
        SSRF --> Mod1
        SSRF --> Mod2
        Mod1 & Mod2 --> Mod3
        Mod3 --> PDFGen
    end

    subgraph DataTier ["4. DATA PERSISTENCE & STORAGE TIER"]
        PostgreSQL[("PostgreSQL Database / SQLite Fallback<br/>SQLAlchemy ORM")]
        FileStore[("PDF Reports Storage<br/>backend/reports_storage/")]
        
        Router <-->|Store Users, Targets, Scans, Vulns| PostgreSQL
        PDFGen -->|Save Vector PDFs| FileStore
        Router <-->|Serve Generated PDFs| FileStore
    end

    subgraph TargetNetwork ["5. AUDITED EXTERNAL NETWORK"]
        TargetHost["Target Web Server Infrastructure<br/>(Authorized Domains Only)"]
        DNSResolver["Public DNS Resolvers<br/>(8.8.8.8 / 1.1.1.1)"]
        
        Mod1 -.->|DNS Queries| DNSResolver
        Mod1 -.->|Socket SYN / TCP Connect| TargetHost
        Mod2 -.->|HTTP/HTTPS HEAD / GET Probes| TargetHost
        Mod2 -.->|TLS Handshake & Cert Inspection| TargetHost
    end

    classDef primary fill:#0f172a,stroke:#00f0ff,stroke-width:2px,color:#e2e8f0;
    classDef secondary fill:#1e293b,stroke:#38bdf8,stroke-width:1px,color:#e2e8f0;
    classDef storage fill:#022c22,stroke:#10b981,stroke-width:1px,color:#e2e8f0;
    classDef external fill:#2e1065,stroke:#a855f7,stroke-width:1px,color:#e2e8f0;

    class SPA,Nginx,Gunicorn,Router primary;
    class SSRF,Mod1,Mod2,Mod3,PDFGen secondary;
    class PostgreSQL,FileStore storage;
    class TargetHost,DNSResolver external;
```

### 2.2 Text / ASCII Architecture Overview

```
[ Security Auditor Web Browser ]
              |
              v HTTPS (Port 443 / Port 80)
+-------------------------------------------------------------+
| 1. INGRESS & REVERSE PROXY LAYER (Nginx)                    |
|   * SSL/TLS Termination (Strict ciphers, HSTS)              |
|   * Serves Pre-built React Production Bundle (Static HTML)  |
|   * Forwards /api/* requests to WSGI Application Server     |
|   * Request Rate Limiting & Buffer Overflow Defense         |
+-----------------------------+-------------------------------+
                              | Reverse Proxy (HTTP to 127.0.0.1:5000)
+-----------------------------v-------------------------------+
| 2. APPLICATION SERVER LAYER (Gunicorn / Flask REST API)      |
|   * PyJWT Token Authentication & Role-Based Access Control  |
|   * SSRF Protection Filter (Disallows private/cloud IPs)    |
|   +-------------------------------------------------------+ |
|   | CyberRecon Modular Engine:                            | |
|   |  [Mod 1: Recon]      -> DNS, IP PTR, Ports, Banners   | |
|   |  [Mod 2: Audit]      -> Headers, TLS/SSL, Cookies     | |
|   |  [Mod 3: Scoring]    -> CVSS v3.1, Posture Score (0-100)|
|   |  [ReportLab Engine]  -> Vector PDF Executive Reports  | |
|   +-------------------------------------------------------+ |
+-----------------------------+-------------------------------+
                              |
              +---------------+---------------+
              |                               |
              v                               v
+---------------------------+   +---------------------------+
| 3. PERSISTENCE TIER       |   | 4. ARTIFACT STORAGE       |
|  PostgreSQL 15+ / SQLite  |   |  Encrypted Local Files    |
|  * Users & Auth Tokens    |   |  * PDF Executive Reports  |
|  * Authorized Targets     |   |  * Audit Timestamps       |
|  * Scans & Results Tables |   |  * Scan Export Bundles    |
+---------------------------+   +---------------------------+
```

---

## 3. Project Directory Structure

```
Ethical hacking cap/
├── README.md                           # Master documentation & deployment reference
├── run_all.bat                         # 1-Click launcher for both backend & frontend
├── run_backend.bat                     # Windows batch launcher for Python backend
├── run_frontend.bat                    # Windows batch launcher for Vite frontend
├── setup_vscode.md                     # VSCode configuration and debugger guide
│
├── database/
│   └── schema.sql                      # Production PostgreSQL DDL schema & indexes
│
├── backend/                            # Flask REST API application
│   ├── run.py                          # Flask entrypoint script
│   ├── requirements.txt                # Python backend dependencies
│   ├── .env                            # Active environment configuration
│   ├── .env.example                    # Environment configuration template
│   ├── instance/
│   │   └── cyber_recon.db              # SQLite development database
│   ├── reports_storage/                # Saved vector PDF security reports
│   └── app/
│       ├── __init__.py                 # Application factory (Flask, CORS, DB, Blueprints)
│       ├── config.py                   # Global configuration & environment loader
│       ├── seed.py                     # Initial seed script (admin credentials & demo scans)
│       │
│       ├── api/                        # REST API blueprint routes
│       │   ├── auth.py                 # JWT authentication (/login, /register, /me)
│       │   ├── scans.py                # Scan orchestration (/api/scans)
│       │   ├── targets.py              # Whitelisted target domains (/api/targets)
│       │   ├── vulnerabilities.py      # Vulnerability catalog (/api/vulnerabilities)
│       │   ├── reports.py              # PDF report generator (/api/reports/download)
│       │   └── stats.py                # Dashboard statistics (/api/stats/dashboard)
│       │
│       ├── models/                     # SQLAlchemy relational models
│       │   ├── user.py                 # User authentication & roles
│       │   ├── target.py               # Authorized audit targets
│       │   ├── scan.py                 # Audit session metadata & scores
│       │   ├── recon.py                # Reconnaissance results & open ports
│       │   ├── audit.py                # Header & SSL configuration audits
│       │   ├── vulnerability.py        # Detected vulnerabilities & CVSS scores
│       │   └── report.py               # Generated PDF report metadata
│       │
│       ├── modules/                    # Core cybersecurity audit logic
│       │   ├── recon.py                # Module 1: DNS, IP, Port scan, Banner grab
│       │   ├── audit.py                # Module 2: Headers, SSL/TLS, Cookies, Files
│       │   └── reporting.py            # Module 3: CVSS v3.1 calculator & scoring
│       │
│       └── utils/                      # Helper utilities & safety layers
│           ├── pdf_generator.py        # ReportLab vector PDF audit generator
│           └── ssrf_validator.py       # SSRF firewall & IP range validator
│
└── frontend/                           # React 18 + Vite frontend application
    ├── package.json                    # NPM packages & frontend dependencies
    ├── vite.config.js                  # Vite configuration & dev proxy
    ├── tailwind.config.js              # Custom dark-theme cybersecurity styles
    └── src/
        ├── main.jsx                    # React entrypoint
        ├── App.jsx                     # Root router & layout wrapper
        ├── index.css                   # Tailwind styles & glowing accents
        │
        ├── context/
        │   └── AuthContext.jsx         # Global JWT auth state & persistent session
        │
        ├── services/
        │   └── api.js                  # Axios client with automated JWT interceptor
        │
        ├── components/                 # Reusable UI component library
        │   ├── Navbar.jsx              # Navigation bar with user status
        │   ├── Sidebar.jsx             # Quick navigation menu
        │   ├── StatCard.jsx            # KPI metric cards with glow indicators
        │   ├── ScoreGauge.jsx          # SVG circular security score gauge (0-100)
        │   ├── VulnerabilityBadge.jsx  # Severity color badges (Critical to Info)
        │   ├── ScanProgressBar.jsx     # Live scan phase progress indicator
        │   └── Charts.jsx              # Recharts severity donut & trend graphs
        │
        └── pages/                      # Application view pages
            ├── Dashboard.jsx           # Main executive overview & analytics
            ├── Scans.jsx               # New scan launch wizard & past history
            ├── ScanDetail.jsx          # Comprehensive 3-tab audit results
            ├── Vulnerabilities.jsx     # Filterable vulnerability inventory
            ├── Targets.jsx             # Target authorization whitelist
            ├── Reports.jsx             # PDF report archive & download center
            ├── Login.jsx               # Auditor login portal
            └── Register.jsx            # New account registration
```

---

## 4. Deep-Dive: The Three Core Security Modules

### Module 1: Web Server Reconnaissance (`backend/app/modules/recon.py`)
*Purpose: Automated, non-destructive external asset discovery.*
- **DNS Zone Enumeration:** Performs asynchronous DNS queries across standard record types: `A` (IPv4), `AAAA` (IPv6), `MX` (Mail Exchangers), `NS` (Name Servers), `TXT` (SPF/verification records), and `CNAME` (Aliases) using custom, resilient DNS resolvers (`8.8.8.8`, `1.1.1.1`).
- **IP & Reverse DNS Resolution:** Identifies target IP addresses and queries PTR records for hostname attribution.
- **Port & Service Discovery:** Multi-threaded socket connect scans against common service ports (`80`, `443`, `8080`, `8443`, `8000`, `21`, `22`, `25`, `53`, `3306`, `5432`, `6379`, `27017`) with strict per-socket timeouts to prevent hanging.
- **Banner Grabbing & Server Fingerprinting:** Reads HTTP response headers (`Server`, `X-Powered-By`, `Via`) to identify server software and underlying runtime versions.
- **Technology Stack Identification:** Heuristically inspects HTML structure, JavaScript script tags, and cookies to recognize frontend frameworks (React, Vue, Next.js), CMS platforms (WordPress, Drupal), and backend architectures (Django, Express, Laravel).
- **Latency Profiling:** Measures connection Round-Trip Time (RTT) in milliseconds.

### Module 2: Deep Configuration Auditing (`backend/app/modules/audit.py`)
*Purpose: Verifying compliance against modern hardening standards.*
- **HTTP Security Header Audit:**
  - `Strict-Transport-Security` (HSTS): Checks for `max-age` (minimum 1 year / 31536000s), `includeSubDomains`, and `preload`.
  - `Content-Security-Policy` (CSP): Ensures script and object source directives restrict Cross-Site Scripting (XSS).
  - `X-Frame-Options`: Verifies Clickjacking defense (`DENY` or `SAMEORIGIN`).
  - `X-Content-Type-Options`: Confirms MIME-type sniffing is blocked (`nosniff`).
  - `Referrer-Policy`: Audits leakage of confidential URL parameters in the `Referer` header.
  - `Permissions-Policy`: Verifies explicit disabling of unauthorized browser hardware APIs (geolocation, microphone, camera).
  - `Cache-Control`: Ensures sensitive authenticated endpoints do not allow public browser caching.
- **SSL/TLS Cryptographic Handshake & Certificate Verification:**
  - Connects using Python's native `ssl` module backed by trusted Mozilla CA bundles (`certifi`).
  - Verifies certificate subject, issuing authority (CA), signature algorithm, and validity period (identifying expired or soon-to-expire certs).
  - Inspects negotiated protocol version (enforcing TLS 1.2 or TLS 1.3 and flagging legacy TLS 1.0/1.1 or SSLv3).
  - Validates cipher suite security and verifies automatic HTTP (port 80) to HTTPS (port 443) redirection.
- **Cookie Security Inspection:**
  - Parses every `Set-Cookie` header to enforce `Secure` (HTTPS only), `HttpOnly` (blocks JavaScript access via XSS), and `SameSite=Strict|Lax` (Cross-Site Request Forgery mitigation).
- **Sensitive Path & Information Disclosure Probing:**
  - Performs non-destructive `HEAD` or small `GET` probes for high-risk exposed paths: `/.git/HEAD`, `/.env`, `/robots.txt`, `/server-status`, and directory index listings (`Index of /`).

### Module 3: Vulnerability Intelligence, CVSS v3.1 & Risk Scoring (`backend/app/modules/reporting.py`)
*Purpose: Quantifying technical risk and translating findings into actionable remediation.*
- **Automated Defect Correlation:** Maps failed configuration checks directly to industry-standard **MITRE CWE** identifiers (e.g., CWE-693: Protection Mechanism Failure, CWE-319: Cleartext Transmission of Sensitive Information, CWE-16: Configuration).
- **CVSS v3.1 Scoring Engine:** Computes vector strings and base metrics (Attack Vector, Attack Complexity, Privileges Required, User Interaction, Scope, Confidentiality, Integrity, Availability) for every identified defect.
- **Security Posture Score Algorithm (0–100%):**
  $$\text{Security Score} = \max\Big(0,\; 100 - \big(25 \times N_{\text{Critical}} + 15 \times N_{\text{High}} + 7 \times N_{\text{Medium}} + 3 \times N_{\text{Low}} + 1 \times N_{\text{Info}}\big)\Big)$$

| Score Range | Letter Grade | Security Posture Status |
| :---: | :---: | :--- |
| **90 – 100%** | **A+** | **Hardened:** Excellent security configuration and best-practice adherence. |
| **80 – 89%** | **A** | **Good:** Minor header omissions or non-critical configuration improvements needed. |
| **70 – 79%** | **B** | **Moderate:** Multiple missing security headers or cookies lacking security flags. |
| **60 – 69%** | **C** | **Needs Improvement:** Significant misconfigurations; missing HSTS or weak TLS. |
| **50 – 59%** | **D** | **Poor:** High-severity risks; plain-text HTTP or exposed sensitive files. |
| **< 50%** | **F** | **Critical:** Severe vulnerabilities present requiring immediate emergency remediation. |

- **Step-by-Step Remediation Generator:** Provides production-ready configuration snippets tailored for **Nginx**, **Apache**, **PHP**, and **Node.js Express** so administrators can patch findings immediately.

### Executive PDF Report Engine (`backend/app/utils/pdf_generator.py`)
- Automatically generates high-resolution, vector-based executive reports via **ReportLab**.
- Includes:
  1. Executive Summary & Metadata (Target, Date, Duration, Auditor).
  2. Security Posture Score, Grade badge, and Risk Breakdown.
  3. Reconnaissance Inventory (DNS, IPs, Ports, Tech Stack).
  4. Configuration Audit Matrix (Headers, SSL, Cookies, Paths).
  5. Detailed Findings Catalog (CVSS, CWE, Description, Technical Evidence).
  6. Actionable Remediation Guidance.

---

## 5. Quick Start: Local Development Setup

To test and run the project locally on your workstation, follow either the **1-Click Batch method** or manual terminal steps.

### Method A: One-Click Quick Launch (Windows)
Double-click `run_all.bat` in the project root:
```cmd
d:\Ethical hacking cap\run_all.bat
```
This automatically starts the Python Flask backend at `http://127.0.0.1:5000` and the React Vite frontend at `http://localhost:5173`.

---

### Method B: Manual Step-by-Step Launch

#### 1. Backend Setup
```powershell
# Open terminal in project root
cd "d:\Ethical hacking cap"

# Activate the virtual environment
.\venv\Scripts\Activate.ps1

# Run the backend Flask server
python backend/run.py
```
> The backend initializes the SQLite database, runs sample seeds, and listens on `http://127.0.0.1:5000`.

#### 2. Frontend Setup
```powershell
# Open a second terminal
cd "d:\Ethical hacking cap\frontend"

# Fix Windows Node.js cert store assertion (Node 20+)
$env:NODE_OPTIONS="--use-openssl-ca"

# Start the Vite React development server
npm run dev
```
> Open your browser and navigate to `http://localhost:5173`.

#### 3. Default Login Credentials
| Field | Value |
| :--- | :--- |
| **Username** | `cyber_admin` |
| **Password** | `Admin@12345` |

---

## 6. Production Deployment Model (Enterprise Guide)

For enterprise production environments (e.g. Ubuntu 22.04 / Debian / AWS EC2 / DigitalOcean), deploy the application using the **Production Stack**:
- **Reverse Proxy:** Nginx with SSL/TLS termination, static caching, and rate limiting.
- **Application Server:** Gunicorn WSGI running multiple Python worker processes.
- **Database:** PostgreSQL 15+ with connection pooling.
- **Static Assets:** Optimized, minified React 18 production build (`dist/`).

```
Internet (Port 443 HTTPS)
        |
        v
[ Nginx Reverse Proxy ]
  |-- /               --> Serves /var/www/cyber-recon/frontend/dist (Fast static files)
  |-- /api/*          --> Reverse proxy to http://127.0.0.1:5000 (Gunicorn WSGI)
  \-- /reports/*      --> Secure authenticated PDF downloads
        |
        v
[ Gunicorn WSGI Cluster (4 Workers) ]
        |
        v
[ PostgreSQL 15 Database ]
```

---

### Step 1: PostgreSQL Production Database Setup

1. Install PostgreSQL and create the dedicated database and user:
```bash
sudo apt update && sudo apt install -y postgresql postgresql-contrib

sudo -u postgres psql -c "CREATE USER cyberadmin WITH PASSWORD 'StrongProductionPassword123!';"
sudo -u postgres psql -c "CREATE DATABASE cyber_recon OWNER cyberadmin;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE cyber_recon TO cyberadmin;"
```

2. Initialize the schema using the provided SQL file [`database/schema.sql`](file:///d:/Ethical%20hacking%20cap/database/schema.sql):
```bash
psql -U cyberadmin -d cyber_recon -f database/schema.sql
```

---

### Step 2: Backend Production Configuration

1. Create a production `.env` file inside `backend/.env`:
```ini
FLASK_ENV=production
SECRET_KEY=e83a9d701f2d3a9c7b4e1f8a6c5d2e4b8a7c9f1e3d5a7b9c
JWT_SECRET_KEY=9f8e7d6c5b4a3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f
DATABASE_URL=postgresql://cyberadmin:StrongProductionPassword123!@127.0.0.1:5432/cyber_recon
CORS_ORIGINS=https://recon.yourdomain.com
REPORTS_STORAGE_PATH=/var/www/cyber-recon/backend/reports_storage
```

2. Install production Python packages and Gunicorn:
```bash
cd /var/www/cyber-recon/backend
source /var/www/cyber-recon/venv/bin/activate
pip install -r requirements.txt gunicorn psycopg2-binary
```

---

### Step 3: Configure Systemd Service for Gunicorn

Create a systemd service file at `/etc/systemd/system/cyber-recon.service`:
```ini
[Unit]
Description=CyberRecon Flask WSGI Application Service
After=network.target postgresql.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/cyber-recon/backend
Environment="PATH=/var/www/cyber-recon/venv/bin"
EnvironmentFile=/var/www/cyber-recon/backend/.env
ExecStart=/var/www/cyber-recon/venv/bin/gunicorn \
    --workers 4 \
    --bind 127.0.0.1:5000 \
    --timeout 120 \
    --access-logfile /var/log/cyber-recon/access.log \
    --error-logfile /var/log/cyber-recon/error.log \
    "app:create_app()"

Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Enable and start the service:
```bash
sudo mkdir -p /var/log/cyber-recon
sudo chown -R www-data:www-data /var/log/cyber-recon
sudo systemctl daemon-reload
sudo systemctl enable cyber-recon
sudo systemctl start cyber-recon
```

---

### Step 4: Build the React Frontend

Compile the React frontend into static, minified HTML, CSS, and JS assets:
```bash
cd /var/www/cyber-recon/frontend
npm install
npm run build
```
This outputs the production assets into `frontend/dist/`.

---

### Step 5: Configure Nginx as Reverse Proxy & Static Host

Create an Nginx server configuration at `/etc/nginx/sites-available/cyber-recon`:
```nginx
# Rate limiting zone for API endpoints
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

server {
    listen 80;
    server_name recon.yourdomain.com;
    # Redirect all HTTP traffic to HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name recon.yourdomain.com;

    # SSL Certificates (managed via Certbot or custom CA)
    ssl_certificate /etc/letsencrypt/live/recon.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/recon.yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Hardening Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # 1. Serve React Frontend Static Files
    root /var/www/cyber-recon/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 2. Reverse Proxy API Requests to Gunicorn
    location /api/ {
        limit_req zone=api_limit burst=20 nodelay;

        proxy_pass http://127.0.0.1:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Timeouts for longer multi-step security scans
        proxy_connect_timeout 60s;
        proxy_read_timeout 120s;
        proxy_send_timeout 120s;
    }

    # 3. Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, no-transform";
    }
}
```

Enable the site and reload Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/cyber-recon /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

### Step 6: Containerized Deployment (Docker & Docker-Compose)

If you prefer containerized deployment, use the following `docker-compose.yml` model:

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    container_name: cyber_recon_db
    restart: always
    environment:
      POSTGRES_DB: cyber_recon
      POSTGRES_USER: cyberadmin
      POSTGRES_PASSWORD: StrongProductionPassword123!
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    networks:
      - recon_net

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: cyber_recon_api
    restart: always
    environment:
      DATABASE_URL: postgresql://cyberadmin:StrongProductionPassword123!@db:5432/cyber_recon
      FLASK_ENV: production
      SECRET_KEY: ${SECRET_KEY}
      JWT_SECRET_KEY: ${JWT_SECRET_KEY}
    depends_on:
      - db
    volumes:
      - reports_volume:/app/reports_storage
    networks:
      - recon_net

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: cyber_recon_web
    restart: always
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    volumes:
      - reports_volume:/usr/share/nginx/html/reports
    networks:
      - recon_net

volumes:
  postgres_data:
  reports_volume:

networks:
  recon_net:
    driver: bridge
```

---

## 7. REST API Documentation

All API routes (except `/api/auth/login` and `/api/auth/register`) require an HTTP `Authorization: Bearer <JWT_TOKEN>` header.

| Method | Endpoint | Description | Request Body / Parameters |
| :---: | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate auditor & receive JWT | `{ "username": "cyber_admin", "password": "..." }` |
| `POST` | `/api/auth/register` | Register new security user | `{ "username": "auditor1", "email": "...", "password": "..." }` |
| `GET` | `/api/auth/me` | Return active user profile & role | *None (Requires Bearer Token)* |
| `GET` | `/api/stats/dashboard` | Dashboard KPIs, severity counts, and trend | *None* |
| `POST` | `/api/scans` | Launch new authorized security scan | `{ "target_url": "https://example.com", "scan_type": "full", "confirm_authorized": true }` |
| `GET` | `/api/scans` | Paginated list of historical audits | `?page=1&per_page=10` |
| `GET` | `/api/scans/<id>` | Full scan result (Recon + Audit + Findings) | *None* |
| `DELETE`| `/api/scans/<id>` | Remove audit record and associated results | *None* |
| `GET` | `/api/vulnerabilities` | Query all detected vulnerabilities | `?severity=High&category=Headers` |
| `GET` | `/api/vulnerabilities/<id>` | Detailed finding analysis & remediation code | *None* |
| `GET` | `/api/targets` | List pre-approved audit domains | *None* |
| `POST` | `/api/targets` | Add target domain to authorization whitelist | `{ "domain": "example.com", "description": "Corporate Web Server" }` |
| `GET` | `/api/reports` | Catalog of generated PDF audit reports | *None* |
| `POST` | `/api/reports/generate/<id>` | Manually trigger PDF generation for a scan | *None* |
| `GET` | `/api/reports/download/<id>` | Stream & download executive PDF report | *None (Returns `application/pdf`)* |

---

## 8. Defensive Security & Ethical Safeguards

1. **Authorization Enforcement:** The platform mandates an explicit `confirm_authorized=true` flag before initiating any scan, ensuring adherence to corporate Rules of Engagement (RoE).
2. **Strict SSRF Firewall:** Every submitted target URL is validated by [`backend/app/utils/ssrf_validator.py`](file:///d:/Ethical%20hacking%20cap/backend/app/utils/ssrf_validator.py). The system automatically resolves hostnames and refuses scans against:
   - Loopback interfaces (`127.0.0.0/8`, `::1`)
   - Private RFC 1918 subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`)
   - Cloud instance metadata services (`169.254.169.254`)
   - Broadcast and link-local ranges
3. **Passive & Non-Destructive Operations:** Audits are strictly passive or low-impact (DNS queries, standard TCP socket connects, and standard HTTP/HTTPS `HEAD`/`GET` requests). No exploits, fuzzing payloads, or denial-of-service conditions are ever generated.

---

## 9. Legal & Compliance Disclaimer

> [!IMPORTANT]
> This software is designed **exclusively for authorized penetration testing, security auditing, educational research, and defensive configuration assessment**.
>
> Testing systems without prior explicit written authorization from the system owner is illegal under computer misuse legislation (including the US Computer Fraud and Abuse Act, UK Computer Misuse Act, and equivalent international statutes). The authors and contributors assume no liability for misuse of this software.

---

## 10. Authors & Acknowledgements
- **Project:** Web Server Reconnaissance, Configuration Auditing, and Vulnerability Reporting System
- **Core Technologies:** Python Flask, React 18, Vite, Tailwind CSS, ReportLab, SQLAlchemy, PostgreSQL.
- **Standards:** CVSS v3.1 Specification, MITRE CWE, OWASP Top 10 Web Application Security Risks.
