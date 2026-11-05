import datetime
from .user import db

class AuthorizedTarget(db.Model):
    __tablename__ = 'authorized_targets'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    domain = db.Column(db.String(255), nullable=False)
    ip_address = db.Column(db.String(64), nullable=True)
    description = db.Column(db.String(255), nullable=True)
    authorization_status = db.Column(db.String(50), default='authorized') # authorized, pending, revoked
    authorized_by = db.Column(db.String(120), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationship
    scans = db.relationship('Scan', backref='target', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'domain': self.domain,
            'ip_address': self.ip_address,
            'description': self.description,
            'authorization_status': self.authorization_status,
            'authorized_by': self.authorized_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'total_scans': len(self.scans)
        }

