import ssl
import socket
import datetime
from urllib.parse import urlparse, urljoin
import requests
import urllib3
import certifi

# Suppress insecure request warnings during security auditing
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

def check_ssl_certificate(hostname, port=443, timeout=5):
    """
    Connects to the server using Python SSL to validate certificate and cipher suite.
    """
    ssl_result = {
        'ssl_valid': False,
        'ssl_issuer': None,
        'ssl_subject': None,
        'ssl_version': None,
        'ssl_cipher': None,
        'ssl_expiry_date': None,
        'ssl_days_left': 0,
        'error': None
    }
    
    try:
        ctx = ssl.create_default_context(cafile=certifi.where())
    except Exception:
        ctx = ssl.create_default_context()
    try:
        with socket.create_connection((hostname, port), timeout=timeout) as sock:
            with ctx.wrap_socket(sock, server_hostname=hostname) as ssock:
                cert = ssock.getpeercert()
                ssl_result['ssl_valid'] = True
                ssl_result['ssl_version'] = ssock.version()
                cipher_info = ssock.cipher()
                ssl_result['ssl_cipher'] = f"{cipher_info[0]} ({cipher_info[1]})" if cipher_info else "Unknown"

                # Parse Subject
                subject_parts = []
                for sub in cert.get('subject', ()):
                    for key, val in sub:
                        if key == 'commonName':
                            subject_parts.append(val)
                ssl_result['ssl_subject'] = ", ".join(subject_parts) if subject_parts else hostname

                # Parse Issuer
                issuer_parts = []
                for iss in cert.get('issuer', ()):
                    for key, val in iss:
                        if key in ('commonName', 'organizationName'):
                            issuer_parts.append(val)
                ssl_result['ssl_issuer'] = ", ".join(issuer_parts) if issuer_parts else "Unknown CA"

                # Expiry check
                not_after_str = cert.get('notAfter')
                if not_after_str:
                    # Format: 'May  5 12:00:00 2026 GMT'
                    expiry = datetime.datetime.strptime(not_after_str, '%b %d %H:%M:%S %Y %Z')
                    ssl_result['ssl_expiry_date'] = expiry.strftime('%Y-%m-%d %H:%M:%S UTC')
                    days_left = (expiry - datetime.datetime.utcnow()).days
                    ssl_result['ssl_days_left'] = days_left
                    if days_left <= 0:
                        ssl_result['ssl_valid'] = False
                        ssl_result['error'] = "SSL Certificate has expired."

    except ssl.SSLCertVerificationError as e:
        ssl_result['ssl_valid'] = False
        ssl_result['error'] = f"Self-signed or invalid certificate: {str(e)}"
    except Exception as e:
        ssl_result['ssl_valid'] = False
        ssl_result['error'] = f"SSL Handshake failed: {str(e)}"

    return ssl_result

def check_http_to_https_redirect(domain, timeout=5):
    """Verify if HTTP (port 80) automatically redirects to HTTPS."""
    http_url = f"http://{domain}"
    try:
        resp = requests.get(
            http_url, 
            timeout=timeout, 
            allow_redirects=False,
            headers={'User-Agent': 'CyberRecon-Auditor/1.0'}
        )
        if resp.status_code in (301, 302, 307, 308):
            location = resp.headers.get('Location', '')
            if location.startswith('https://'):
                return True
        return False
    except Exception:
        return False

def audit_security_headers(headers):
    """
    Verify presence and robustness of HTTP security headers.
    Returns: (audit_dict, score_percentage)
    """
    headers_lower = {k.lower(): v for k, v in headers.items()}
    
    # Header definitions: (key, recommended_value_substring, weight)
    checks = {
        'hsts': {
            'header': 'strict-transport-security',
            'configured': 'strict-transport-security' in headers_lower,
            'value': headers_lower.get('strict-transport-security', None),
            'weight': 20
        },
        'csp': {
            'header': 'content-security-policy',
            'configured': 'content-security-policy' in headers_lower,
            'value': headers_lower.get('content-security-policy', None),
            'weight': 25
        },
        'x_frame_options': {
            'header': 'x-frame-options',
            'configured': 'x-frame-options' in headers_lower,
            'value': headers_lower.get('x-frame-options', None),
            'weight': 15
        },
        'x_content_type_options': {
            'header': 'x-content-type-options',
            'configured': 'x-content-type-options' in headers_lower,
            'value': headers_lower.get('x-content-type-options', None),
            'weight': 15
        },
        'referrer_policy': {
            'header': 'referrer-policy',
            'configured': 'referrer-policy' in headers_lower,
            'value': headers_lower.get('referrer-policy', None),
            'weight': 10
        },
        'permissions_policy': {
            'header': 'permissions-policy',
            'configured': 'permissions-policy' in headers_lower,
            'value': headers_lower.get('permissions-policy', None),
            'weight': 10
        },
        'cache_control': {
            'header': 'cache-control',
            'configured': 'cache-control' in headers_lower,
            'value': headers_lower.get('cache-control', None),
            'weight': 5
        }
    }

    # Calculate headers score
    earned = 0
    total = sum(c['weight'] for c in checks.values())
    for c in checks.values():
        if c['configured']:
            earned += c['weight']
    headers_score = int(round((earned / total) * 100))

    return checks, headers_score

def audit_cookies(response):
    """Analyze Set-Cookie headers for Secure, HttpOnly, and SameSite attributes."""
    cookies_list = []
    for cookie in response.cookies:
        name = cookie.name
        secure = bool(cookie.secure)
        httponly = bool(cookie.has_nonstandard_attr('HttpOnly') or cookie.has_nonstandard_attr('httponly'))
        samesite = cookie.get_nonstandard_attr('SameSite') or cookie.get_nonstandard_attr('samesite') or 'None'
        
        cookies_list.append({
            'name': name,
            'secure': secure,
            'httponly': httponly,
            'samesite': samesite,
            'domain': cookie.domain,
            'path': cookie.path
        })
    return cookies_list

def check_directory_listing_and_paths(target_url, timeout=4):
    """
    Check common sensitive paths safely (non-destructive passive HTTP GET).
    Checks if directory listing or sensitive exposed files are present.
    """
    paths_to_check = [
        ('/.git/HEAD', 'Git Repository Metadata', 200, 'ref: refs/'),
        ('/.env', 'Environment Secrets File', 200, 'DB_'),
        ('/robots.txt', 'Robots Exclusion Standard', 200, None),
        ('/server-status', 'Apache Server Status', 200, 'Apache Server Status'),
        ('/admin/', 'Administrative Portal', [200, 401, 403], None),
        ('/backup/', 'Backup Directory', 200, 'Index of /'),
        ('/uploads/', 'Uploads Directory', 200, 'Index of /')
    ]
    
    exposed = []
    dir_listing_found = False

    for path, desc, expected_status, indicator in paths_to_check:
        test_url = urljoin(target_url, path)
        try:
            r = requests.get(
                test_url, 
                timeout=timeout, 
                allow_redirects=False, 
                headers={'User-Agent': 'CyberRecon-Auditor/1.0'},
                verify=False
            )
            
            # Check directory index listing
            if 'index of /' in r.text.lower() or '<title>index of' in r.text.lower():
                dir_listing_found = True
                exposed.append({
                    'path': path,
                    'description': f"{desc} (Directory Listing Enabled)",
                    'status_code': r.status_code,
                    'severity': 'Medium'
                })
                continue

            # Check specific matches
            matched = False
            if isinstance(expected_status, list):
                if r.status_code in expected_status:
                    matched = True
            elif r.status_code == expected_status:
                matched = True

            if matched:
                if indicator:
                    if indicator.lower() in r.text.lower():
                        severity = 'High' if path in ('/.git/HEAD', '/.env') else 'Low'
                        exposed.append({
                            'path': path,
                            'description': desc,
                            'status_code': r.status_code,
                            'severity': severity
                        })
                elif path == '/robots.txt' and r.status_code == 200:
                    exposed.append({
                        'path': path,
                        'description': 'Robots.txt file found (Discloses disallowed site paths)',
                        'status_code': r.status_code,
                        'severity': 'Informational'
                    })
        except Exception:
            pass

    return dir_listing_found, exposed

def perform_configuration_audit(target_url, domain):
    """
    Executes full Configuration Auditing module on authorized target.
    Returns audit data dictionary.
    """
    audit_data = {
        'https_enabled': target_url.startswith('https://'),
        'https_redirect': False,
        'ssl_valid': False,
        'ssl_issuer': None,
        'ssl_subject': None,
        'ssl_version': None,
        'ssl_cipher': None,
        'ssl_expiry_date': None,
        'ssl_days_left': 0,
        'hsts_configured': False,
        'hsts_value': None,
        'csp_configured': False,
        'csp_value': None,
        'x_frame_options': None,
        'x_content_type_options': None,
        'referrer_policy': None,
        'permissions_policy': None,
        'cache_control': None,
        'cookies': [],
        'directory_listing_detected': False,
        'exposed_paths': [],
        'server_tokens_exposed': False,
        'headers_score': 0
    }

    # 1. SSL/TLS Certificate check
    ssl_info = check_ssl_certificate(domain)
    audit_data.update(ssl_info)

    # 2. HTTP to HTTPS redirect check
    audit_data['https_redirect'] = check_http_to_https_redirect(domain)

    # 3. HTTP headers & Cookies inspection
    try:
        resp = requests.get(
            target_url,
            timeout=8,
            allow_redirects=True,
            headers={'User-Agent': 'CyberRecon-Auditor/1.0'},
            verify=False
        )

        header_checks, headers_score = audit_security_headers(resp.headers)
        audit_data['headers_score'] = headers_score

        audit_data['hsts_configured'] = header_checks['hsts']['configured']
        audit_data['hsts_value'] = header_checks['hsts']['value']

        audit_data['csp_configured'] = header_checks['csp']['configured']
        audit_data['csp_value'] = header_checks['csp']['value']

        audit_data['x_frame_options'] = header_checks['x_frame_options']['value']
        audit_data['x_content_type_options'] = header_checks['x_content_type_options']['value']
        audit_data['referrer_policy'] = header_checks['referrer_policy']['value']
        audit_data['permissions_policy'] = header_checks['permissions_policy']['value']
        audit_data['cache_control'] = header_checks['cache_control']['value']

        # Server banner disclosure check (does it disclose detailed version?)
        server_header = resp.headers.get('Server', '')
        powered_by = resp.headers.get('X-Powered-By', '')
        if any(char.isdigit() for char in server_header) or powered_by:
            audit_data['server_tokens_exposed'] = True

        # Cookies check
        audit_data['cookies'] = audit_cookies(resp)

    except Exception as e:
        audit_data['headers_score'] = 0

    # 4. Directory Listing and Exposed Paths check
    dir_listing, exposed_paths = check_directory_listing_and_paths(target_url)
    audit_data['directory_listing_detected'] = dir_listing
    audit_data['exposed_paths'] = exposed_paths

    return audit_data
