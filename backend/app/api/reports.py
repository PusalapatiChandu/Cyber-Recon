import os
from flask import Blueprint, request, jsonify, send_file, current_app
from .auth import token_required
from ..models import db, Report, Scan, ReconnaissanceResult, ConfigurationAudit, Vulnerability
from ..utils.pdf_generator import generate_pdf_report

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')

@reports_bp.route('', methods=['GET'])
@token_required
def get_reports(current_user):
    reports = Report.query.filter_by(user_id=current_user.id).order_by(Report.generated_at.desc()).all()
    return jsonify({'reports': [r.to_dict() for r in reports]})

@reports_bp.route('/generate/<int:scan_id>', methods=['POST'])
@token_required
def generate_report(current_user, scan_id):
    scan = Scan.query.filter_by(id=scan_id, user_id=current_user.id).first()
    if not scan:
        return jsonify({'error': 'Scan not found.'}), 404

    recon = ReconnaissanceResult.query.filter_by(scan_id=scan.id).first()
    audit = ConfigurationAudit.query.filter_by(scan_id=scan.id).first()
    vulns = Vulnerability.query.filter_by(scan_id=scan.id).all()

    reports_dir = current_app.config['REPORTS_DIR']
    os.makedirs(reports_dir, exist_ok=True)
    domain_clean = (recon.domain if recon else 'target').replace('.', '_')
    pdf_filename = f"Security_Report_Scan_{scan.id}_{domain_clean}.pdf"
    pdf_path = os.path.join(reports_dir, pdf_filename)

    try:
        generate_pdf_report(scan, recon, audit, vulns, pdf_path)
        file_size_kb = round(os.path.getsize(pdf_path) / 1024, 2)

        # Check existing report
        report = Report.query.filter_by(scan_id=scan.id, file_name=pdf_filename).first()
        if not report:
            report = Report(
                scan_id=scan.id,
                user_id=current_user.id,
                title=f"Security Assessment Report - {recon.domain if recon else scan.target_url}",
                file_path=pdf_path,
                file_name=pdf_filename,
                file_size_kb=file_size_kb,
                report_type='PDF'
            )
            db.session.add(report)
        else:
            report.file_size_kb = file_size_kb
            report.generated_at = db.func.now()

        db.session.commit()

        return jsonify({
            'message': 'PDF Security Report generated successfully.',
            'report': report.to_dict()
        })
    except Exception as e:
        return jsonify({'error': f'Failed to generate PDF: {str(e)}'}), 500

@reports_bp.route('/download/<int:report_id>', methods=['GET'])
@token_required
def download_report(current_user, report_id):
    report = Report.query.filter_by(id=report_id, user_id=current_user.id).first()
    if not report:
        return jsonify({'error': 'Report not found.'}), 404

    if not os.path.exists(report.file_path):
        return jsonify({'error': 'Report file does not exist on disk.'}), 404

    return send_file(
        report.file_path,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=report.file_name
    )

