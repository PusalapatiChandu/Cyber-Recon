from .auth import auth_bp
from .targets import targets_bp
from .scans import scans_bp
from .vulnerabilities import vulns_bp
from .reports import reports_bp
from .stats import stats_bp

__all__ = [
    'auth_bp',
    'targets_bp',
    'scans_bp',
    'vulns_bp',
    'reports_bp',
    'stats_bp'
]

