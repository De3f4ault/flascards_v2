"""
Decorators for JWT-based authentication and authorization
Replaces Flask-Login decorators with JWT token validation
"""

from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.services import DeckService
from app.models import User


def jwt_required_with_user(f):
    """
    Decorator that verifies JWT and loads the user object
    Useful when you need the full user object, not just the ID
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()

        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'user_not_found',
                'message': 'User account not found'
            }), 404

        # Add user to kwargs so route can access it
        kwargs['current_user'] = user
        return f(*args, **kwargs)

    return decorated_function


def deck_owner_required(f):
    """
    Decorator to ensure current user owns the deck
    Returns JSON error response instead of redirect
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()

        # Get deck_id from route parameters
        deck_id = kwargs.get('deck_id') or kwargs.get('id')
        if not deck_id:
            return jsonify({
                'success': False,
                'error': 'missing_deck_id',
                'message': 'Deck ID is required'
            }), 400

        # Check if deck exists
        deck = DeckService.get_deck(deck_id)
        if not deck:
            return jsonify({
                'success': False,
                'error': 'deck_not_found',
                'message': 'Deck not found'
            }), 404

        # Check ownership
        if not DeckService.user_owns_deck(deck, user_id):
            return jsonify({
                'success': False,
                'error': 'forbidden',
                'message': 'You do not have permission to modify this deck'
            }), 403

        # Add deck to kwargs for convenience
        kwargs['deck'] = deck
        return f(*args, **kwargs)

    return decorated_function


def deck_access_required(f):
    """
    Decorator to ensure current user can access the deck (owner or public)
    Returns JSON error response instead of redirect
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()

        # Get deck_id from route parameters
        deck_id = kwargs.get('deck_id') or kwargs.get('id')
        if not deck_id:
            return jsonify({
                'success': False,
                'error': 'missing_deck_id',
                'message': 'Deck ID is required'
            }), 400

        # Check if deck exists
        deck = DeckService.get_deck(deck_id)
        if not deck:
            return jsonify({
                'success': False,
                'error': 'deck_not_found',
                'message': 'Deck not found'
            }), 404

        # Check access (owner or public deck)
        if not DeckService.user_can_access_deck(deck, user_id):
            return jsonify({
                'success': False,
                'error': 'forbidden',
                'message': 'You do not have permission to access this deck'
            }), 403

        # Add deck to kwargs for convenience
        kwargs['deck'] = deck
        return f(*args, **kwargs)

    return decorated_function


def admin_required(f):
    """
    Decorator to ensure current user is an admin
    Useful for admin-only endpoints
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()

        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'user_not_found',
                'message': 'User account not found'
            }), 404

        if not user.is_admin:
            return jsonify({
                'success': False,
                'error': 'forbidden',
                'message': 'Admin privileges required'
            }), 403

        kwargs['current_user'] = user
        return f(*args, **kwargs)

    return decorated_function


def rate_limit(max_per_minute=60):
    """
    Simple rate limiting decorator
    TODO: Implement with Redis for production
    For now, this is a placeholder
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # TODO: Implement rate limiting logic
            # For now, just pass through
            return f(*args, **kwargs)
        return decorated_function
    return decorator
