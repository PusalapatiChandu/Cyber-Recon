import os
from flask import Flask, jsonify
from flask_cors import CORS
from .config import Config
from .models import db
from .api import auth_bp, targets_bp, scans_bp, vulns_bp, reports_bp, stats_bp
from .seed import seed_sample_data

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Enable CORS for frontend Vite dev server and production clients
    CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

    # Try connecting to configured database (PostgreSQL by default).
    # If connection fails or credentials fail, smoothly fallback to local SQLite
    db_uri = app.config['SQLALCHEMY_DATABASE_URI']
    try:
        app.config['SQLALCHEMY_DATABASE_URI'] = db_uri
        db.init_app(app)
        with app.app_context():
            # Test connection
            db.engine.connect()
    except Exception as e:
        print(f"[!] Database connection warning: {e}")
        fallback_db = f"sqlite:///{os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'cyber_recon.db'))}"
        print(f"[*] Falling back to SQLite database at: {fallback_db}")
        app.config['SQLALCHEMY_DATABASE_URI'] = fallback_db
        # Re-initialize with fallback
        db.init_app(app)

    # Ensure tables exist
    with app.app_context():
        db.create_all()
        # Seed initial demo data
        try:
            seed_sample_data(app)
        except Exception as seed_err:
            print(f"[!] Seed data warning: {seed_err}")

    # Register API Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(targets_bp)
    app.register_blueprint(scans_bp)
    app.register_blueprint(vulns_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(stats_bp)

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'service': 'CyberRecon Auditing API',
            'version': '1.0.0'
        })

    return app

