"""
Flask Application Factory
Creates and configures the Flask application with JWT authentication
"""

import os
from flask import Flask, jsonify
from flask_cors import CORS
from app.config import config
from app.extensions import db, migrate, jwt, cors


def create_app(config_name=None):
    """
    Application factory pattern
    Creates and configures the Flask application

    Args:
        config_name: Configuration name ('development', 'production', or 'testing')

    Returns:
        Configured Flask application instance
    """
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')

    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # SQLite connection parameters for better concurrency
    if app.config.get('SQLALCHEMY_DATABASE_URI', '').startswith('sqlite:///'):
        app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
            'connect_args': {
                'check_same_thread': False,  # Allow multiple threads
                'timeout': 30  # 30 second timeout
            },
            'pool_pre_ping': True,    # Check connection before using
            'pool_recycle': 300,      # Recycle connections after 5 minutes
        }

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Initialize CORS
    CORS(app,
         origins=app.config['CORS_ORIGINS'],
         supports_credentials=True,
         allow_headers=['Content-Type', 'Authorization'],
         expose_headers=['Content-Type', 'Authorization'],
         methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])

    # Register blueprints
    register_blueprints(app)

    # Register error handlers
    register_error_handlers(app)

    # Register JWT handlers
    register_jwt_handlers(app)

    # Create upload directories
    create_upload_directories(app)

    # Create database tables
    with app.app_context():
        db.create_all()

    return app


def register_blueprints(app):
    """Register Flask blueprints"""
    from app.api.v1 import api_v1_bp

    # Register API v1 blueprint
    app.register_blueprint(api_v1_bp, url_prefix='/api/v1')

    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return jsonify({
            'status': 'healthy',
            'version': '1.0.0',
            'database': 'connected' if db.engine else 'disconnected'
        }), 200


def register_error_handlers(app):
    """Register global error handlers for JSON responses"""

    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({
            'success': False,
            'error': 'bad_request',
            'message': str(error) if str(error) != '400 Bad Request: The browser (or proxy) sent a request that this server could not understand.' else 'Invalid request data'
        }), 400

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({
            'success': False,
            'error': 'unauthorized',
            'message': 'Authentication required'
        }), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({
            'success': False,
            'error': 'forbidden',
            'message': 'You do not have permission to access this resource'
        }), 403

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            'success': False,
            'error': 'not_found',
            'message': 'The requested resource was not found'
        }), 404

    @app.errorhandler(405)
    def method_not_allowed(error):
        return jsonify({
            'success': False,
            'error': 'method_not_allowed',
            'message': 'The method is not allowed for this endpoint'
        }), 405

    @app.errorhandler(422)
    def unprocessable_entity(error):
        return jsonify({
            'success': False,
            'error': 'validation_error',
            'message': 'Request data validation failed'
        }), 422

    @app.errorhandler(429)
    def rate_limit_exceeded(error):
        return jsonify({
            'success': False,
            'error': 'rate_limit_exceeded',
            'message': 'Too many requests. Please try again later.'
        }), 429

    @app.errorhandler(500)
    def internal_server_error(error):
        app.logger.error(f'Internal Server Error: {str(error)}')
        return jsonify({
            'success': False,
            'error': 'internal_server_error',
            'message': 'An internal server error occurred'
        }), 500


def register_jwt_handlers(app):
    """Register JWT-specific error handlers"""

    # JWT Identity Loaders - Convert between int and string
    @jwt.user_identity_loader
    def user_identity_lookup(user_id):
        """
        Convert user ID to string for JWT storage.
        Called when create_access_token(identity=user.id) is executed.
        """
        return str(user_id)

    @jwt.user_lookup_loader
    def user_lookup_callback(_jwt_header, jwt_data):
        """
        Load user object from JWT identity.
        Called by @jwt_required decorators to get the current user.
        Converts string identity back to int for database lookup.
        """
        from app.models.user import User
        identity = jwt_data["sub"]
        return User.query.get(int(identity))

    # Error Handlers
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({
            'success': False,
            'error': 'token_expired',
            'message': 'Your token has expired. Please log in again.'
        }), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({
            'success': False,
            'error': 'invalid_token',
            'message': 'Invalid token. Please log in again.'
        }), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({
            'success': False,
            'error': 'missing_token',
            'message': 'Authentication token is missing'
        }), 401

    @jwt.revoked_token_loader
    def revoked_token_callback(jwt_header, jwt_payload):
        return jsonify({
            'success': False,
            'error': 'token_revoked',
            'message': 'Your token has been revoked. Please log in again.'
        }), 401

    @jwt.needs_fresh_token_loader
    def token_not_fresh_callback(jwt_header, jwt_payload):
        return jsonify({
            'success': False,
            'error': 'fresh_token_required',
            'message': 'A fresh token is required for this action'
        }), 401

def create_upload_directories(app):
    """Create necessary upload directories if they don't exist"""
    upload_dirs = [
        app.config['UPLOAD_FOLDER'],
        os.path.join(app.config['UPLOAD_FOLDER'], 'chat_images'),
    ]

    for directory in upload_dirs:
        os.makedirs(directory, exist_ok=True)
