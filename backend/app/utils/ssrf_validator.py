import socket
import ipaddress
from urllib.parse import urlparse

# Metadata / link-local addresses that must always be forbidden
FORBIDDEN_METADATA_IPS = [
    '169.254.169.254', # AWS, Azure, GCP metadata service
    'metadata.google.internal',
]

def is_ip_private_or_loopback(ip_str):
    """Check if an IP string belongs to private, loopback, or reserved ranges."""
    try:
        ip = ipaddress.ip_address(ip_str)
        return (
            ip.is_private or 
            ip.is_loopback or 
            ip.is_link_local or 
            ip.is_multicast or 
            ip.is_reserved or 
            ip.is_unspecified
        )
    except ValueError:
        return True

def validate_and_normalize_target(target_url, allow_local=True):
    """
    Validates target URL and safeguards against SSRF.
    Returns: (is_valid: bool, normalized_url: str, domain: str, error_msg: str)
    """
    if not target_url:
        return False, None, None, "Target URL cannot be empty."

    target_url = target_url.strip()
    if not (target_url.startswith('http://') or target_url.startswith('https://')):
        # Default to https:// if missing
        target_url = 'https://' + target_url

    try:
        parsed = urlparse(target_url)
        hostname = parsed.hostname
        if not hostname:
            return False, None, None, "Invalid URL hostname."

        # Check metadata endpoints
        if hostname.lower() in FORBIDDEN_METADATA_IPS:
            return False, None, None, "Access to cloud metadata endpoints is strictly prohibited."

        # Resolve IP to verify destination
        try:
            ip = socket.gethostbyname(hostname)
        except socket.gaierror:
            return False, None, None, f"Could not resolve domain '{hostname}' via DNS."

        if ip in FORBIDDEN_METADATA_IPS:
            return False, None, None, "Target resolves to a restricted cloud metadata IP."

        # If local testing is disabled, reject private IPs
        if not allow_local and is_ip_private_or_loopback(ip):
            return False, None, None, f"Access to private/internal IP address '{ip}' is blocked for SSRF protection."

        # Normalized clean base URL
        port_part = f":{parsed.port}" if parsed.port and parsed.port not in (80, 443) else ""
        normalized_url = f"{parsed.scheme}://{hostname}{port_part}"
        if parsed.path and parsed.path != '/':
            normalized_url += parsed.path

        return True, normalized_url, hostname, None

    except Exception as e:
        return False, None, None, f"Target validation error: {str(e)}"

