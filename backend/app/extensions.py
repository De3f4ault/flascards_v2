"""
Flask Extensions
Initialize Flask extensions here to avoid circular imports
"""

from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS

# Initialize extensions
# These will be initialized with the app in app/__init__.py

# Database
db = SQLAlchemy()

# Database migrations
migrate = Migrate()

# JWT authentication
jwt = JWTManager()

# CORS (Cross-Origin Resource Sharing)
cors = CORS()


# Note: Flask-Login and CSRF have been removed
# JWT tokens are used for authentication instead
# CORS handles cross-origin requests from the Next.js frontend
