from flask import Blueprint, jsonify
from .auth import token_required
from ..models import db, Scan, Vulnerability, AuthorizedTarget

stats_bp = Blueprint('stats', __name__, url_prefix='/api/stats')

@stats_bp.route('/dashboard', methods=['GET'])
@token_required
def get_dashboard_stats(current_user):
    scans = Scan.query.filter_by(user_id=current_user.id).all()
    targets = AuthorizedTarget.query.filter_by(user_id=current_user.id).all()

    total_scans = len(scans)
    completed_scans = [s for s in scans if s.status == 'completed']

    # Vulnerability counts
    total_findings = sum(s.total_findings for s in completed_scans)
    critical_count = sum(s.critical_count for s in completed_scans)
    high_count = sum(s.high_count for s in completed_scans)
    medium_count = sum(s.medium_count for s in completed_scans)
    low_count = sum(s.low_count for s in completed_scans)
    info_count = sum(s.info_count for s in completed_scans)

    # Average security score
    avg_score = round(sum(s.security_score for s in completed_scans) / len(completed_scans), 1) if completed_scans else 100

    # Severity distribution for Chart.js / Recharts
    severity_distribution = [
        {'name': 'Critical', 'count': critical_count, 'color': '#ff3366'},
        {'name': 'High', 'count': high_count, 'color': '#ff7849'},
        {'name': 'Medium', 'count': medium_count, 'color': '#ffb300'},
        {'name': 'Low', 'count': low_count, 'color': '#0070f3'},
        {'name': 'Informational', 'count': info_count, 'color': '#64748b'},
    ]

    # Recent scans (last 5)
    recent_scans = (
        Scan.query.filter_by(user_id=current_user.id)
        .order_by(Scan.started_at.desc())
        .limit(5)
        .all()
    )

    # Scan history trend (last 7 completed scans)
    history_trend = [
        {
            'date': s.started_at.strftime('%b %d') if s.started_at else 'N/A',
            'score': s.security_score,
            'findings': s.total_findings,
            'target': s.target_url.replace('https://', '').replace('http://', '').split('/')[0]
        }
        for s in reversed(completed_scans[-7:])
    ]

    return jsonify({
        'overview': {
            'total_scans': total_scans,
            'total_targets': len(targets),
            'total_findings': total_findings,
            'critical_count': critical_count,
            'high_count': high_count,
            'medium_count': medium_count,
            'low_count': low_count,
            'info_count': info_count,
            'average_security_score': avg_score,
        },
        'severity_distribution': severity_distribution,
        'recent_scans': [s.to_dict() for s in recent_scans],
        'history_trend': history_trend
    })

