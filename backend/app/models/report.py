import datetime
from .user import db

class Report(db.Model):
    __tablename__ = 'reports'

    id = db.Column(db.Integer, primary_key=True)
    scan_id = db.Column(db.Integer, db.ForeignKey('scans.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(512), nullable=False)
    file_name = db.Column(db.String(255), nullable=False)
    file_size_kb = db.Column(db.Float, default=0.0)
    report_type = db.Column(db.String(20), default='PDF')
    generated_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'scan_id': self.scan_id,
            'user_id': self.user_id,
            'title': self.title,
            'file_name': self.file_name,
            'file_size_kb': self.file_size_kb,
            'report_type': self.report_type,
            'generated_at': self.generated_at.isoformat() if self.generated_at else None
        }

