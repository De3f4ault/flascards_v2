from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_login import LoginManager
from flask_wtf.csrf import CSRFProtect
from flask_jwt_extended import JWTManager
from flask_cors import CORS

# ==================== DATABASE ====================
db = SQLAlchemy()
migrate = Migrate()

# ==================== LEGACY AUTH (Keep for transition period) ====================
# Flask-Login: Used by old HTML views
# Will be gradually phased out as we migrate to JWT
login_manager = LoginManager()
login_manager.login_view = 'auth.login'
login_manager.login_message = 'Please log in to access this page.'
login_manager.login_message_category = 'info'

# ==================== CSRF PROTECTION ====================
# Note: CSRF is disabled for API routes (they use JWT instead)
# Only applies to legacy form-based views
csrf = CSRFProtect()

# ==================== JWT AUTHENTICATION (NEW) ====================
# JWT Manager for API authentication
jwt = JWTManager()

# ==================== CORS (NEW) ====================
# Cross-Origin Resource Sharing for frontend communication
cors = CORS()


# ==================== JWT CALLBACKS ====================
# These callbacks handle JWT token validation and error responses

@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    """Handle expired JWT tokens"""
    return {
        'message': 'Token has expired',
        'error': 'token_expired'
    }, 401


@jwt.invalid_token_loader
def invalid_token_callback(error):
    """Handle invalid JWT tokens"""
    return {
        'message': 'Invalid token',
        'error': 'invalid_token'
    }, 401


@jwt.unauthorized_loader
def unauthorized_callback(error):
    """Handle missing JWT tokens"""
    return {
        'message': 'Authorization required',
        'error': 'authorization_required'
    }, 401


@jwt.revoked_token_loader
def revoked_token_callback(jwt_header, jwt_payload):
    """Handle revoked JWT tokens (optional - for token blacklist)"""
    return {
        'message': 'Token has been revoked',
        'error': 'token_revoked'
    }, 401


@jwt.token_verification_failed_loader
def token_verification_failed_callback(jwt_header, jwt_payload):
    """Handle token verification failures"""
    return {
        'message': 'Token verification failed',
        'error': 'token_verification_failed'
    }, 401


# Optional: Add custom claims to JWT tokens
@jwt.additional_claims_loader
def add_claims_to_jwt(identity):
    """
    Add custom claims to JWT payload
    Can include user roles, permissions, etc.
    """
    # Example: Add user role or other metadata
    # You can customize this based on your User model
    return {
        'type': 'access'
    }


# Optional: User lookup for JWT identity
@jwt.user_lookup_loader
def user_lookup_callback(_jwt_header, jwt_data):
    """
    Load user from JWT identity
    Useful if you want to access current_user with JWT
    """
    from app.models.user import User
    identity = jwt_data['sub']
    return User.query.filter_by(id=identity).first()
