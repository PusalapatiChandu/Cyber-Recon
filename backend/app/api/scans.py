import json
import datetime
import threading
from flask import Blueprint, request, jsonify, current_app
from .auth import token_required
from ..models import (
    db, Scan, AuthorizedTarget, ReconnaissanceResult, ConfigurationAudit, Vulnerability, Report
)
from ..utils.ssrf_validator import validate_and_normalize_target
from ..modules.recon import perform_reconnaissance
from ..modules.audit import perform_configuration_audit
from ..modules.reporting import evaluate_vulnerabilities
from ..utils.pdf_generator import generate_pdf_report

scans_bp = Blueprint('scans', __name__, url_prefix='/api/scans')

def execute_scan_task(app, scan_id, target_url, domain):
    """Worker function to execute scan in application context."""
    with app.app_context():
        scan = Scan.query.get(scan_id)
        if not scan:
            return

        try:
            scan.status = 'running'
            db.session.commit()

            # Step 1: Reconnaissance
            recon_data = perform_reconnaissance(target_url, domain)
            
            recon_model = ReconnaissanceResult(
                scan_id=scan.id,
                domain=domain,
                ip_addresses_json=json.dumps(recon_data.get('ip_addresses', [])),
                dns_records_json=json.dumps(recon_data.get('dns_records', {})),
                reverse_dns=recon_data.get('reverse_dns'),
                server_banner=recon_data.get('server_banner'),
                powered_by=recon_data.get('powered_by'),
                tech_stack_json=json.dumps(recon_data.get('tech_stack', [])),
                open_ports_json=json.dumps(recon_data.get('open_ports', [])),
                latency_ms=recon_data.get('latency_ms'),
                status_code=recon_data.get('status_code'),
                http_version=recon_data.get('http_version'),
                response_headers_json=json.dumps(recon_data.get('response_headers', {}))
            )
            db.session.add(recon_model)

            # Step 2: Configuration Auditing
            audit_data = perform_configuration_audit(target_url, domain)
            
            audit_model = ConfigurationAudit(
                scan_id=scan.id,
                https_enabled=audit_data.get('https_enabled', False),
                https_redirect=audit_data.get('https_redirect', False),
                ssl_valid=audit_data.get('ssl_valid', False),
                ssl_issuer=audit_data.get('ssl_issuer'),
                ssl_subject=audit_data.get('ssl_subject'),
                ssl_version=audit_data.get('ssl_version'),
                ssl_cipher=audit_data.get('ssl_cipher'),
                ssl_expiry_date=audit_data.get('ssl_expiry_date'),
                ssl_days_left=audit_data.get('ssl_days_left'),
                hsts_configured=audit_data.get('hsts_configured', False),
                hsts_value=audit_data.get('hsts_value'),
                csp_configured=audit_data.get('csp_configured', False),
                csp_value=audit_data.get('csp_value'),
                x_frame_options=audit_data.get('x_frame_options'),
                x_content_type_options=audit_data.get('x_content_type_options'),
                referrer_policy=audit_data.get('referrer_policy'),
                permissions_policy=audit_data.get('permissions_policy'),
                cache_control=audit_data.get('cache_control'),
                cookies_analyzed_json=json.dumps(audit_data.get('cookies', [])),
                directory_listing_detected=audit_data.get('directory_listing_detected', False),
                exposed_paths_found_json=json.dumps(audit_data.get('exposed_paths', [])),
                server_tokens_exposed=audit_data.get('server_tokens_exposed', False),
                headers_score=audit_data.get('headers_score', 0)
            )
            db.session.add(audit_model)

            # Step 3: Vulnerability Analysis & Scoring
            evaluation = evaluate_vulnerabilities(recon_data, audit_data, target_url)
            
            scan.security_score = evaluation['security_score']
            scan.security_grade = evaluation['security_grade']
            scan.total_findings = evaluation['total_findings']
            scan.critical_count = evaluation['counts']['Critical']
            scan.high_count = evaluation['counts']['High']
            scan.medium_count = evaluation['counts']['Medium']
            scan.low_count = evaluation['counts']['Low']
            scan.info_count = evaluation['counts']['Informational']
            
            for f in evaluation['findings']:
                vuln = Vulnerability(
                    scan_id=scan.id,
                    title=f['title'],
                    category=f['category'],
                    severity=f['severity'],
                    cvss_score=f['cvss_score'],
                    cvss_vector=f.get('cvss_vector'),
                    cwe_id=f.get('cwe_id'),
                    description=f['description'],
                    impact=f.get('impact'),
                    remediation=f.get('remediation'),
                    evidence=f.get('evidence'),
                    reference_url=f.get('reference_url')
                )
                db.session.add(vuln)

            scan.status = 'completed'
            scan.completed_at = datetime.datetime.utcnow()
            db.session.commit()

            # Step 4: Auto-generate PDF report in background
            try:
                reports_dir = app.config['REPORTS_DIR']
                import os
                os.makedirs(reports_dir, exist_ok=True)
                pdf_filename = f"Security_Report_Scan_{scan.id}_{domain.replace('.', '_')}.pdf"
                pdf_path = os.path.join(reports_dir, pdf_filename)
                
                v_list = Vulnerability.query.filter_by(scan_id=scan.id).all()
                generate_pdf_report(scan, recon_model, audit_model, v_list, pdf_path)
                
                file_size_kb = round(os.path.getsize(pdf_path) / 1024, 2)
                report_entry = Report(
                    scan_id=scan.id,
                    user_id=scan.user_id,
                    title=f"Security Assessment Report - {domain}",
                    file_path=pdf_path,
                    file_name=pdf_filename,
                    file_size_kb=file_size_kb,
                    report_type='PDF'
                )
                db.session.add(report_entry)
                db.session.commit()
            except Exception as pdf_err:
                print(f"PDF auto-generation warning: {pdf_err}")

        except Exception as e:
            scan.status = 'failed'
            scan.error_message = str(e)
            scan.completed_at = datetime.datetime.utcnow()
            db.session.commit()

@scans_bp.route('', methods=['GET'])
@token_required
def get_scans(current_user):
    scans = Scan.query.filter_by(user_id=current_user.id).order_by(Scan.started_at.desc()).all()
    return jsonify({'scans': [s.to_dict() for s in scans]})

@scans_bp.route('', methods=['POST'])
@token_required
def start_scan(current_user):
    data = request.get_json() or {}
    target_url = data.get('target_url', '').strip()
    scan_type = data.get('scan_type', 'full') # full, recon_only, audit_only
    confirmed_authorization = data.get('confirmed_authorization', False)

    if not target_url:
        return jsonify({'error': 'Target URL is required.'}), 400

    if not confirmed_authorization:
        return jsonify({'error': 'You must acknowledge that you have explicit permission to scan this target.'}), 400

    # SSRF & Target Validation
    allow_local = current_app.config.get('ALLOW_LOCAL_TESTING', True)
    is_valid, norm_url, domain, err = validate_and_normalize_target(target_url, allow_local=allow_local)
    if not is_valid:
        return jsonify({'error': err}), 400

    # Ensure target exists in AuthorizedTarget table
    target = AuthorizedTarget.query.filter_by(user_id=current_user.id, domain=domain).first()
    if not target:
        target = AuthorizedTarget(
            user_id=current_user.id,
            domain=domain,
            description=f"Authorized web server: {domain}",
            authorization_status='authorized',
            authorized_by=current_user.username
        )
        db.session.add(target)
        db.session.commit()

    # Create scan record
    scan = Scan(
        user_id=current_user.id,
        target_id=target.id,
        target_url=norm_url,
        scan_type=scan_type,
        status='pending'
    )
    db.session.add(scan)
    db.session.commit()

    # Trigger scan execution asynchronously
    app = current_app._get_current_object()
    thread = threading.Thread(
        target=execute_scan_task, 
        args=(app, scan.id, norm_url, domain)
    )
    thread.daemon = True
    thread.start()

    return jsonify({
        'message': 'Security scan initiated successfully.',
        'scan': scan.to_dict()
    }), 202

@scans_bp.route('/<int:scan_id>', methods=['GET'])
@token_required
def get_scan_detail(current_user, scan_id):
    scan = Scan.query.filter_by(id=scan_id, user_id=current_user.id).first()
    if not scan:
        return jsonify({'error': 'Scan not found.'}), 404

    recon = ReconnaissanceResult.query.filter_by(scan_id=scan.id).first()
    audit = ConfigurationAudit.query.filter_by(scan_id=scan.id).first()
    vulns = Vulnerability.query.filter_by(scan_id=scan.id).all()
    reports = Report.query.filter_by(scan_id=scan.id).all()

    return jsonify({
        'scan': scan.to_dict(),
        'reconnaissance': recon.to_dict() if recon else None,
        'configuration_audit': audit.to_dict() if audit else None,
        'vulnerabilities': [v.to_dict() for v in vulns],
        'reports': [r.to_dict() for r in reports]
    })

@scans_bp.route('/<int:scan_id>', methods=['DELETE'])
@token_required
def delete_scan(current_user, scan_id):
    scan = Scan.query.filter_by(id=scan_id, user_id=current_user.id).first()
    if not scan:
        return jsonify({'error': 'Scan not found.'}), 404

    db.session.delete(scan)
    db.session.commit()
    return jsonify({'message': 'Scan record and associated results deleted.'})

