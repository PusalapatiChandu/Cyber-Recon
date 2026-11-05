import time
import socket
import concurrent.futures
from urllib.parse import urlparse
import requests
import dns.resolver

# Common web/infrastructure ports to check during authorized reconnaissance
STANDARD_PORTS = [
    (80, 'HTTP'),
    (443, 'HTTPS'),
    (8080, 'HTTP-Proxy / Alt-HTTP'),
    (8443, 'HTTPS-Alt'),
    (8000, 'HTTP-Dev'),
    (8888, 'HTTP-Alt / Admin'),
    (21, 'FTP'),
    (22, 'SSH'),
    (25, 'SMTP'),
    (53, 'DNS'),
    (110, 'POP3'),
    (143, 'IMAP'),
    (3306, 'MySQL'),
    (5432, 'PostgreSQL'),
    (6379, 'Redis'),
    (27017, 'MongoDB')
]

def resolve_dns_records(domain):
    """Perform DNS lookup for A, AAAA, MX, NS, TXT, CNAME."""
    records = {
        'A': [],
        'AAAA': [],
        'MX': [],
        'NS': [],
        'TXT': [],
        'CNAME': []
    }
    
    resolver = None
    try:
        # Use configure=False to avoid Windows hostname unicode/emoji issues
        resolver = dns.resolver.Resolver(configure=False)
        resolver.nameservers = ['8.8.8.8', '1.1.1.1', '8.8.4.4']
        resolver.timeout = 2.5
        resolver.lifetime = 2.5
    except Exception:
        resolver = None

    if resolver:
        for rtype in records.keys():
            try:
                answers = resolver.resolve(domain, rtype)
                for rdata in answers:
                    records[rtype].append(str(rdata))
            except Exception:
                pass

    # If A record is empty, fallback to socket.gethostbyname
    if not records['A']:
        try:
            ip = socket.gethostbyname(domain)
            records['A'].append(ip)
        except Exception:
            pass

    return records

def check_single_port(ip, port, service_name, timeout=1.2):
    """Check a single TCP port with quick socket connect and optional banner grab."""
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(timeout)
    banner = None
    state = 'closed'
    start_t = time.time()
    try:
        res = s.connect_ex((ip, port))
        if res == 0:
            state = 'open'
            # Try passive banner grab
            s.settimeout(0.6)
            try:
                # Send generic probe or just read
                if port in (21, 22, 25, 110, 143):
                    data = s.recv(256)
                    if data:
                        banner = data.decode('utf-8', errors='ignore').strip()
            except Exception:
                pass
    except Exception:
        pass
    finally:
        s.close()

    rtt = round((time.time() - start_t) * 1000, 2)
    return {
        'port': port,
        'service': service_name,
        'state': state,
        'banner': banner,
        'latency_ms': rtt
    }

def scan_ports(ip, ports_list=None, max_workers=15):
    """Fast concurrent port scanner for authorized targets."""
    if ports_list is None:
        ports_list = STANDARD_PORTS

    open_ports = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {
            executor.submit(check_single_port, ip, port, service): port
            for port, service in ports_list
        }
        for future in concurrent.futures.as_completed(futures):
            res = future.result()
            if res['state'] == 'open':
                open_ports.append(res)

    open_ports.sort(key=lambda x: x['port'])
    return open_ports

def detect_technologies(headers, body_text):
    """Detect technologies, frameworks, web servers, and CDNs from headers and HTML."""
    tech_stack = []
    headers_lower = {k.lower(): v for k, v in headers.items()}
    body_lower = body_text.lower() if body_text else ""

    # Web Servers
    server = headers_lower.get('server', '')
    if 'nginx' in server.lower():
        tech_stack.append({'name': 'Nginx', 'category': 'Web Server', 'version': server})
    elif 'apache' in server.lower():
        tech_stack.append({'name': 'Apache HTTP Server', 'category': 'Web Server', 'version': server})
    elif 'microsoft-iis' in server.lower():
        tech_stack.append({'name': 'Microsoft IIS', 'category': 'Web Server', 'version': server})
    elif 'cloudflare' in server.lower():
        tech_stack.append({'name': 'Cloudflare Server', 'category': 'CDN / Reverse Proxy', 'version': server})
    elif 'caddy' in server.lower():
        tech_stack.append({'name': 'Caddy Web Server', 'category': 'Web Server', 'version': server})
    elif 'litespeed' in server.lower():
        tech_stack.append({'name': 'LiteSpeed', 'category': 'Web Server', 'version': server})
    elif server:
        tech_stack.append({'name': server, 'category': 'Web Server', 'version': server})

    # CDN / Proxy
    if 'cf-ray' in headers_lower or 'cf-cache-status' in headers_lower:
        tech_stack.append({'name': 'Cloudflare CDN', 'category': 'CDN', 'version': 'Cloudflare'})
    if 'x-amz-cf-id' in headers_lower or 'via' in headers_lower and 'cloudfront' in headers_lower.get('via', '').lower():
        tech_stack.append({'name': 'Amazon CloudFront', 'category': 'CDN', 'version': 'AWS'})
    if 'x-akamai-transformed' in headers_lower:
        tech_stack.append({'name': 'Akamai CDN', 'category': 'CDN', 'version': 'Akamai'})
    if 'x-fastly-request-id' in headers_lower:
        tech_stack.append({'name': 'Fastly CDN', 'category': 'CDN', 'version': 'Fastly'})

    # Backend Languages & Frameworks
    powered_by = headers_lower.get('x-powered-by', '')
    if 'php' in powered_by.lower() or '.php' in body_lower:
        tech_stack.append({'name': 'PHP', 'category': 'Programming Language', 'version': powered_by})
    if 'asp.net' in powered_by.lower() or 'x-aspnet-version' in headers_lower:
        tech_stack.append({'name': 'ASP.NET', 'category': 'Web Framework', 'version': powered_by})
    if 'express' in powered_by.lower():
        tech_stack.append({'name': 'Express.js', 'category': 'Web Framework', 'version': 'Node.js'})
    if 'next.js' in powered_by.lower() or 'x-nextjs-cache' in headers_lower or '__next' in body_lower:
        tech_stack.append({'name': 'Next.js', 'category': 'JavaScript Framework', 'version': 'React / Node.js'})
    if 'django' in body_lower or 'csrfmiddlewaretoken' in body_lower:
        tech_stack.append({'name': 'Django', 'category': 'Web Framework', 'version': 'Python'})
    if 'wp-content' in body_lower or 'wp-includes' in body_lower:
        tech_stack.append({'name': 'WordPress', 'category': 'Content Management System', 'version': 'CMS'})

    # Frontend Libraries
    if 'react' in body_lower or 'data-reactroot' in body_lower or '_reactListening' in body_lower:
        tech_stack.append({'name': 'React', 'category': 'Frontend Library', 'version': 'JavaScript'})
    if 'vue' in body_lower or 'data-v-' in body_lower:
        tech_stack.append({'name': 'Vue.js', 'category': 'Frontend Framework', 'version': 'JavaScript'})
    if 'bootstrap' in body_lower:
        tech_stack.append({'name': 'Bootstrap', 'category': 'CSS Framework', 'version': 'CSS'})
    if 'tailwind' in body_lower:
        tech_stack.append({'name': 'Tailwind CSS', 'category': 'CSS Framework', 'version': 'CSS'})

    # Deduplicate by name
    seen = set()
    unique_tech = []
    for item in tech_stack:
        if item['name'] not in seen:
            seen.add(item['name'])
            unique_tech.append(item)

    return unique_tech

def perform_reconnaissance(target_url, domain):
    """
    Executes full reconnaissance module on authorized target.
    Returns structured reconnaissance dictionary.
    """
    recon_data = {
        'domain': domain,
        'ip_addresses': [],
        'dns_records': {},
        'reverse_dns': None,
        'server_banner': 'Unknown',
        'powered_by': None,
        'tech_stack': [],
        'open_ports': [],
        'latency_ms': 0.0,
        'status_code': 0,
        'http_version': 'HTTP/1.1',
        'response_headers': {}
    }

    # 1. DNS Resolution
    dns_data = resolve_dns_records(domain)
    recon_data['dns_records'] = dns_data
    recon_data['ip_addresses'] = dns_data.get('A', [])

    primary_ip = recon_data['ip_addresses'][0] if recon_data['ip_addresses'] else None

    # 2. Reverse DNS lookup
    if primary_ip:
        try:
            rev_host, _, _ = socket.gethostbyaddr(primary_ip)
            recon_data['reverse_dns'] = rev_host
        except Exception:
            recon_data['reverse_dns'] = primary_ip

    # 3. HTTP Request & Latency Analysis
    try:
        t0 = time.time()
        resp = requests.get(
            target_url, 
            timeout=10, 
            allow_redirects=True, 
            headers={'User-Agent': 'CyberRecon-Auditor/1.0 (+https://cyberrecon.local)'},
            verify=False # We audit certificates separately in Module 2
        )
        latency = round((time.time() - t0) * 1000, 2)
        
        recon_data['latency_ms'] = latency
        recon_data['status_code'] = resp.status_code
        recon_data['http_version'] = f"HTTP/{resp.raw.version / 10:.1f}" if hasattr(resp.raw, 'version') else "HTTP/1.1"
        recon_data['response_headers'] = dict(resp.headers)
        recon_data['server_banner'] = resp.headers.get('Server', 'Not Disclosed')
        recon_data['powered_by'] = resp.headers.get('X-Powered-By', None)

        # 4. Tech stack detection
        recon_data['tech_stack'] = detect_technologies(resp.headers, resp.text)

    except Exception as e:
        recon_data['status_code'] = 0
        recon_data['server_banner'] = f"Connection error: {str(e)[:60]}"

    # 5. Authorized Port & Service Discovery
    if primary_ip:
        open_ports = scan_ports(primary_ip)
        recon_data['open_ports'] = open_ports

    return recon_data
