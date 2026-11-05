import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env file from project root or backend dir
backend_dir = Path(__file__).resolve().parent.parent
load_dotenv(backend_dir / '.env')

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'cyber-recon-auditor-secret-key-2026')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'jwt-secret-token-key-super-secure-321')
    
    # Database configuration with PostgreSQL support and SQLite fallback
    SQLALCHEMY_DATABASE_URI = os.getenv(
        'DATABASE_URL', 
        'postgresql://postgres:postgres@localhost:5432/cyber_recon_db'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Reports directory
    REPORTS_DIR = os.getenv('REPORTS_DIR', str(backend_dir / 'reports_storage'))
    
    # Security settings
    ALLOW_LOCAL_TESTING = os.getenv('ALLOW_LOCAL_TESTING', 'true').lower() in ('true', '1', 'yes')
    SCAN_TIMEOUT = int(os.getenv('SCAN_TIMEOUT', '30'))
    MAX_CONCURRENT_PORTS = int(os.getenv('MAX_CONCURRENT_PORTS', '25'))
    
    # Rate limiting / safe scan modes
    SAFE_MODE = True

