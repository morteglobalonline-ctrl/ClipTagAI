"""ClipTag AI Backend Configuration"""
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Database
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.environ.get('DB_NAME', 'cliptagai_db')

# JWT Settings
JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'cliptagai-secret-key-change-in-production-2024')
JWT_ALGORITHM = 'HS256'
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# CORS
CORS_ORIGINS = os.environ.get('CORS_ORIGINS', '*').split(',')

# File Upload
MAX_UPLOAD_SIZE = 1024 * 1024 * 1024  # 1GB
ALLOWED_VIDEO_EXTENSIONS = ['.mp4', '.mov', '.avi', '.webm', '.mkv']
UPLOAD_DIR = ROOT_DIR / 'uploads'
UPLOAD_DIR.mkdir(exist_ok=True)

# Plan Configurations
PLAN_CREDITS = {
    'free': {
        'videos_per_month': 3,
        'export_minutes': 10,
        'voiceover_minutes': 5,
        'ai_images': 10
    },
    'starter': {
        'videos_per_month': 50,
        'export_minutes': 40,
        'voiceover_minutes': 30,
        'ai_images': 100
    },
    'pro': {
        'videos_per_month': 150,
        'export_minutes': 120,
        'voiceover_minutes': 120,
        'ai_images': 300
    },
    'premium': {
        'videos_per_month': 250,
        'export_minutes': 180,
        'voiceover_minutes': 180,
        'ai_images': 500
    }
}

# Job Queue Settings
JOB_CHECK_INTERVAL = 5  # seconds
JOB_TIMEOUT = 300  # 5 minutes
