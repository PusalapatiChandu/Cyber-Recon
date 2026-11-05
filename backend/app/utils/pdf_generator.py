import os
import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

# Cybersecurity PDF Color Palette
COLOR_PRIMARY = colors.HexColor('#0f172a')     # Slate 900
COLOR_SECONDARY = colors.HexColor('#0284c7')   # Sky 600
COLOR_ACCENT = colors.HexColor('#00f0ff')      # Cyan
COLOR_CRITICAL = colors.HexColor('#dc2626')    # Red 600
COLOR_HIGH = colors.HexColor('#ea580c')        # Orange 600
COLOR_MEDIUM = colors.HexColor('#d97706')      # Amber 600
COLOR_LOW = colors.HexColor('#2563eb')         # Blue 600
COLOR_INFO = colors.HexColor('#475569')        # Slate 600
COLOR_SUCCESS = colors.HexColor('#16a34a')     # Green 600
COLOR_CARD_BG = colors.HexColor('#f8fafc')     # Light Gray 50
COLOR_BORDER = colors.HexColor('#cbd5e1')      # Slate 300

def get_severity_color(sev):
    s = sev.lower()
    if s == 'critical':
        return COLOR_CRITICAL
    if s == 'high':
        return COLOR_HIGH
    if s == 'medium':
        return COLOR_MEDIUM
    if s == 'low':
        return COLOR_LOW
    return COLOR_INFO

def generate_pdf_report(scan_obj, recon_obj, audit_obj, vulnerabilities, output_path):
    """
    Generates a professional, print-ready, high-resolution cybersecurity PDF report.
    """
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=colors.HexColor('#0f172a'),
        alignment=TA_LEFT
    )

    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=14,
        textColor=colors.HexColor('#64748b'),
        alignment=TA_LEFT
    )

    h2_style = ParagraphStyle(
        'Heading2Custom',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#0f172a'),
        spaceBefore=12,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        'BodyCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#334155')
    )

    body_bold = ParagraphStyle(
        'BodyBold',
        parent=body_style,
        fontName='Helvetica-Bold'
    )

    code_style = ParagraphStyle(
        'CodeStyle',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=8,
        leading=11,
        textColor=colors.HexColor('#0f172a')
    )

    story = []

    # 1. Header Banner
    story.append(Paragraph("CYBERRECON SECURITY AUDITING PLATFORM", ParagraphStyle(
        'BrandTag',
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=COLOR_SECONDARY
    )))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Web Server Reconnaissance & Vulnerability Assessment Report", title_style))
    story.append(Paragraph(f"Generated on {datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')} | Authorized Target Assessment", subtitle_style))
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=1.5, color=COLOR_SECONDARY, spaceBefore=4, spaceAfter=14))

    # 2. Executive Overview Table
    grade_color = COLOR_SUCCESS if scan_obj.security_score >= 80 else (COLOR_MEDIUM if scan_obj.security_score >= 60 else COLOR_CRITICAL)
    overview_data = [
        [
            Paragraph("<b>Target URL:</b>", body_style),
            Paragraph(str(scan_obj.target_url), body_bold),
            Paragraph("<b>Security Score:</b>", body_style),
            Paragraph(f"<font color='{grade_color.hexval()}'><b>{scan_obj.security_score}% (Grade {scan_obj.security_grade})</b></font>", body_bold)
        ],
        [
            Paragraph("<b>Domain / Host:</b>", body_style),
            Paragraph(str(recon_obj.domain if recon_obj else 'N/A'), body_style),
            Paragraph("<b>Total Vulnerabilities:</b>", body_style),
            Paragraph(f"<b>{scan_obj.total_findings} Findings</b>", body_bold)
        ],
        [
            Paragraph("<b>Primary IP:</b>", body_style),
            Paragraph(str(recon_obj.ip_addresses[0] if (recon_obj and recon_obj.ip_addresses) else 'N/A'), body_style),
            Paragraph("<b>Scan Execution Time:</b>", body_style),
            Paragraph(f"{scan_obj.duration_seconds or '0'} seconds", body_style)
        ]
    ]

    t_overview = Table(overview_data, colWidths=[100, 180, 110, 150])
    t_overview.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), COLOR_CARD_BG),
        ('BOX', (0, 0), (-1, -1), 1, COLOR_BORDER),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, COLOR_BORDER),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(t_overview)
    story.append(Spacer(1, 14))

    # 3. Severity Breakdown Bar
    sev_table_data = [
        [
            Paragraph("<font color='#dc2626'><b>Critical</b></font>", body_style),
            Paragraph("<font color='#ea580c'><b>High</b></font>", body_style),
            Paragraph("<font color='#d97706'><b>Medium</b></font>", body_style),
            Paragraph("<font color='#2563eb'><b>Low</b></font>", body_style),
            Paragraph("<font color='#475569'><b>Informational</b></font>", body_style),
        ],
        [
            Paragraph(f"<b>{scan_obj.critical_count}</b>", ParagraphStyle('Sev1', fontName='Helvetica-Bold', fontSize=14, textColor=COLOR_CRITICAL, alignment=TA_CENTER)),
            Paragraph(f"<b>{scan_obj.high_count}</b>", ParagraphStyle('Sev2', fontName='Helvetica-Bold', fontSize=14, textColor=COLOR_HIGH, alignment=TA_CENTER)),
            Paragraph(f"<b>{scan_obj.medium_count}</b>", ParagraphStyle('Sev3', fontName='Helvetica-Bold', fontSize=14, textColor=COLOR_MEDIUM, alignment=TA_CENTER)),
            Paragraph(f"<b>{scan_obj.low_count}</b>", ParagraphStyle('Sev4', fontName='Helvetica-Bold', fontSize=14, textColor=COLOR_LOW, alignment=TA_CENTER)),
            Paragraph(f"<b>{scan_obj.info_count}</b>", ParagraphStyle('Sev5', fontName='Helvetica-Bold', fontSize=14, textColor=COLOR_INFO, alignment=TA_CENTER)),
        ]
    ]
    t_sev = Table(sev_table_data, colWidths=[108, 108, 108, 108, 108])
    t_sev.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f1f5f9')),
        ('BACKGROUND', (0, 1), (-1, 1), colors.white),
        ('BOX', (0, 0), (-1, -1), 1, COLOR_BORDER),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, COLOR_BORDER),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_sev)
    story.append(Spacer(1, 16))

    # 4. Module 1: Reconnaissance Summary
    story.append(Paragraph("1. Web Server Reconnaissance Summary", h2_style))
    tech_str = ", ".join([f"{t.get('name')} ({t.get('category')})" for t in (recon_obj.tech_stack if recon_obj else [])]) or "None identified"
    ports_str = ", ".join([f"{p.get('port')}/{p.get('service')}" for p in (recon_obj.open_ports if recon_obj else [])]) or "No common external web ports open"
    
    recon_rows = [
        [Paragraph("<b>Web Server Banner</b>", body_style), Paragraph(str(recon_obj.server_banner if recon_obj else 'N/A'), body_style)],
        [Paragraph("<b>Frameworks & Tech Stack</b>", body_style), Paragraph(tech_str, body_style)],
        [Paragraph("<b>Open Ports & Services</b>", body_style), Paragraph(ports_str, body_style)],
        [Paragraph("<b>Latency / Response Time</b>", body_style), Paragraph(f"{recon_obj.latency_ms if recon_obj else 0} ms", body_style)],
    ]
    t_recon = Table(recon_rows, colWidths=[170, 370])
    t_recon.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), COLOR_CARD_BG),
        ('BOX', (0, 0), (-1, -1), 1, COLOR_BORDER),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, COLOR_BORDER),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_recon)
    story.append(Spacer(1, 16))

    # 5. Module 2: Configuration Audit Checklist
    story.append(Paragraph("2. Server Configuration & Security Headers Audit", h2_style))
    
    def check_mark(flag):
        return "<font color='#16a34a'><b>PASSED</b></font>" if flag else "<font color='#dc2626'><b>MISSING / FAILED</b></font>"

    audit_rows = [
        [Paragraph("<b>Audit Check</b>", body_bold), Paragraph("<b>Status</b>", body_bold), Paragraph("<b>Details / Value</b>", body_bold)],
        [Paragraph("HTTPS Enabled", body_style), Paragraph(check_mark(audit_obj.https_enabled if audit_obj else False), body_style), Paragraph("Port 443 Transport", body_style)],
        [Paragraph("HTTP -> HTTPS Redirect", body_style), Paragraph(check_mark(audit_obj.https_redirect if audit_obj else False), body_style), Paragraph("Auto-redirect unencrypted requests", body_style)],
        [Paragraph("SSL/TLS Certificate Validity", body_style), Paragraph(check_mark(audit_obj.ssl_valid if audit_obj else False), body_style), Paragraph(f"Issuer: {audit_obj.ssl_issuer if audit_obj else 'N/A'} | Days: {audit_obj.ssl_days_left if audit_obj else 'N/A'}", body_style)],
        [Paragraph("HSTS (Strict-Transport-Security)", body_style), Paragraph(check_mark(audit_obj.hsts_configured if audit_obj else False), body_style), Paragraph(str(audit_obj.hsts_value or 'Header absent')[:60], body_style)],
        [Paragraph("Content Security Policy (CSP)", body_style), Paragraph(check_mark(audit_obj.csp_configured if audit_obj else False), body_style), Paragraph(str(audit_obj.csp_value or 'Header absent')[:60], body_style)],
        [Paragraph("X-Frame-Options (Clickjacking)", body_style), Paragraph(check_mark(bool(audit_obj.x_frame_options) if audit_obj else False), body_style), Paragraph(str(audit_obj.x_frame_options or 'Header absent'), body_style)],
        [Paragraph("X-Content-Type-Options", body_style), Paragraph(check_mark(bool(audit_obj.x_content_type_options) if audit_obj else False), body_style), Paragraph(str(audit_obj.x_content_type_options or 'Header absent'), body_style)],
        [Paragraph("Directory Listing Protection", body_style), Paragraph(check_mark(not (audit_obj.directory_listing_detected if audit_obj else False)), body_style), Paragraph("Directory index exposure test", body_style)],
    ]
    t_audit = Table(audit_rows, colWidths=[180, 110, 250])
    t_audit.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f1f5f9')),
        ('BOX', (0, 0), (-1, -1), 1, COLOR_BORDER),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, COLOR_BORDER),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(t_audit)
    story.append(Spacer(1, 16))

    # 6. Module 3: Detailed Vulnerability Findings
    story.append(Paragraph(f"3. Detailed Vulnerability Findings ({len(vulnerabilities)})", h2_style))
    
    if not vulnerabilities:
        story.append(Paragraph("<i>No security vulnerabilities were identified on this authorized target. Great job maintaining server security hardening!</i>", body_style))
    else:
        for idx, v in enumerate(vulnerabilities, start=1):
            sev_col = get_severity_color(v.severity)
            finding_content = [
                [
                    Paragraph(f"<b>#{idx}. {v.title}</b>", ParagraphStyle('FTitle', fontName='Helvetica-Bold', fontSize=10, textColor=colors.HexColor('#0f172a'))),
                    Paragraph(f"<font color='{sev_col.hexval()}'><b>{v.severity.upper()}</b></font> (CVSS {v.cvss_score})", ParagraphStyle('FSev', fontName='Helvetica-Bold', alignment=TA_RIGHT))
                ],
                [
                    Paragraph(f"<b>Category:</b> {v.category} &nbsp;|&nbsp; <b>CWE:</b> {v.cwe_id or 'N/A'}", ParagraphStyle('FCat', fontName='Helvetica', fontSize=8, textColor=colors.HexColor('#64748b'))),
                    Paragraph(f"<b>CVSS Vector:</b> {v.cvss_vector or 'N/A'}", ParagraphStyle('FVec', fontName='Helvetica', fontSize=8, textColor=colors.HexColor('#64748b'), alignment=TA_RIGHT))
                ],
                [
                    Paragraph(f"<b>Description:</b> {v.description}", body_style),
                    Paragraph("", body_style)
                ],
                [
                    Paragraph(f"<b>Potential Impact:</b> {v.impact}", body_style),
                    Paragraph("", body_style)
                ],
                [
                    Paragraph(f"<b>Technical Remediation:</b><br/>{v.remediation}", body_style),
                    Paragraph("", body_style)
                ],
                [
                    Paragraph(f"<b>Observation / Evidence:</b> {v.evidence or 'N/A'}", code_style),
                    Paragraph("", body_style)
                ]
            ]
            t_finding = Table(finding_content, colWidths=[380, 160])
            t_finding.setStyle(TableStyle([
                ('SPAN', (0, 2), (1, 2)),
                ('SPAN', (0, 3), (1, 3)),
                ('SPAN', (0, 4), (1, 4)),
                ('SPAN', (0, 5), (1, 5)),
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f8fafc')),
                ('BOX', (0, 0), (-1, -1), 1, sev_col),
                ('LINEBELOW', (0, 1), (-1, 1), 0.5, COLOR_BORDER),
                ('TOPPADDING', (0, 0), (-1, -1), 4),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
                ('LEFTPADDING', (0, 0), (-1, -1), 6),
                ('RIGHTPADDING', (0, 0), (-1, -1), 6),
            ]))
            story.append(KeepTogether(t_finding))
            story.append(Spacer(1, 10))

    # 7. Assessment Disclaimer & Signature Footer
    story.append(Spacer(1, 14))
    story.append(HRFlowable(width="100%", thickness=0.8, color=COLOR_BORDER, spaceBefore=4, spaceAfter=8))
    disclaimer_text = (
        "<b>Authorized Assessment Notice:</b> This automated security report is generated solely for the verified owner or "
        "authorized administrator of the target infrastructure. All checks performed were non-destructive. Remediation recommendations "
        "should be verified in a staging environment prior to production deployment."
    )
    story.append(Paragraph(disclaimer_text, ParagraphStyle('Disc', fontName='Helvetica', fontSize=7.5, leading=10, textColor=colors.HexColor('#64748b'))))

    # Build the PDF
    doc.build(story)
    return output_path

