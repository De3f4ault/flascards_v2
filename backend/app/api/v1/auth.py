"""
Authentication API Routes
Handles user registration, login, profile management
"""
from flask import request, jsonify
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    jwt_required,
    get_jwt_identity,
    get_jwt
)
from datetime import timedelta

from app.api.v1 import api_v1_bp
from app.models.user import User  # IMPORT from models, don't define!
from app.services.auth_service import AuthService
from app.schemas.auth_schemas import (
    RegisterSchema,
    LoginSchema,
    UpdateProfileSchema,
    ChangePasswordSchema,
    UserResponseSchema
)
from pydantic import ValidationError


# ==================== AUTHENTICATION ENDPOINTS ====================

@api_v1_bp.route('/auth/register', methods=['POST'])
def register():
    """
    Register a new user account

    Request Body:
        {
            "username": "john_doe",
            "email": "john@example.com",
            "password": "SecurePass123!"
        }

    Returns:
        201: User created successfully with tokens
        400: Validation error or user already exists
    """
    try:
        # Validate request data
        data = RegisterSchema(**request.json)

        # Create user via service (returns tuple: user, message)
        user, message = AuthService.register_user(
            username=data.username,
            email=data.email,
            password=data.password
        )

        # Check if registration failed
        if user is None:
            return jsonify({
                'success': False,
                'error': 'registration_failed',
                'message': message
            }), 400

        # Generate JWT tokens
        access_token = create_access_token(identity=user.id)
        refresh_token = create_refresh_token(identity=user.id)

        return jsonify({
            'success': True,
            'data': {
                'user': user.to_dict(include_stats=True),
                'access_token': access_token,
                'refresh_token': refresh_token
            },
            'message': message
        }), 201

    except ValidationError as e:
        return jsonify({
            'success': False,
            'error': 'validation_error',
            'message': str(e)
        }), 400
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': 'registration_failed',
            'message': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': 'An unexpected error occurred'
        }), 500
@api_v1_bp.route('/auth/login', methods=['POST'])
def login():
    """
    Login with email and password

    Request Body:
        {
            "email": "john@example.com",
            "password": "SecurePass123!"
        }

    Returns:
        200: Login successful with tokens
        401: Invalid credentials
        400: Validation error
    """
    try:
        # Validate request data
        data = LoginSchema(**request.json)

        # Authenticate user (returns tuple: user, message)
        user, message = AuthService.authenticate_user(data.email, data.password)

        if not user:
            return jsonify({
                'success': False,
                'error': 'invalid_credentials',
                'message': message
            }), 401

        # Generate JWT tokens
        access_token = create_access_token(identity=user.id)
        refresh_token = create_refresh_token(identity=user.id)

        return jsonify({
            'success': True,
            'data': {
                'user': user.to_dict(include_stats=True),
                'access_token': access_token,
                'refresh_token': refresh_token
            },
            'message': message
        }), 200

    except ValidationError as e:
        return jsonify({
            'success': False,
            'error': 'validation_error',
            'message': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': 'An unexpected error occurred'
        }), 500

@api_v1_bp.route('/auth/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    """
    Refresh access token using refresh token

    Headers:
        Authorization: Bearer <refresh_token>

    Returns:
        200: New access token
        401: Invalid refresh token
    """
    try:
        user_id = get_jwt_identity()

        # Generate new access token
        access_token = create_access_token(identity=user_id)

        return jsonify({
            'success': True,
            'data': {
                'access_token': access_token
            },
            'message': 'Token refreshed successfully'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'token_refresh_failed',
            'message': str(e)
        }), 401


@api_v1_bp.route('/auth/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """
    Get current authenticated user's profile

    Headers:
        Authorization: Bearer <access_token>

    Returns:
        200: User profile with statistics
        401: Unauthorized
        404: User not found
    """
    try:
        user_id = get_jwt_identity()
        user = AuthService.get_user_by_id(user_id)

        if not user:
            return jsonify({
                'success': False,
                'error': 'user_not_found',
                'message': 'User not found'
            }), 404

        return jsonify({
            'success': True,
            'data': user.to_dict(include_stats=True),
            'message': 'User profile retrieved'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': str(e)
        }), 500


@api_v1_bp.route('/auth/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """
    Update user profile (username, email)

    Headers:
        Authorization: Bearer <access_token>

    Request Body:
        {
            "username": "new_username",  # optional
            "email": "new@email.com"      # optional
        }

    Returns:
        200: Profile updated successfully
        400: Validation error or duplicate username/email
        401: Unauthorized
    """
    try:
        user_id = get_jwt_identity()
        data = UpdateProfileSchema(**request.json)

        # Update profile via service
        user = AuthService.update_profile(
            user_id=user_id,
            username=data.username,
            email=data.email
        )

        return jsonify({
            'success': True,
            'data': user.to_dict(include_stats=True),
            'message': 'Profile updated successfully'
        }), 200

    except ValidationError as e:
        return jsonify({
            'success': False,
            'error': 'validation_error',
            'message': str(e)
        }), 400
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': 'update_failed',
            'message': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': str(e)
        }), 500


@api_v1_bp.route('/auth/change-password', methods=['POST'])
@jwt_required()
def change_password():
    """
    Change user password

    Headers:
        Authorization: Bearer <access_token>

    Request Body:
        {
            "current_password": "OldPass123!",
            "new_password": "NewPass456!"
        }

    Returns:
        200: Password changed successfully
        400: Validation error or incorrect current password
        401: Unauthorized
    """
    try:
        user_id = get_jwt_identity()
        data = ChangePasswordSchema(**request.json)

        # Change password via service
        success = AuthService.change_password(
            user_id=user_id,
            current_password=data.current_password,
            new_password=data.new_password
        )

        if not success:
            return jsonify({
                'success': False,
                'error': 'password_change_failed',
                'message': 'Current password is incorrect'
            }), 400

        return jsonify({
            'success': True,
            'message': 'Password changed successfully'
        }), 200

    except ValidationError as e:
        return jsonify({
            'success': False,
            'error': 'validation_error',
            'message': str(e)
        }), 400
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': 'password_change_failed',
            'message': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': str(e)
        }), 500


@api_v1_bp.route('/auth/stats', methods=['GET'])
@jwt_required()
def get_user_stats():
    """
    Get user statistics (decks, cards, study progress)

    Headers:
        Authorization: Bearer <access_token>

    Returns:
        200: User statistics
        401: Unauthorized
        404: User not found
    """
    try:
        user_id = get_jwt_identity()
        user = AuthService.get_user_by_id(user_id)

        if not user:
            return jsonify({
                'success': False,
                'error': 'user_not_found',
                'message': 'User not found'
            }), 404

        stats = {
            'total_decks': user.get_deck_count(),
            'total_cards': user.get_total_cards(),
            'ai_enabled': user.ai_enabled,
            'ai_provider': user.ai_provider,
            'account_age_days': (user.updated_at - user.created_at).days if user.created_at else 0
        }

        return jsonify({
            'success': True,
            'data': stats,
            'message': 'Statistics retrieved'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': str(e)
        }), 500


@api_v1_bp.route('/auth/toggle-ai', methods=['POST'])
@jwt_required()
def toggle_ai_features():
    """
    Enable/disable AI features for user

    Headers:
        Authorization: Bearer <access_token>

    Request Body:
        {
            "enabled": true,
            "provider": "gemini"  # optional
        }

    Returns:
        200: AI settings updated
        400: Invalid provider
        401: Unauthorized
    """
    try:
        user_id = get_jwt_identity()
        data = request.json

        enabled = data.get('enabled', True)
        provider = data.get('provider', 'gemini')

        # Validate provider
        valid_providers = ['gemini', 'openai', 'claude']
        if provider not in valid_providers:
            return jsonify({
                'success': False,
                'error': 'invalid_provider',
                'message': f'Provider must be one of: {", ".join(valid_providers)}'
            }), 400

        # Update AI settings
        user = AuthService.toggle_ai_features(user_id, enabled, provider)

        return jsonify({
            'success': True,
            'data': {
                'ai_enabled': user.ai_enabled,
                'ai_provider': user.ai_provider
            },
            'message': f'AI features {"enabled" if enabled else "disabled"}'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': str(e)
        }), 500


@api_v1_bp.route('/auth/logout', methods=['POST'])
@jwt_required()
def logout():
    """
    Logout user (client should delete tokens)

    Headers:
        Authorization: Bearer <access_token>

    Returns:
        200: Logout successful

    Note: With JWT, logout is handled client-side by deleting tokens.
          This endpoint exists for consistency and future token blacklisting.
    """
    try:
        # In a production app, you might want to:
        # 1. Add token to blacklist (Redis)
        # 2. Log the logout event
        # 3. Clear any server-side sessions

        jti = get_jwt()['jti']  # JWT ID for potential blacklisting

        return jsonify({
            'success': True,
            'message': 'Logout successful'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': str(e)
        }), 500

