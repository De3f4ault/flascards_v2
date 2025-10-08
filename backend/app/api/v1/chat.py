from flask import request, jsonify
from app.api.v1 import api_v1_bp
from app.api.v1.middleware import (
    jwt_required_with_user, validate_json_request,
    handle_service_error, success_response, error_response
)
from app.services.chat_service import ChatService
from app.services.document_service import DocumentService
from app.models.chat_session import ChatSession
from app.extensions import db


@api_v1_bp.route('/chat/sessions', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_chat_sessions(current_user):
    """
    Get user's chat sessions.

    Query params:
        limit: Maximum sessions to return (default: 50)

    Returns:
        200: List of chat sessions with stats
    """
    limit = min(request.args.get('limit', 50, type=int), 100)

    sessions = ChatService.get_user_sessions(current_user.id, limit=limit)
    stats = ChatService.get_session_stats(current_user.id)

    return success_response(
        data={
            'sessions': [session.get_conversation_summary() for session in sessions],
            'stats': stats
        }
    )


@api_v1_bp.route('/chat/sessions', methods=['POST'])
@jwt_required_with_user
@validate_json_request()
@handle_service_error
def create_chat_session(current_user):
    """
    Create a new chat session.

    Request body:
        {
            "title": "My Chat",  # Optional, defaults to "New Chat"
            "document_id": 123   # Optional, attach document for context
        }

    Returns:
        201: Session created successfully
    """
    data = request.get_json()

    title = data.get('title', 'New Chat')
    document_id = data.get('document_id')

    # Validate document ownership if provided
    if document_id:
        document = DocumentService.get_document(document_id, current_user.id)
        if not document:
            return error_response('invalid_document', 'Document not found', 400)

    # Create session
    session = ChatService.create_session(
        user_id=current_user.id,
        title=title,
        document_id=document_id
    )

    return success_response(
        data={'session': session.to_dict()},
        message='Chat session created',
        status_code=201
    )


@api_v1_bp.route('/chat/sessions/<int:session_id>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_chat_session(current_user, session_id):
    """
    Get detailed information about a chat session.

    Returns:
        200: Session details
        404: Session not found
    """
    session = ChatService.get_session(session_id, current_user.id)

    if not session:
        return error_response('session_not_found', 'Chat session not found', 404)

    return success_response(
        data={'session': session.get_conversation_summary()}
    )


@api_v1_bp.route('/chat/sessions/<int:session_id>', methods=['PUT'])
@jwt_required_with_user
@validate_json_request()
@handle_service_error
def update_chat_session(current_user, session_id):
    """
    Update chat session (rename).

    Request body:
        {
            "title": "Updated Title"
        }

    Returns:
        200: Session updated
        404: Session not found
    """
    data = request.get_json()

    if 'title' not in data:
        return error_response('missing_title', 'Title is required', 400)

    result = ChatService.rename_session(session_id, data['title'], current_user.id)

    if not result['success']:
        return error_response('update_failed', result.get('error', 'Failed to update session'), 400)

    return success_response(
        data={'session': ChatSession.query.get(session_id).to_dict()},
        message='Session updated successfully'
    )


@api_v1_bp.route('/chat/sessions/<int:session_id>', methods=['DELETE'])
@jwt_required_with_user
@handle_service_error
def delete_chat_session(current_user, session_id):
    """
    Delete a chat session.

    Returns:
        200: Session deleted
        404: Session not found
    """
    result = ChatService.delete_session(session_id, current_user.id)

    if not result['success']:
        return error_response('delete_failed', result.get('error', 'Failed to delete session'), 400)

    return success_response(message='Chat session deleted successfully')


@api_v1_bp.route('/chat/sessions/<int:session_id>/messages', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_session_messages(current_user, session_id):
    """
    Get messages from a chat session.

    Query params:
        limit: Maximum messages (default: 100)
        offset: Offset for pagination (default: 0)

    Returns:
        200: List of messages
        404: Session not found
    """
    limit = min(request.args.get('limit', 100, type=int), 500)
    offset = request.args.get('offset', 0, type=int)

    messages = ChatService.get_session_messages(
        session_id,
        current_user.id,
        limit=limit,
        offset=offset
    )

    if messages is None:
        return error_response('session_not_found', 'Chat session not found', 404)

    return success_response(
        data={
            'messages': messages,
            'count': len(messages)
        }
    )


@api_v1_bp.route('/chat/sessions/<int:session_id>/messages', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['message'])
@handle_service_error
def send_chat_message(current_user, session_id):
    """
    Send a message and get AI response.

    Request body:
        {
            "message": "Your question here",
            "image_path": "optional/path/to/image"  # Optional
        }

    Returns:
        200: User message and AI response
        400: Invalid message
        404: Session not found
    """
    data = request.get_json()

    message = data['message'].strip()
    image_path = data.get('image_path')

    if not message:
        return error_response('empty_message', 'Message cannot be empty', 400)

    # Send message and get response
    result = ChatService.send_message(
        session_id,
        message,
        current_user.id,
        image_path=image_path
    )

    if not result['success']:
        return error_response(
            'send_failed',
            result.get('error', 'Failed to send message'),
            500
        )

    return success_response(
        data={
            'user_message': result['user_message'],
            'assistant_message': result['assistant_message']
        }
    )


@api_v1_bp.route('/chat/sessions/<int:session_id>/attach-document', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['document_id'])
@handle_service_error
def attach_document_to_chat(current_user, session_id):
    """
    Attach a document to chat session for context-aware conversations.

    Request body:
        {
            "document_id": 123
        }

    Returns:
        200: Document attached
        400: Invalid document
        404: Session not found
    """
    data = request.get_json()
    document_id = data['document_id']

    result = ChatService.attach_document_to_session(
        session_id,
        document_id,
        current_user.id
    )

    if not result['success']:
        return error_response(
            'attach_failed',
            result.get('error', 'Failed to attach document'),
            400
        )

    return success_response(message=result['message'])


@api_v1_bp.route('/chat/sessions/<int:session_id>/detach-document', methods=['POST'])
@jwt_required_with_user
@handle_service_error
def detach_document_from_chat(current_user, session_id):
    """
    Remove document attachment from chat session.

    Returns:
        200: Document detached
        404: Session not found
    """
    result = ChatService.detach_document_from_session(session_id, current_user.id)

    if not result['success']:
        return error_response(
            'detach_failed',
            result.get('error', 'Failed to detach document'),
            400
        )

    return success_response(message=result['message'])


@api_v1_bp.route('/chat/stats', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_chat_stats(current_user):
    """
    Get user's chat statistics.

    Returns:
        200: Chat usage statistics
    """
    stats = ChatService.get_session_stats(current_user.id)

    return success_response(data={'stats': stats})


@api_v1_bp.route('/chat/sessions/<int:session_id>/upload-image', methods=['POST'])
@jwt_required_with_user
@handle_service_error
def upload_chat_image(current_user, session_id):
    """
    Upload an image for chat message.

    Form data (multipart/form-data):
        image: Image file

    Returns:
        200: Image uploaded successfully
        400: Invalid image
        404: Session not found
    """
    # Verify session access
    session = ChatService.get_session(session_id, current_user.id)
    if not session:
        return error_response('session_not_found', 'Session not found or access denied', 404)

    # Check if image file is present
    if 'image' not in request.files:
        return error_response('no_image', 'No image file provided', 400)

    file = request.files['image']

    if file.filename == '':
        return error_response('empty_filename', 'No file selected', 400)

    # Import the save function from views
    from app.views.chat import save_chat_image

    # Save image
    image_path = save_chat_image(file, current_user.id)

    if not image_path:
        return error_response(
            'upload_failed',
            'Invalid image file. Allowed: PNG, JPG, JPEG, GIF, WebP, HEIC (max 10MB)',
            400
        )

    return success_response(
        data={
            'image_path': image_path,
            'preview_url': f'/uploads/{image_path}'  # Adjust based on your static files setup
        },
        message='Image uploaded successfully'
    )
