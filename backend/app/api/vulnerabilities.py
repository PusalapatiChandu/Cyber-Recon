from flask import Blueprint, request, jsonify
from .auth import token_required
from ..models import Vulnerability, Scan

vulns_bp = Blueprint('vulnerabilities', __name__, url_prefix='/api/vulnerabilities')

@vulns_bp.route('', methods=['GET'])
@token_required
def get_vulnerabilities(current_user):
    scan_id = request.args.get('scan_id', type=int)
    severity = request.args.get('severity')
    category = request.args.get('category')

    query = Vulnerability.query.join(Scan).filter(Scan.user_id == current_user.id)

    if scan_id:
        query = query.filter(Vulnerability.scan_id == scan_id)
    if severity:
        query = query.filter(Vulnerability.severity == severity)
    if category:
        query = query.filter(Vulnerability.category == category)

    vulns = query.order_by(Vulnerability.cvss_score.desc()).all()
    return jsonify({'vulnerabilities': [v.to_dict() for v in vulns]})

@vulns_bp.route('/<int:vuln_id>', methods=['GET'])
@token_required
def get_vulnerability_detail(current_user, vuln_id):
    vuln = Vulnerability.query.join(Scan).filter(
        Vulnerability.id == vuln_id, 
        Scan.user_id == current_user.id
    ).first()

    if not vuln:
        return jsonify({'error': 'Vulnerability finding not found.'}), 404

    return jsonify({'vulnerability': vuln.to_dict()})

