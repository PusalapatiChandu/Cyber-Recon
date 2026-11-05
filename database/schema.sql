-- =========================================================================
-- CyberRecon - Web Server Reconnaissance & Vulnerability Reporting System
-- PostgreSQL Database Schema (DDL)
-- =========================================================================

-- Drop existing tables if re-initializing (in reverse dependency order)
DROP TABLE IF EXISTS reports CASCADE;
DROP TABLE IF EXISTS vulnerabilities CASCADE;
DROP TABLE IF EXISTS configuration_audits CASCADE;
DROP TABLE IF EXISTS reconnaissance_results CASCADE;
DROP TABLE IF EXISTS scans CASCADE;
DROP TABLE IF EXISTS authorized_targets CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(80) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    organization VARCHAR(120) DEFAULT 'CyberSecurity Corp',
    role VARCHAR(50) DEFAULT 'auditor', -- admin, auditor, viewer
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);

-- 2. Authorized Targets Table
CREATE TABLE authorized_targets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    domain VARCHAR(255) NOT NULL,
    ip_address VARCHAR(64),
    description VARCHAR(255),
    authorization_status VARCHAR(50) DEFAULT 'authorized', -- authorized, pending, revoked
    authorized_by VARCHAR(120),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_targets_user ON authorized_targets(user_id);
CREATE INDEX idx_targets_domain ON authorized_targets(domain);

-- 3. Scans Table
CREATE TABLE scans (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id INTEGER REFERENCES authorized_targets(id) ON DELETE SET NULL,
    target_url VARCHAR(512) NOT NULL,
    scan_type VARCHAR(50) DEFAULT 'full', -- full, recon_only, audit_only
    status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed
    security_score INTEGER DEFAULT 100,
    security_grade VARCHAR(5) DEFAULT 'A+',
    total_findings INTEGER DEFAULT 0,
    critical_count INTEGER DEFAULT 0,
    high_count INTEGER DEFAULT 0,
    medium_count INTEGER DEFAULT 0,
    low_count INTEGER DEFAULT 0,
    info_count INTEGER DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT
);

CREATE INDEX idx_scans_user ON scans(user_id);
CREATE INDEX idx_scans_status ON scans(status);
CREATE INDEX idx_scans_started ON scans(started_at);

-- 4. Reconnaissance Results Table (Module 1)
CREATE TABLE reconnaissance_results (
    id SERIAL PRIMARY KEY,
    scan_id INTEGER NOT NULL UNIQUE REFERENCES scans(id) ON DELETE CASCADE,
    domain VARCHAR(255) NOT NULL,
    ip_addresses_json TEXT DEFAULT '[]',
    dns_records_json TEXT DEFAULT '{}',
    reverse_dns VARCHAR(255),
    server_banner VARCHAR(255),
    powered_by VARCHAR(255),
    tech_stack_json TEXT DEFAULT '[]',
    open_ports_json TEXT DEFAULT '[]',
    latency_ms DOUBLE PRECISION,
    status_code INTEGER,
    http_version VARCHAR(20),
    response_headers_json TEXT DEFAULT '{}'
);

CREATE INDEX idx_recon_scan ON reconnaissance_results(scan_id);

-- 5. Configuration Audits Table (Module 2)
CREATE TABLE configuration_audits (
    id SERIAL PRIMARY KEY,
    scan_id INTEGER NOT NULL UNIQUE REFERENCES scans(id) ON DELETE CASCADE,
    https_enabled BOOLEAN DEFAULT FALSE,
    https_redirect BOOLEAN DEFAULT FALSE,
    ssl_valid BOOLEAN DEFAULT FALSE,
    ssl_issuer VARCHAR(255),
    ssl_subject VARCHAR(255),
    ssl_version VARCHAR(50),
    ssl_cipher VARCHAR(100),
    ssl_expiry_date VARCHAR(100),
    ssl_days_left INTEGER,
    hsts_configured BOOLEAN DEFAULT FALSE,
    hsts_value VARCHAR(255),
    csp_configured BOOLEAN DEFAULT FALSE,
    csp_value TEXT,
    x_frame_options VARCHAR(100),
    x_content_type_options VARCHAR(100),
    referrer_policy VARCHAR(100),
    permissions_policy TEXT,
    cache_control VARCHAR(255),
    cookies_analyzed_json TEXT DEFAULT '[]',
    directory_listing_detected BOOLEAN DEFAULT FALSE,
    exposed_paths_found_json TEXT DEFAULT '[]',
    server_tokens_exposed BOOLEAN DEFAULT FALSE,
    headers_score INTEGER DEFAULT 0
);

CREATE INDEX idx_audit_scan ON configuration_audits(scan_id);

-- 6. Vulnerabilities Table (Module 3)
CREATE TABLE vulnerabilities (
    id SERIAL PRIMARY KEY,
    scan_id INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) DEFAULT 'Configuration',
    severity VARCHAR(20) NOT NULL, -- Critical, High, Medium, Low, Informational
    cvss_score DOUBLE PRECISION DEFAULT 0.0,
    cvss_vector VARCHAR(120),
    cwe_id VARCHAR(50),
    description TEXT NOT NULL,
    impact TEXT,
    remediation TEXT,
    evidence TEXT,
    reference_url VARCHAR(512)
);

CREATE INDEX idx_vulns_scan ON vulnerabilities(scan_id);
CREATE INDEX idx_vulns_severity ON vulnerabilities(severity);
CREATE INDEX idx_vulns_category ON vulnerabilities(category);

-- 7. Reports Table
CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    scan_id INTEGER NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    file_path VARCHAR(512) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size_kb DOUBLE PRECISION DEFAULT 0.0,
    report_type VARCHAR(20) DEFAULT 'PDF',
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reports_scan ON reports(scan_id);
CREATE INDEX idx_reports_user ON reports(user_id);

