# Step-by-Step VS Code Setup & Execution Guide

This guide explains how to set up, debug, and run the **Web Server Reconnaissance, Configuration Auditing, and Vulnerability Reporting System** in Visual Studio Code.

---

## 1. Prerequisites

Ensure the following tools are installed on your machine:
- **Visual Studio Code** (Latest version)
- **Python 3.11+** (Python 3.13 is fully supported)
- **Node.js 18+** (v22+ supported)
- **Git** (optional, recommended)
- **PostgreSQL 14+** (Optional: application automatically defaults to SQLite if PostgreSQL is not active)

---

## 2. Recommended VS Code Extensions

Open VS Code Extensions view (`Ctrl + Shift + X`) and install:
1. **Python** (`ms-python.python`)
2. **Pylance** (`ms-python.vscode-pylance`)
3. **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`)
4. **ESLint** (`dbaeumer.vscode-eslint`)

---

## 3. Project Workspace Configuration

1. Open the project root folder in VS Code:
   ```powershell
   code "D:\Ethical hacking cap"
   ```

2. Select the Python Virtual Environment:
   - Press `Ctrl + Shift + P`
   - Type and select: `Python: Select Interpreter`
   - Choose: `.\venv\Scripts\python.exe` (Virtual Environment created in project)

---

## 4. Running the Application (Dual Terminal Method)

### Terminal 1: Launch Backend (Flask REST API)

In the VS Code terminal (`Ctrl + ~`):

```powershell
# Activate Python virtual environment
.\venv\Scripts\Activate.ps1

# (Optional: set environment if needed)
$env:PYTHONPATH="backend"

# Run Flask backend server
python backend/run.py
```

Expected output:
```text
[*] Starting CyberRecon Backend Server on http://127.0.0.1:5000
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
```

> **Note on Initial Run:** On first startup, the backend automatically creates database tables and seeds demonstration scans, findings, and sample PDF reports.

---

### Terminal 2: Launch Frontend (React + Vite)

Open a second terminal tab (`Ctrl + Shift + 5` or click `+` in terminal):

```powershell
cd frontend

# Set NODE_OPTIONS for Windows root certificate compatibility
$env:NODE_OPTIONS="--use-openssl-ca"

# Start Vite development server
npm run dev
```

Expected output:
```text
  VITE v6.x.x  ready in 250 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open **`http://localhost:5173`** in your browser.

---

## 5. Demo Account Login

Use the seeded credentials to log into the dashboard:
- **Username:** `cyber_admin`
- **Password:** `Admin@12345`

Or click **"Fill Demo"** on the login page for one-click authentication.

---

## 6. How to Configure PostgreSQL (Optional)

By default, the backend connects using SQLite for instant plug-and-play execution. To use PostgreSQL:

1. Create a database in PostgreSQL:
   ```sql
   CREATE DATABASE cyber_recon_db;
   ```
2. Open `backend/.env` and update `DATABASE_URL`:
   ```env
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/cyber_recon_db
   ```
3. Restart the Flask server. SQLAlchemy will automatically connect to PostgreSQL and create all required tables.
4. You can also inspect the raw DDL schema in `database/schema.sql`.

---

## 7. How to Execute a Security Scan

1. Click **"+ NEW AUDIT"** in the top navigation or sidebar.
2. Enter an authorized target domain or URL (e.g. `demo-shop.securelab.internal` or `https://example.com`).
3. Select assessment scope:
   - **Full Security Audit** (Reconnaissance + Configuration Auditing + Vulnerability Assessment)
   - **Passive Recon Only**
   - **Config Audit Only**
4. Check the **Authorization & Ethical Scope Acknowledgment** box.
5. Click **"Launch Cybersecurity Assessment"**.
6. View live multi-phase scan execution and automatically generated PDF reports!

