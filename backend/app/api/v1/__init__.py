from flask import Blueprint

# Create API v1 blueprint
api_v1_bp = Blueprint('api_v1', __name__)

# Import routes after blueprint creation to avoid circular imports
from app.api.v1 import auth, decks, flashcards, study, documents, chat, mc

# Register all sub-routes
# (They auto-register when imported since they use @api_v1_bp.route decorators)
