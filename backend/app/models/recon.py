import json
from .user import db

class ReconnaissanceResult(db.Model):
    __tablename__ = 'reconnaissance_results'

    id = db.Column(db.Integer, primary_key=True)
    scan_id = db.Column(db.Integer, db.ForeignKey('scans.id'), nullable=False, unique=True)
    domain = db.Column(db.String(255), nullable=False)
    ip_addresses_json = db.Column(db.Text, default='[]')
    dns_records_json = db.Column(db.Text, default='{}')
    reverse_dns = db.Column(db.String(255), nullable=True)
    server_banner = db.Column(db.String(255), nullable=True)
    powered_by = db.Column(db.String(255), nullable=True)
    tech_stack_json = db.Column(db.Text, default='[]')
    open_ports_json = db.Column(db.Text, default='[]')
    latency_ms = db.Column(db.Float, nullable=True)
    status_code = db.Column(db.Integer, nullable=True)
    http_version = db.Column(db.String(20), nullable=True)
    response_headers_json = db.Column(db.Text, default='{}')

    @property
    def ip_addresses(self):
        try:
            return json.loads(self.ip_addresses_json or '[]')
        except:
            return []

    @property
    def dns_records(self):
        try:
            return json.loads(self.dns_records_json or '{}')
        except:
            return {}

    @property
    def tech_stack(self):
        try:
            return json.loads(self.tech_stack_json or '[]')
        except:
            return []

    @property
    def open_ports(self):
        try:
            return json.loads(self.open_ports_json or '[]')
        except:
            return []

    @property
    def response_headers(self):
        try:
            return json.loads(self.response_headers_json or '{}')
        except:
            return {}

    def to_dict(self):
        return {
            'id': self.id,
            'scan_id': self.scan_id,
            'domain': self.domain,
            'ip_addresses': self.ip_addresses,
            'dns_records': self.dns_records,
            'reverse_dns': self.reverse_dns,
            'server_banner': self.server_banner,
            'powered_by': self.powered_by,
            'tech_stack': self.tech_stack,
            'open_ports': self.open_ports,
            'latency_ms': self.latency_ms,
            'status_code': self.status_code,
            'http_version': self.http_version,
            'response_headers': self.response_headers
        }
