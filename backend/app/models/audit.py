import json
from .user import db

class ConfigurationAudit(db.Model):
    __tablename__ = 'configuration_audits'

    id = db.Column(db.Integer, primary_key=True)
    scan_id = db.Column(db.Integer, db.ForeignKey('scans.id'), nullable=False, unique=True)
    
    # HTTPS & SSL/TLS Configuration
    https_enabled = db.Column(db.Boolean, default=False)
    https_redirect = db.Column(db.Boolean, default=False)
    ssl_valid = db.Column(db.Boolean, default=False)
    ssl_issuer = db.Column(db.String(255), nullable=True)
    ssl_subject = db.Column(db.String(255), nullable=True)
    ssl_version = db.Column(db.String(50), nullable=True)
    ssl_cipher = db.Column(db.String(100), nullable=True)
    ssl_expiry_date = db.Column(db.String(100), nullable=True)
    ssl_days_left = db.Column(db.Integer, nullable=True)
    
    # HTTP Security Headers
    hsts_configured = db.Column(db.Boolean, default=False)
    hsts_value = db.Column(db.String(255), nullable=True)
    csp_configured = db.Column(db.Boolean, default=False)
    csp_value = db.Column(db.Text, nullable=True)
    x_frame_options = db.Column(db.String(100), nullable=True)
    x_content_type_options = db.Column(db.String(100), nullable=True)
    referrer_policy = db.Column(db.String(100), nullable=True)
    permissions_policy = db.Column(db.Text, nullable=True)
    cache_control = db.Column(db.String(255), nullable=True)
    
    # Cookies & Directory Listing
    cookies_analyzed_json = db.Column(db.Text, default='[]')
    directory_listing_detected = db.Column(db.Boolean, default=False)
    exposed_paths_found_json = db.Column(db.Text, default='[]')
    server_tokens_exposed = db.Column(db.Boolean, default=False)
    headers_score = db.Column(db.Integer, default=0) # 0 to 100

    @property
    def cookies(self):
        try:
            return json.loads(self.cookies_analyzed_json or '[]')
        except:
            return []

    @property
    def exposed_paths(self):
        try:
            return json.loads(self.exposed_paths_found_json or '[]')
        except:
            return []

    def to_dict(self):
        return {
            'id': self.id,
            'scan_id': self.scan_id,
            'https_enabled': self.https_enabled,
            'https_redirect': self.https_redirect,
            'ssl_valid': self.ssl_valid,
            'ssl_issuer': self.ssl_issuer,
            'ssl_subject': self.ssl_subject,
            'ssl_version': self.ssl_version,
            'ssl_cipher': self.ssl_cipher,
            'ssl_expiry_date': self.ssl_expiry_date,
            'ssl_days_left': self.ssl_days_left,
            'hsts_configured': self.hsts_configured,
            'hsts_value': self.hsts_value,
            'csp_configured': self.csp_configured,
            'csp_value': self.csp_value,
            'x_frame_options': self.x_frame_options,
            'x_content_type_options': self.x_content_type_options,
            'referrer_policy': self.referrer_policy,
            'permissions_policy': self.permissions_policy,
            'cache_control': self.cache_control,
            'cookies': self.cookies,
            'directory_listing_detected': self.directory_listing_detected,
            'exposed_paths': self.exposed_paths,
            'server_tokens_exposed': self.server_tokens_exposed,
            'headers_score': self.headers_score
        }
