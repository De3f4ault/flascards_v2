from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.models import User


def jwt_required_with_user(fn):
    """
    Decorator that requires JWT authentication and loads the user.
    Provides both user_id and user object to the route function.

    Usage:
        @api_v1_bp.route('/endpoint')
        @jwt_required_with_user
        def my_endpoint(current_user):
            # current_user is the User object
            return jsonify({'user': current_user.username})
    """
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()

        user = User.query.get(user_id)
        if not user:
            return jsonify({
                'error': 'user_not_found',
                'message': 'User account not found'
            }), 404

        # Pass user as the first argument to the route function
        return fn(current_user=user, *args, **kwargs)

    return wrapper


def paginate_response(query, page=1, per_page=20, max_per_page=100):
    """
    Paginate a SQLAlchemy query and return standardized response.

    Args:
        query: SQLAlchemy query object
        page: Page number (1-indexed)
        per_page: Items per page
        max_per_page: Maximum allowed items per page

    Returns:
        dict: Pagination metadata and items
    """
    # Enforce maximum per_page
    per_page = min(per_page, max_per_page)

    # Execute pagination
    pagination = query.paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )

    return {
        'items': pagination.items,
        'pagination': {
            'page': pagination.page,
            'per_page': pagination.per_page,
            'total_items': pagination.total,
            'total_pages': pagination.pages,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev,
            'next_page': pagination.next_num if pagination.has_next else None,
            'prev_page': pagination.prev_num if pagination.has_prev else None
        }
    }


def validate_json_request(required_fields=None):
    """
    Decorator to validate JSON request data.

    Usage:
        @api_v1_bp.route('/endpoint', methods=['POST'])
        @validate_json_request(required_fields=['username', 'email'])
        def my_endpoint():
            data = request.get_json()
            # data is guaranteed to have username and email
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            from flask import request

            # Check if request has JSON content
            if not request.is_json:
                return jsonify({
                    'error': 'invalid_content_type',
                    'message': 'Content-Type must be application/json'
                }), 400

            data = request.get_json()

            # Check if JSON is empty
            if data is None:
                return jsonify({
                    'error': 'empty_request',
                    'message': 'Request body cannot be empty'
                }), 400

            # Validate required fields
            if required_fields:
                missing_fields = [field for field in required_fields if field not in data]
                if missing_fields:
                    return jsonify({
                        'error': 'missing_fields',
                        'message': f'Missing required fields: {", ".join(missing_fields)}',
                        'missing_fields': missing_fields
                    }), 400

            return fn(*args, **kwargs)

        return wrapper
    return decorator


def handle_service_error(fn):
    """
    Decorator to handle common service errors and return appropriate API responses.

    Usage:
        @api_v1_bp.route('/endpoint')
        @handle_service_error
        def my_endpoint():
            # Any exceptions will be caught and formatted as JSON errors
    """
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            return fn(*args, **kwargs)
        except ValueError as e:
            # Validation errors
            return jsonify({
                'error': 'validation_error',
                'message': str(e)
            }), 400
        except PermissionError as e:
            # Authorization errors
            return jsonify({
                'error': 'forbidden',
                'message': str(e)
            }), 403
        except FileNotFoundError as e:
            # Resource not found errors
            return jsonify({
                'error': 'not_found',
                'message': str(e)
            }), 404
        except Exception as e:
            # Generic server errors
            from app.extensions import db
            db.session.rollback()

            # TEMPORARY: Show full traceback for debugging
            import traceback
            print("=" * 80)
            print("FULL ERROR TRACEBACK:")
            print("=" * 80)
            traceback.print_exc()
            print("=" * 80)

            return jsonify({
                'error': 'internal_server_error',
                'message': f'Error: {str(e)}'  # Show error message in response
            }), 500

    return wrapper
def success_response(data=None, message=None, status_code=200):
    """
    Create a standardized success response.

    Args:
        data: Response data (dict, list, or None)
        message: Optional success message
        status_code: HTTP status code (default: 200)

    Returns:
        tuple: (json_response, status_code)
    """
    response = {'success': True}

    if message:
        response['message'] = message

    if data is not None:
        response['data'] = data

    return jsonify(response), status_code


def error_response(error_code, message, status_code=400, **kwargs):
    """
    Create a standardized error response.

    Args:
        error_code: Short error code (e.g., 'invalid_credentials')
        message: Human-readable error message
        status_code: HTTP status code (default: 400)
        **kwargs: Additional error details

    Returns:
        tuple: (json_response, status_code)
    """
    response = {
        'success': False,
        'error': error_code,
        'message': message
    }

    # Add any additional error details
    response.update(kwargs)

    return jsonify(response), status_code
