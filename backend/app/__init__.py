import os
from flask import Flask, jsonify
from flask_wtf.csrf import generate_csrf
from app.config import config
from app.extensions import db, migrate, login_manager, csrf, jwt, cors
from app.routes import register_routes
from app.utils.helpers import (
    format_datetime, time_ago, truncate_text,
    get_difficulty_badge_class, get_accuracy_badge_class,
    pluralize, get_study_recommendation
)


def create_app(config_name=None):
    """Application factory pattern"""
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')

    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # Add SQLite connection parameters to handle concurrency better
    if app.config.get('SQLALCHEMY_DATABASE_URI', '').startswith('sqlite:///'):
        app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
            'connect_args': {
                'check_same_thread': False,  # Allow multiple threads
                'timeout': 30  # 30 second timeout instead of default 5
            },
            'pool_pre_ping': True,    # Check connection before using
            'pool_recycle': 300,      # Recycle connections after 5 minutes
        }

    # ==================== INITIALIZE EXTENSIONS ====================
    db.init_app(app)
    migrate.init_app(app, db)

    # Legacy authentication (Flask-Login for old views)
    login_manager.init_app(app)

    # CSRF protection (exempt API routes)
    csrf.init_app(app)

    # NEW: JWT authentication for API
    jwt.init_app(app)

    # NEW: CORS for frontend communication
    cors.init_app(app,
                  origins=app.config['CORS_ORIGINS'],
                  supports_credentials=app.config['CORS_SUPPORTS_CREDENTIALS'],
                  allow_headers=app.config['CORS_ALLOW_HEADERS'],
                  methods=app.config['CORS_METHODS'])

    # ==================== CSRF CONFIGURATION ====================
    # Make csrf_token() function available in all templates
    @app.context_processor
    def inject_csrf_token():
        return dict(csrf_token=generate_csrf)

    # Exempt existing JSON endpoints from CSRF (legacy)
    csrf.exempt('chat.send_message')
    csrf.exempt('documents.delete')

    # NEW: Exempt all API routes from CSRF (they use JWT instead)
    @app.before_request
    def exempt_api_from_csrf():
        from flask import request
        if request.path.startswith('/api/'):
            # Disable CSRF for API routes
            csrf._exempt_views.add(request.endpoint)

    # ==================== REGISTER BLUEPRINTS ====================
    # Register legacy view routes (for backward compatibility during migration)
    register_routes(app)

    # NEW: Register API blueprints
    register_api_routes(app)

    # ==================== REGISTER HELPERS ====================
    register_template_helpers(app)

    # NEW: Register API error handlers
    register_api_error_handlers(app)

    # ==================== USER LOADER ====================
    # User loader for Flask-Login (legacy views)
    @login_manager.user_loader
    def load_user(user_id):
        from app.models import User
        return User.query.get(int(user_id))

    # ==================== DATABASE INITIALIZATION ====================
    with app.app_context():
        db.create_all()

    return app


def register_api_routes(app):
    """Register API v1 blueprints"""
    from app.api.v1 import api_v1_bp

    # Register API v1 blueprint with prefix
    app.register_blueprint(api_v1_bp, url_prefix=app.config['API_PREFIX'])

    # Optional: API health check endpoint
    @app.route('/api/health')
    def api_health():
        return jsonify({
            'status': 'healthy',
            'version': app.config['API_VERSION'],
            'database': 'connected' if db.engine.url else 'not configured'
        })


def register_api_error_handlers(app):
    """Register API-specific error handlers"""

    @app.errorhandler(400)
    def bad_request(error):
        if should_return_json():
            return jsonify({
                'error': 'bad_request',
                'message': str(error)
            }), 400
        # Fall back to HTML error page for legacy views
        return error

    @app.errorhandler(401)
    def unauthorized(error):
        if should_return_json():
            return jsonify({
                'error': 'unauthorized',
                'message': 'Authentication required'
            }), 401
        return error

    @app.errorhandler(403)
    def forbidden(error):
        if should_return_json():
            return jsonify({
                'error': 'forbidden',
                'message': 'You do not have permission to access this resource'
            }), 403
        return error

    @app.errorhandler(404)
    def not_found(error):
        if should_return_json():
            return jsonify({
                'error': 'not_found',
                'message': 'Resource not found'
            }), 404
        return error

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        if should_return_json():
            return jsonify({
                'error': 'internal_server_error',
                'message': 'An unexpected error occurred'
            }), 500
        return error


def should_return_json():
    """Check if the request expects JSON response"""
    from flask import request
    # Return JSON for API routes or if client accepts JSON
    return (request.path.startswith('/api/') or
            request.accept_mimetypes.best_match(['application/json', 'text/html']) == 'application/json')


def register_template_helpers(app):
    """Register template filters and global functions"""
    # Template filters
    @app.template_filter('datetime')
    def datetime_filter(dt, format='%B %d, %Y at %I:%M %p'):
        return format_datetime(dt, format)

    @app.template_filter('timeago')
    def timeago_filter(dt):
        return time_ago(dt)

    @app.template_filter('truncate')
    def truncate_filter(text, length=50, suffix='...'):
        return truncate_text(text, length, suffix)

    @app.template_filter('pluralize')
    def pluralize_filter(count, singular, plural=None):
        return pluralize(count, singular, plural)

    # Template globals
    @app.template_global()
    def difficulty_badge_class(difficulty):
        return get_difficulty_badge_class(difficulty)

    @app.template_global()
    def accuracy_badge_class(accuracy):
        return get_accuracy_badge_class(accuracy)

    @app.template_global()
    def study_recommendation(stats):
        return get_study_recommendation(stats)

    @app.template_global()
    def difficulty_label(difficulty):
        labels = {
            1: 'Very Easy',
            2: 'Easy',
            3: 'Medium',
            4: 'Hard',
            5: 'Very Hard'
        }
        return labels.get(difficulty, 'Unknown')
