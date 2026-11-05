def evaluate_vulnerabilities(recon_data, audit_data, target_url):
    """
    Analyzes reconnaissance and configuration auditing results to identify vulnerabilities,
    assign CVSS scores, assess risk, calculate security score, and provide remediation recommendations.
    """
    findings = []

    # 1. SSL/TLS Checks
    if not audit_data.get('https_enabled'):
        findings.append({
            'title': 'Unencrypted HTTP Transport in Use',
            'category': 'SSL/TLS',
            'severity': 'High',
            'cvss_score': 7.5,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N',
            'cwe_id': 'CWE-319',
            'description': 'The target web server accepts unencrypted HTTP traffic. All communication (including credentials, cookies, and sensitive data) travels in clear text across the network.',
            'impact': 'Man-in-the-Middle (MitM) attackers can intercept, eavesdrop on, or tamper with user traffic and sensitive sessions.',
            'remediation': 'Enforce HTTPS across the entire domain using a valid TLS certificate (e.g. from Let\'s Encrypt). Configure 301 redirects from HTTP port 80 to HTTPS port 443.',
            'evidence': f'Accessed target via plain HTTP: {target_url}',
            'reference_url': 'https://owasp.org/www-project-top-ten/2017/A3_2017-Sensitive_Data_Exposure'
        })
    elif not audit_data.get('ssl_valid'):
        findings.append({
            'title': 'Invalid or Expired SSL/TLS Certificate',
            'category': 'SSL/TLS',
            'severity': 'High',
            'cvss_score': 7.5,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:N',
            'cwe_id': 'CWE-295',
            'description': f'The SSL/TLS certificate presented by the server failed validation. Error: {audit_data.get("error", "Invalid or self-signed certificate")}.',
            'impact': 'Browsers display security warnings, and attackers can intercept encrypted traffic via fake certificates without warning verification.',
            'remediation': 'Replace the expired or invalid certificate with a valid certificate signed by a publicly trusted Certificate Authority (CA).',
            'evidence': f'Issuer: {audit_data.get("ssl_issuer")}, Expiry: {audit_data.get("ssl_expiry_date")}',
            'reference_url': 'https://cwe.mitre.org/data/definitions/295.html'
        })
    else:
        # Check if cert is expiring within 14 days
        days_left = audit_data.get('ssl_days_left', 999)
        if days_left is not None and 0 < days_left <= 14:
            findings.append({
                'title': 'SSL/TLS Certificate Expiring Soon',
                'category': 'SSL/TLS',
                'severity': 'Low',
                'cvss_score': 3.1,
                'cvss_vector': 'CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:N/I:N/A:L',
                'cwe_id': 'CWE-295',
                'description': f'The SSL certificate will expire in {days_left} days ({audit_data.get("ssl_expiry_date")}).',
                'impact': 'Service disruption and browser security warnings if the certificate expires before renewal.',
                'remediation': 'Renew the TLS certificate immediately or ensure automated renewal (certbot/ACME) is functioning.',
                'evidence': f'Days remaining: {days_left}',
                'reference_url': 'https://letsencrypt.org/docs/'
            })

    # 2. HTTP to HTTPS Redirection Check
    if audit_data.get('https_enabled') and not audit_data.get('https_redirect'):
        findings.append({
            'title': 'Missing Automatic HTTP-to-HTTPS Redirection',
            'category': 'SSL/TLS',
            'severity': 'Medium',
            'cvss_score': 5.9,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N',
            'cwe_id': 'CWE-319',
            'description': 'The server allows access via unencrypted HTTP without redirecting clients to HTTPS.',
            'impact': 'Clients requesting the site via plain HTTP will transmit cookies and credentials unencrypted over the network.',
            'remediation': 'Configure web server (Nginx/Apache) to redirect all port 80 traffic to port 443 with a 301 Moved Permanently response.',
            'evidence': f'Plain HTTP URL did not redirect to HTTPS: http://{recon_data.get("domain")}',
            'reference_url': 'https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/09-Testing_for_Weak_Cryptography/03-Testing_for_Weak_SSL_TLS_Ciphers_Insufficiencies'
        })

    # 3. HTTP Strict Transport Security (HSTS)
    if not audit_data.get('hsts_configured'):
        findings.append({
            'title': 'Missing HTTP Strict Transport Security (HSTS) Header',
            'category': 'Headers',
            'severity': 'Medium',
            'cvss_score': 5.9,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N',
            'cwe_id': 'CWE-319',
            'description': 'The HTTP Strict-Transport-Security (HSTS) response header is missing. HSTS instructs browsers to only connect via HTTPS.',
            'impact': 'Users are susceptible to SSL stripping attacks during the initial connection.',
            'remediation': 'Add the HSTS header to web server configurations:\nStrict-Transport-Security: max-age=31536000; includeSubDomains; preload',
            'evidence': 'Header "Strict-Transport-Security" not found in server response.',
            'reference_url': 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security'
        })

    # 4. Content Security Policy (CSP)
    if not audit_data.get('csp_configured'):
        findings.append({
            'title': 'Missing Content Security Policy (CSP) Header',
            'category': 'Headers',
            'severity': 'Medium',
            'cvss_score': 6.5,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N',
            'cwe_id': 'CWE-693',
            'description': 'Content-Security-Policy (CSP) is not implemented. CSP restricts the sources from which scripts, styles, images, and other resources can be loaded.',
            'impact': 'Significantly increases vulnerability to Cross-Site Scripting (XSS), data injection, and clickjacking attacks.',
            'remediation': 'Implement a robust CSP header:\nContent-Security-Policy: default-src \'self\'; script-src \'self\'; object-src \'none\'; style-src \'self\' \'unsafe-inline\';',
            'evidence': 'Header "Content-Security-Policy" not present in response.',
            'reference_url': 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP'
        })

    # 5. X-Frame-Options (Clickjacking Protection)
    if not audit_data.get('x_frame_options'):
        findings.append({
            'title': 'Missing X-Frame-Options Clickjacking Defense',
            'category': 'Headers',
            'severity': 'Medium',
            'cvss_score': 5.4,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N',
            'cwe_id': 'CWE-1021',
            'description': 'The X-Frame-Options header is absent. This header specifies whether a browser should be allowed to render a page in a <frame>, <iframe>, or <object>.',
            'impact': 'Attackers can embed the website into a transparent iframe on a malicious site to perform Clickjacking (UI Redressing).',
            'remediation': 'Configure server to return:\nX-Frame-Options: SAMEORIGIN\nor\nX-Frame-Options: DENY',
            'evidence': 'Header "X-Frame-Options" was not found in response headers.',
            'reference_url': 'https://owasp.org/www-community/attacks/Clickjacking'
        })

    # 6. X-Content-Type-Options (MIME Sniffing)
    if not audit_data.get('x_content_type_options'):
        findings.append({
            'title': 'Missing X-Content-Type-Options Header',
            'category': 'Headers',
            'severity': 'Low',
            'cvss_score': 3.7,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N',
            'cwe_id': 'CWE-79',
            'description': 'The X-Content-Type-Options header is missing. Browsers may attempt to detect (sniff) MIME types instead of respecting the Content-Type header.',
            'impact': 'MIME-confusion attacks could allow malicious user uploads (e.g. image files containing script payloads) to execute as code.',
            'remediation': 'Set the following header:\nX-Content-Type-Options: nosniff',
            'evidence': 'Header "X-Content-Type-Options: nosniff" not detected.',
            'reference_url': 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options'
        })

    # 7. Referrer-Policy
    if not audit_data.get('referrer_policy'):
        findings.append({
            'title': 'Missing Referrer-Policy Header',
            'category': 'Headers',
            'severity': 'Low',
            'cvss_score': 3.1,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:L/I:N/A:N',
            'cwe_id': 'CWE-200',
            'description': 'The Referrer-Policy header is omitted. Browsers may transmit complete URL query parameters (which might contain tokens or IDs) in Referer headers to external links.',
            'impact': 'Potential sensitive data exposure via outbound referrer leakage.',
            'remediation': 'Configure header:\nReferrer-Policy: strict-origin-when-cross-origin',
            'evidence': 'Header "Referrer-Policy" missing.',
            'reference_url': 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy'
        })

    # 8. Permissions-Policy
    if not audit_data.get('permissions_policy'):
        findings.append({
            'title': 'Missing Permissions-Policy Header',
            'category': 'Headers',
            'severity': 'Informational',
            'cvss_score': 2.0,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:N/I:N/A:N',
            'cwe_id': 'CWE-693',
            'description': 'The Permissions-Policy header allows web developers to selectively enable, disable, and modify the behavior of certain browser features and APIs (geolocation, camera, microphone).',
            'impact': 'Unrestricted browser API capability for third-party scripts embedded in the site.',
            'remediation': 'Add header:\nPermissions-Policy: camera=(), microphone=(), geolocation=()',
            'evidence': 'Header "Permissions-Policy" not present.',
            'reference_url': 'https://w3c.github.io/webappsec-permissions-policy/'
        })

    # 9. Server Banner and Tech Stack Information Disclosure
    if audit_data.get('server_tokens_exposed') or recon_data.get('powered_by'):
        banner = recon_data.get('server_banner', '')
        powered = recon_data.get('powered_by', '')
        findings.append({
            'title': 'Web Server Information and Version Disclosure',
            'category': 'Information Disclosure',
            'severity': 'Low',
            'cvss_score': 5.3,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N',
            'cwe_id': 'CWE-200',
            'description': 'The server reveals exact software names and version numbers in HTTP response headers (Server or X-Powered-By).',
            'impact': 'Attackers use explicit version numbers to lookup known CVEs, unpatched exploits, and target specific vulnerabilities.',
            'remediation': 'Disable detailed version tokens in web server configurations:\n- Nginx: server_tokens off;\n- Apache: ServerTokens Prod; ServerSignature Off\n- PHP: expose_php = Off in php.ini',
            'evidence': f'Server: "{banner}", X-Powered-By: "{powered}"',
            'reference_url': 'https://cwe.mitre.org/data/definitions/200.html'
        })

    # 10. Cookie Security Checks
    cookies = audit_data.get('cookies', [])
    for c in cookies:
        c_name = c.get('name', 'cookie')
        if not c.get('secure') and audit_data.get('https_enabled'):
            findings.append({
                'title': f'Cookie "{c_name}" Missing Secure Flag',
                'category': 'Cookie Security',
                'severity': 'Medium',
                'cvss_score': 5.3,
                'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N',
                'cwe_id': 'CWE-614',
                'description': f'Cookie "{c_name}" is issued without the "Secure" flag, allowing it to be transmitted across unencrypted HTTP connections.',
                'impact': 'Cookie can be intercepted by network eavesdroppers if the user visits an unencrypted URL.',
                'remediation': 'Append the "Secure" attribute to all cookies issued over HTTPS: Set-Cookie: id=xyz; Secure;',
                'evidence': f'Cookie name: {c_name}, Secure: False',
                'reference_url': 'https://owasp.org/www-community/controls/SecureCookieAttribute'
            })
        if not c.get('httponly'):
            findings.append({
                'title': f'Cookie "{c_name}" Missing HttpOnly Flag',
                'category': 'Cookie Security',
                'severity': 'Medium',
                'cvss_score': 5.3,
                'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:L/I:N/A:N',
                'cwe_id': 'CWE-1004',
                'description': f'Cookie "{c_name}" is not protected with the "HttpOnly" attribute, making it accessible via JavaScript document.cookie.',
                'impact': 'If an XSS vulnerability exists, attackers can steal session tokens and hijack user sessions.',
                'remediation': 'Set the HttpOnly flag on all session/authentication cookies: Set-Cookie: session=xyz; HttpOnly;',
                'evidence': f'Cookie name: {c_name}, HttpOnly: False',
                'reference_url': 'https://owasp.org/www-community/HttpOnly'
            })
        if c.get('samesite') in ('None', None, ''):
            findings.append({
                'title': f'Cookie "{c_name}" Missing SameSite Attribute',
                'category': 'Cookie Security',
                'severity': 'Low',
                'cvss_score': 4.3,
                'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N',
                'cwe_id': 'CWE-352',
                'description': f'Cookie "{c_name}" has no explicit SameSite setting or is set to None without proper restriction.',
                'impact': 'Vulnerable to Cross-Site Request Forgery (CSRF) attacks in cross-site contexts.',
                'remediation': 'Set SameSite=Lax or SameSite=Strict on cookies: Set-Cookie: session=xyz; SameSite=Lax;',
                'evidence': f'Cookie name: {c_name}, SameSite: {c.get("samesite")}',
                'reference_url': 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie/SameSite'
            })

    # 11. Directory Listing & Exposed Paths
    if audit_data.get('directory_listing_detected'):
        findings.append({
            'title': 'Web Server Directory Listing Enabled',
            'category': 'Access Control',
            'severity': 'Medium',
            'cvss_score': 5.3,
            'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N',
            'cwe_id': 'CWE-548',
            'description': 'Directory indexing is enabled on the server. When index files are absent, the server displays an automatic listing of directory contents.',
            'impact': 'Attackers can browse directories, discover sensitive files, source backups, and internal documentation.',
            'remediation': 'Disable directory browsing:\n- Apache: Options -Indexes in httpd.conf\n- Nginx: autoindex off; in nginx.conf',
            'evidence': 'Received HTTP 200 containing "Index of /" listing format.',
            'reference_url': 'https://cwe.mitre.org/data/definitions/548.html'
        })

    for path_item in audit_data.get('exposed_paths', []):
        if path_item['path'] in ('/.git/HEAD', '/.env'):
            findings.append({
                'title': f'Critical Sensitive File Exposed: {path_item["path"]}',
                'category': 'Information Disclosure',
                'severity': 'Critical',
                'cvss_score': 9.1,
                'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N',
                'cwe_id': 'CWE-552',
                'description': f'Publicly accessible sensitive system file found at {path_item["path"]} ({path_item["description"]}).',
                'impact': 'Full compromise of source code repository, API keys, database credentials, or environment secrets.',
                'remediation': f'Block web access to dotfiles and sensitive directories in web server configuration. Move secrets out of web root.',
                'evidence': f'URL returned HTTP {path_item["status_code"]} for {path_item["path"]}',
                'reference_url': 'https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/05-Review_Old_Backup_and_Unreferenced_Files_for_Sensitive_Information'
            })

    # 12. Risky Port Exposures
    open_ports = recon_data.get('open_ports', [])
    risky_ports = {
        21: ('FTP Service Exposed', 'Critical', 7.5, 'FTP transmits credentials unencrypted. Disable FTP or replace with SFTP.'),
        25: ('SMTP Service Exposed on Web Host', 'Low', 3.5, 'Ensure open relay is disabled to prevent spam abuse.'),
        3306: ('MySQL Database Port Open to WAN', 'High', 8.5, 'Database service should never be directly accessible from the public internet.'),
        5432: ('PostgreSQL Database Port Open to WAN', 'High', 8.5, 'Restrict PostgreSQL access to local loopback or private VPC.'),
        6379: ('Redis Cache Open to Public Internet', 'Critical', 9.8, 'Unauthenticated Redis exposure allows arbitrary remote code execution.'),
        27017: ('MongoDB Open to Public Internet', 'Critical', 9.8, 'Directly exposed NoSQL database susceptible to unauthorized exfiltration.')
    }

    for p in open_ports:
        port_num = p.get('port')
        if port_num in risky_ports:
            title, sev, cvss, rem = risky_ports[port_num]
            findings.append({
                'title': title,
                'category': 'Network Configuration',
                'severity': sev,
                'cvss_score': cvss,
                'cvss_vector': 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
                'cwe_id': 'CWE-284',
                'description': f'Port {port_num} ({p.get("service")}) is open and listening to connections from external networks.',
                'impact': 'Direct exposure of backend infrastructure to brute force, unauthorized access, and credential compromise.',
                'remediation': rem,
                'evidence': f'Port {port_num}/tcp is OPEN (Service: {p.get("service")})',
                'reference_url': 'https://cwe.mitre.org/data/definitions/284.html'
            })

    # 13. Security Score & Severity Distribution Calculation
    counts = {
        'Critical': 0,
        'High': 0,
        'Medium': 0,
        'Low': 0,
        'Informational': 0
    }

    for f in findings:
        sev = f['severity']
        if sev in counts:
            counts[sev] += 1

    # Security score starts at 100, penalties applied:
    penalty = (
        counts['Critical'] * 25 +
        counts['High'] * 15 +
        counts['Medium'] * 7 +
        counts['Low'] * 3 +
        counts['Informational'] * 1
    )
    score = max(0, 100 - penalty)

    # Grade determination
    if score >= 90:
        grade = 'A+'
    elif score >= 80:
        grade = 'A'
    elif score >= 70:
        grade = 'B'
    elif score >= 60:
        grade = 'C'
    elif score >= 50:
        grade = 'D'
    else:
        grade = 'F'

    return {
        'findings': findings,
        'counts': counts,
        'total_findings': len(findings),
        'security_score': score,
        'security_grade': grade
    }

