import datetime
from .user import db

class Scan(db.Model):
    __tablename__ = 'scans'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    target_id = db.Column(db.Integer, db.ForeignKey('authorized_targets.id'), nullable=True)
    target_url = db.Column(db.String(512), nullable=False)
    scan_type = db.Column(db.String(50), default='full') # full, recon_only, audit_only
    status = db.Column(db.String(50), default='pending') # pending, running, completed, failed
    
    # Summary Metrics
    security_score = db.Column(db.Integer, default=100) # 0 to 100
    security_grade = db.Column(db.String(5), default='A+') # A+, A, B, C, D, F
    total_findings = db.Column(db.Integer, default=0)
    critical_count = db.Column(db.Integer, default=0)
    high_count = db.Column(db.Integer, default=0)
    medium_count = db.Column(db.Integer, default=0)
    low_count = db.Column(db.Integer, default=0)
    info_count = db.Column(db.Integer, default=0)
    
    # Timing & logs
    started_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    completed_at = db.Column(db.DateTime, nullable=True)
    error_message = db.Column(db.Text, nullable=True)

    # Relationships
    recon_result = db.relationship('ReconnaissanceResult', backref='scan', uselist=False, cascade='all, delete-orphan')
    audit_result = db.relationship('ConfigurationAudit', backref='scan', uselist=False, cascade='all, delete-orphan')
    vulnerabilities = db.relationship('Vulnerability', backref='scan', lazy=True, cascade='all, delete-orphan')
    reports = db.relationship('Report', backref='scan', lazy=True, cascade='all, delete-orphan')

    @property
    def duration_seconds(self):
        if self.started_at and self.completed_at:
            return round((self.completed_at - self.started_at).total_seconds(), 2)
        return None

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'target_id': self.target_id,
            'target_url': self.target_url,
            'scan_type': self.scan_type,
            'status': self.status,
            'security_score': self.security_score,
            'security_grade': self.security_grade,
            'total_findings': self.total_findings,
            'critical_count': self.critical_count,
            'high_count': self.high_count,
            'medium_count': self.medium_count,
            'low_count': self.low_count,
            'info_count': self.info_count,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'duration_seconds': self.duration_seconds,
            'error_message': self.error_message
        }
