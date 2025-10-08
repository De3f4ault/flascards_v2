import os
from datetime import timedelta
from dotenv import load_dotenv

basedir = os.path.abspath(os.path.dirname(__file__))

# Load .env from project root (one level up from app/)
project_root = os.path.dirname(basedir)
load_dotenv(os.path.join(project_root, '.env'))


class Config:
    # ==================== CORE SETTINGS ====================
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(basedir, 'flashcards.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # ==================== JWT AUTHENTICATION (NEW) ====================
    # JWT Configuration for API authentication
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or SECRET_KEY
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=int(os.environ.get('JWT_ACCESS_TOKEN_HOURS', '1')))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=int(os.environ.get('JWT_REFRESH_TOKEN_DAYS', '30')))

    # JWT token location (header-based for API)
    JWT_TOKEN_LOCATION = ['headers']
    JWT_HEADER_NAME = 'Authorization'
    JWT_HEADER_TYPE = 'Bearer'

    # JWT error handling
    JWT_ERROR_MESSAGE_KEY = 'message'

    # ==================== CORS SETTINGS (NEW) ====================
    # CORS configuration for frontend communication
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000').split(',')
    CORS_SUPPORTS_CREDENTIALS = True
    CORS_ALLOW_HEADERS = ['Content-Type', 'Authorization']
    CORS_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']

    # ==================== API SETTINGS (NEW) ====================
    API_VERSION = 'v1'
    API_PREFIX = f'/api/{API_VERSION}'

    # API Rate Limiting
    API_RATE_LIMIT = os.environ.get('API_RATE_LIMIT', '100 per hour')

    # API Response Settings
    JSON_SORT_KEYS = False
    JSONIFY_PRETTYPRINT_REGULAR = False  # Set to True for development debugging

    # ==================== LEGACY SETTINGS (Keep for now) ====================
    # Flash message categories (will be replaced by API error responses)
    FLASH_CATEGORIES = ['success', 'info', 'warning', 'error']

    # ==================== PAGINATION ====================
    CARDS_PER_PAGE = 20
    DECKS_PER_PAGE = 12
    DEFAULT_PAGE_SIZE = 20
    MAX_PAGE_SIZE = 100

    # ==================== AI CONFIGURATION ====================
    AI_ENABLED = os.environ.get('AI_ENABLED', 'true').lower() == 'true'
    AI_PROVIDER = os.environ.get('AI_PROVIDER', 'gemini')
    GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY')
    OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY')  # Optional fallback

    # AI Limits and Controls
    AI_MAX_CARDS_PER_GENERATION = int(os.environ.get('AI_MAX_CARDS_PER_GENERATION', '50'))
    AI_REQUEST_TIMEOUT = int(os.environ.get('AI_REQUEST_TIMEOUT', '30'))
    AI_RATE_LIMIT_PER_HOUR = int(os.environ.get('AI_RATE_LIMIT_PER_HOUR', '50'))

    # AI Feature Flags
    AI_CARD_GENERATION_ENABLED = os.environ.get('AI_CARD_GENERATION_ENABLED', 'true').lower() == 'true'
    AI_CARD_ENHANCEMENT_ENABLED = os.environ.get('AI_CARD_ENHANCEMENT_ENABLED', 'true').lower() == 'true'
    AI_HINT_GENERATION_ENABLED = os.environ.get('AI_HINT_GENERATION_ENABLED', 'true').lower() == 'true'
    AI_TAG_SUGGESTIONS_ENABLED = os.environ.get('AI_TAG_SUGGESTIONS_ENABLED', 'false').lower() == 'true'

    # ==================== DOCUMENT UPLOAD CONFIGURATION ====================
    UPLOAD_FOLDER = os.path.join(project_root, 'uploads', 'documents')
    MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50MB max file size
    ALLOWED_DOCUMENT_EXTENSIONS = {'pdf', 'txt', 'epub', 'docx'}

    # Chat image uploads (NEW)
    CHAT_IMAGE_FOLDER = os.path.join(project_root, 'uploads', 'chat_images')
    ALLOWED_IMAGE_EXTENSIONS = {'jpg', 'jpeg', 'png', 'gif', 'webp'}
    MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10MB

    # ==================== GEMINI FILE API CONFIGURATION ====================
    GEMINI_FILE_API_ENABLED = os.environ.get('GEMINI_FILE_API_ENABLED', 'true').lower() == 'true'
    GEMINI_FILE_CACHE_DURATION = 48  # hours - Gemini's cache limit


class DevelopmentConfig(Config):
    DEBUG = True
    SQLALCHEMY_ECHO = True

    # Development-specific settings
    JSONIFY_PRETTYPRINT_REGULAR = True  # Pretty JSON in development

    # More permissive CORS in development
    CORS_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000']


class ProductionConfig(Config):
    DEBUG = False
    SQLALCHEMY_ECHO = False

    # Production security settings
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'

    # Stricter CORS in production (set via environment variable)
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', '').split(',')

    # Production JWT settings - shorter expiration
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=30)


class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    WTF_CSRF_ENABLED = False

    # Disable AI in tests
    AI_ENABLED = False


config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}
