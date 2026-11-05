import os
import json
import datetime
from .models import (
    db, User, AuthorizedTarget, Scan, ReconnaissanceResult, ConfigurationAudit, Vulnerability, Report
)
from .utils.pdf_generator import generate_pdf_report

def seed_sample_data(app):
    """Populates realistic demonstration scans, targets, and vulnerabilities."""
    with app.app_context():
        # Check if users already exist
        if User.query.first():
            return

        print("[*] Seeding demonstration cybersecurity data...")

        # 1. Create Default Admin / Auditor
        admin = User(
            username='cyber_admin',
            email='admin@cyberrecon.local',
            organization='Global Cyber Defense Lab',
            role='admin'
        )
        admin.set_password('Admin@12345')
        db.session.add(admin)
        db.session.commit()

        # 2. Create Authorized Targets
        target1 = AuthorizedTarget(
            user_id=admin.id,
            domain='demo-shop.securelab.internal',
            ip_address='198.51.100.42',
            description='E-Commerce Storefront Production Server',
            authorization_status='authorized',
            authorized_by='Chief Information Security Officer (CISO)'
        )
        target2 = AuthorizedTarget(
            user_id=admin.id,
            domain='api.cloudgateway.internal',
            ip_address='203.0.113.19',
            description='Customer Portal & Auth Gateway API',
            authorization_status='authorized',
            authorized_by='DevSecOps Director'
        )
        db.session.add_all([target1, target2])
        db.session.commit()

        # 3. Create Sample Scan 1 (Score: 68%, Grade: C - Moderate vulnerabilities)
        scan1 = Scan(
            user_id=admin.id,
            target_id=target1.id,
            target_url='https://demo-shop.securelab.internal',
            scan_type='full',
            status='completed',
            security_score=68,
            security_grade='C',
            total_findings=6,
            critical_count=0,
            high_count=1,
            medium_count=3,
            low_count=2,
            info_count=0,
            started_at=datetime.datetime.utcnow() - datetime.timedelta(hours=4),
            completed_at=datetime.datetime.utcnow() - datetime.timedelta(hours=3, minutes=58)
        )
        db.session.add(scan1)
        db.session.commit()

        # Reconnaissance 1
        recon1 = ReconnaissanceResult(
            scan_id=scan1.id,
            domain='demo-shop.securelab.internal',
            ip_addresses_json=json.dumps(['198.51.100.42', '198.51.100.43']),
            dns_records_json=json.dumps({
                'A': ['198.51.100.42'],
                'MX': ['10 mail.demo-shop.securelab.internal.'],
                'NS': ['ns1.securelab.internal.', 'ns2.securelab.internal.'],
                'TXT': ['v=spf1 include:_spf.google.com ~all']
            }),
            reverse_dns='web01.iad.securelab.internal',
            server_banner='nginx/1.18.0 (Ubuntu)',
            powered_by='PHP/7.4.3',
            tech_stack_json=json.dumps([
                {'name': 'Nginx', 'category': 'Web Server', 'version': 'nginx/1.18.0'},
                {'name': 'PHP', 'category': 'Programming Language', 'version': 'PHP/7.4.3'},
                {'name': 'React', 'category': 'Frontend Library', 'version': '18.x'},
                {'name': 'Bootstrap', 'category': 'CSS Framework', 'version': '5.2'}
            ]),
            open_ports_json=json.dumps([
                {'port': 80, 'service': 'HTTP', 'state': 'open', 'banner': None, 'latency_ms': 18.4},
                {'port': 443, 'service': 'HTTPS', 'state': 'open', 'banner': None, 'latency_ms': 19.1},
                {'port': 22, 'service': 'SSH', 'state': 'open', 'banner': 'SSH-2.0-OpenSSH_8.2p1 Ubuntu', 'latency_ms': 22.0},
                {'port': 3306, 'service': 'MySQL', 'state': 'open', 'banner': '5.7.33-0ubuntu0.18.04.1', 'latency_ms': 24.5}
            ]),
            latency_ms=21.6,
            status_code=200,
            http_version='HTTP/1.1',
            response_headers_json=json.dumps({
                'Server': 'nginx/1.18.0 (Ubuntu)',
                'Content-Type': 'text/html; charset=UTF-8',
                'X-Powered-By': 'PHP/7.4.3',
                'Connection': 'keep-alive'
            })
        )
        db.session.add(recon1)

        # Audit 1
        audit1 = ConfigurationAudit(
            scan_id=scan1.id,
            https_enabled=True,
            https_redirect=True,
            ssl_valid=True,
            ssl_issuer='Let\'s Encrypt Authority X3',
            ssl_subject='demo-shop.securelab.internal',
            ssl_version='TLSv1.2',
            ssl_cipher='ECDHE-RSA-AES256-GCM-SHA384 (TLSv1.2)',
            ssl_expiry_date=(datetime.datetime.utcnow() + datetime.timedelta(days=45)).strftime('%Y-%m-%d %H:%M:%S UTC'),
            ssl_days_left=45,
            hsts_configured=False,
            hsts_value=None,
            csp_configured=False,
            csp_value=None,
            x_frame_options=None,
            x_content_type_options='nosniff',
            referrer_policy=None,
            permissions_policy=None,
            cache_control='no-cache',
            cookies_analyzed_json=json.dumps([
                {'name': 'PHPSESSID', 'secure': False, 'httponly': True, 'samesite': 'Lax', 'path': '/'},
                {'name': 'cart_token', 'secure': True, 'httponly': False, 'samesite': 'None', 'path': '/'}
            ]),
            directory_listing_detected=False,
            exposed_paths_found_json=json.dumps([
                {'path': '/robots.txt', 'description': 'Robots Exclusion File', 'status_code': 200, 'severity': 'Informational'}
            ]),
            server_tokens_exposed=True,
            headers_score=35
        )
        db.session.add(audit1)

        # Vulnerabilities for Scan 1
        v1 = Vulnerability(
            scan_id=scan1.id,
            title='MySQL Database Port Open to WAN',
            category='Network Configuration',
            severity='High',
            cvss_score=8.5,
            cvss_vector='CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
            cwe_id='CWE-284',
            description='Port 3306 (MySQL Database) is publicly exposed and accepting incoming connections from external networks.',
            impact='Exposes the primary database to online brute-force attacks, denial of service, and direct exploitation of unpatched database flaws.',
            remediation='Bind MySQL strictly to 127.0.0.1 (bind-address = 127.0.0.1 in my.cnf) or restrict access through firewall/security group rules.',
            evidence='Port 3306/tcp is OPEN. Banner: 5.7.33-0ubuntu0.18.04.1',
            reference_url='https://cwe.mitre.org/data/definitions/284.html'
        )
        v2 = Vulnerability(
            scan_id=scan1.id,
            title='Missing Content Security Policy (CSP) Header',
            category='Headers',
            severity='Medium',
            cvss_score=6.5,
            cvss_vector='CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N',
            cwe_id='CWE-693',
            description='The application does not enforce a Content Security Policy (CSP). Browsers are permitted to execute scripts and styles from arbitrary sources.',
            impact='Enables Cross-Site Scripting (XSS) attacks, unauthorized script injection, and clickjacking exploitation.',
            remediation='Deploy Content-Security-Policy: default-src \'self\'; script-src \'self\' https://cdn.jsdelivr.net; object-src \'none\';',
            evidence='Header "Content-Security-Policy" is missing in response.',
            reference_url='https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP'
        )
        v3 = Vulnerability(
            scan_id=scan1.id,
            title='Missing HTTP Strict Transport Security (HSTS) Header',
            category='Headers',
            severity='Medium',
            cvss_score=5.9,
            cvss_vector='CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N',
            cwe_id='CWE-319',
            description='The web server does not send the Strict-Transport-Security header to ensure that all user interactions remain encrypted via HTTPS.',
            impact='Clients may be downgraded to cleartext HTTP during their initial contact via SSL-stripping attacks.',
            remediation='Configure header: Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
            evidence='Header "Strict-Transport-Security" not returned.',
            reference_url='https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security'
        )
        v4 = Vulnerability(
            scan_id=scan1.id,
            title='Missing X-Frame-Options Clickjacking Defense',
            category='Headers',
            severity='Medium',
            cvss_score=5.4,
            cvss_vector='CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N',
            cwe_id='CWE-1021',
            description='Absence of X-Frame-Options allows this application to be embedded inside an external iframe.',
            impact='Malicious websites can trick logged-in users into executing unwanted transactions or clicks.',
            remediation='Add header: X-Frame-Options: SAMEORIGIN',
            evidence='Header "X-Frame-Options" missing.',
            reference_url='https://owasp.org/www-community/attacks/Clickjacking'
        )
        v5 = Vulnerability(
            scan_id=scan1.id,
            title='Web Server Information and Version Disclosure',
            category='Information Disclosure',
            severity='Low',
            cvss_score=5.3,
            cvss_vector='CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N',
            cwe_id='CWE-200',
            description='The web server explicitly discloses version information in HTTP headers.',
            impact='Simplifies reconnaissance for attackers seeking known CVE exploits against nginx 1.18.0 and PHP 7.4.3.',
            remediation='In nginx.conf, add "server_tokens off;". In php.ini, set "expose_php = Off".',
            evidence='Server: nginx/1.18.0 (Ubuntu), X-Powered-By: PHP/7.4.3',
            reference_url='https://cwe.mitre.org/data/definitions/200.html'
        )
        v6 = Vulnerability(
            scan_id=scan1.id,
            title='Cookie "PHPSESSID" Missing Secure Flag',
            category='Cookie Security',
            severity='Low',
            cvss_score=4.3,
            cvss_vector='CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N',
            cwe_id='CWE-614',
            description='The primary session cookie PHPSESSID was delivered without the Secure flag.',
            impact='The session identifier can leak over plain HTTP connections if a mixed-content link is triggered.',
            remediation='Configure session.cookie_secure = 1 in php.ini.',
            evidence='Set-Cookie: PHPSESSID=3891af02; path=/;',
            reference_url='https://owasp.org/www-community/controls/SecureCookieAttribute'
        )
        db.session.add_all([v1, v2, v3, v4, v5, v6])
        db.session.commit()

        # Generate sample PDF report file for Scan 1
        reports_dir = app.config['REPORTS_DIR']
        os.makedirs(reports_dir, exist_ok=True)
        pdf_name = f"Security_Report_Scan_{scan1.id}_demo_shop.pdf"
        pdf_path = os.path.join(reports_dir, pdf_name)
        try:
            generate_pdf_report(scan1, recon1, audit1, [v1, v2, v3, v4, v5, v6], pdf_path)
            size_kb = round(os.path.getsize(pdf_path) / 1024, 2)
            rep1 = Report(
                scan_id=scan1.id,
                user_id=admin.id,
                title='Security Assessment Report - demo-shop.securelab.internal',
                file_path=pdf_path,
                file_name=pdf_name,
                file_size_kb=size_kb,
                report_type='PDF'
            )
            db.session.add(rep1)
            db.session.commit()
        except Exception as e:
            print("Sample PDF generation warning:", e)

        print("[+] Demonstration cybersecurity data seeded successfully.")
