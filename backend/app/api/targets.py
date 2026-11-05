from flask import Blueprint, request, jsonify
from .auth import token_required
from ..models import db, AuthorizedTarget
from ..utils.ssrf_validator import validate_and_normalize_target

targets_bp = Blueprint('targets', __name__, url_prefix='/api/targets')

@targets_bp.route('', methods=['GET'])
@token_required
def get_targets(current_user):
    targets = AuthorizedTarget.query.filter_by(user_id=current_user.id).order_by(AuthorizedTarget.created_at.desc()).all()
    return jsonify({'targets': [t.to_dict() for t in targets]})

@targets_bp.route('', methods=['POST'])
@token_required
def add_target(current_user):
    data = request.get_json() or {}
    domain_or_url = data.get('domain', '').strip()
    description = data.get('description', '')
    is_authorized = data.get('confirmed_authorization', False)

    if not domain_or_url:
        return jsonify({'error': 'Domain or Target URL is required.'}), 400

    if not is_authorized:
        return jsonify({'error': 'You must explicitly confirm that you are authorized to audit this target.'}), 400

    is_valid, norm_url, domain, err = validate_and_normalize_target(domain_or_url, allow_local=True)
    if not is_valid:
        return jsonify({'error': err}), 400

    target = AuthorizedTarget.query.filter_by(user_id=current_user.id, domain=domain).first()
    if not target:
        target = AuthorizedTarget(
            user_id=current_user.id,
            domain=domain,
            description=description or f"Authorized web host: {domain}",
            authorization_status='authorized',
            authorized_by=current_user.username
        )
        db.session.add(target)
        db.session.commit()

    return jsonify({
        'message': 'Target registered and authorized for security auditing.',
        'target': target.to_dict()
    }), 201

@targets_bp.route('/<int:target_id>', methods=['DELETE'])
@token_required
def delete_target(current_user, target_id):
    target = AuthorizedTarget.query.filter_by(id=target_id, user_id=current_user.id).first()
    if not target:
        return jsonify({'error': 'Target not found.'}), 404

    db.session.delete(target)
    db.session.commit()
    return jsonify({'message': 'Authorized target removed successfully.'})

