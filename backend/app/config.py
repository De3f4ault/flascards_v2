"""
Application Configuration
Defines configuration classes for different environments
"""

import os
from datetime import timedelta
from dotenv import load_dotenv

basedir = os.path.abspath(os.path.dirname(__file__))

# Load .env from project root (one level up from app/)
project_root = os.path.dirname(basedir)
load_dotenv(os.path.join(project_root, '.env'))


class Config:
    """Base configuration class"""

    # Flask Configuration
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'

    # Database Configuration
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(basedir, 'flashcards.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # JWT Configuration
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or SECRET_KEY
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=int(os.environ.get('JWT_ACCESS_TOKEN_HOURS', '1')))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=int(os.environ.get('JWT_REFRESH_TOKEN_DAYS', '30')))
    JWT_TOKEN_LOCATION = ['headers']
    JWT_HEADER_NAME = 'Authorization'
    JWT_HEADER_TYPE = 'Bearer'

    # CORS Configuration
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000').split(',')
    CORS_SUPPORTS_CREDENTIALS = True

    # Pagination
    CARDS_PER_PAGE = int(os.environ.get('CARDS_PER_PAGE', '20'))
    DECKS_PER_PAGE = int(os.environ.get('DECKS_PER_PAGE', '12'))

    # AI Configuration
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

    # Document Upload Configuration
    UPLOAD_FOLDER = os.path.join(project_root, 'uploads', 'documents')
    MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50MB max file size
    ALLOWED_DOCUMENT_EXTENSIONS = {'pdf', 'txt', 'epub', 'docx'}

    # Gemini File API Configuration
    GEMINI_FILE_API_ENABLED = os.environ.get('GEMINI_FILE_API_ENABLED', 'true').lower() == 'true'
    GEMINI_FILE_CACHE_DURATION = int(os.environ.get('GEMINI_FILE_CACHE_DURATION', '48'))  # hours

    # Session Configuration (for API rate limiting, not user sessions)
    PERMANENT_SESSION_LIFETIME = timedelta(days=7)
    SESSION_COOKIE_SECURE = False  # Set to True in production with HTTPS
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'

    # Rate Limiting (for future implementation)
    RATELIMIT_ENABLED = os.environ.get('RATELIMIT_ENABLED', 'false').lower() == 'true'
    RATELIMIT_STORAGE_URL = os.environ.get('RATELIMIT_STORAGE_URL', 'memory://')

    # Logging Configuration
    LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO')
    LOG_FILE = os.path.join(project_root, 'logs', 'app.log')


class DevelopmentConfig(Config):
    """Development environment configuration"""
    DEBUG = True
    TESTING = False
    SQLALCHEMY_ECHO = True  # Log SQL queries

    # More permissive CORS for development
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000,http://localhost:3001').split(',')

    # Longer token expiration for development convenience
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)


class ProductionConfig(Config):
    """Production environment configuration"""
    DEBUG = False
    TESTING = False
    SQLALCHEMY_ECHO = False

    # Stricter settings for production
    SESSION_COOKIE_SECURE = True  # Require HTTPS
    JWT_COOKIE_CSRF_PROTECT = True

    # Must set these in production environment
    if not os.environ.get('SECRET_KEY'):
        raise ValueError("SECRET_KEY must be set in production!")
    if not os.environ.get('JWT_SECRET_KEY'):
        raise ValueError("JWT_SECRET_KEY must be set in production!")
    if not os.environ.get('DATABASE_URL'):
        raise ValueError("DATABASE_URL must be set in production!")


class TestingConfig(Config):
    """Testing environment configuration"""
    TESTING = True
    DEBUG = True
    SQLALCHEMY_ECHO = False

    # Use in-memory database for tests
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'

    # Disable CSRF for testing
    WTF_CSRF_ENABLED = False

    # Fast token expiration for testing
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=15)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=1)


# Configuration dictionary
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}


def get_config(config_name=None):
    """
    Get configuration object by name

    Args:
        config_name: Configuration name ('development', 'production', 'testing')

    Returns:
        Configuration class
    """
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')

    return config.get(config_name, DevelopmentConfig)
