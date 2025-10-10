from flask import request, jsonify
from werkzeug.utils import secure_filename
from app.api.v1 import api_v1_bp
from app.api.v1.middleware import (
    jwt_required_with_user, validate_json_request,
    handle_service_error, success_response, error_response
)
from app.services.document_service import DocumentService
from app.services.gemini_file_service import GeminiFileService
from app.services.document_qa_service import DocumentQAService
from app.models import Document, Deck
from app.extensions import db


@api_v1_bp.route('/documents', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_documents(current_user):
    """
    Get user's document library.

    Query params:
        sort_by: Sort field (upload_date/filename/file_size)
        order: Sort order (asc/desc)
        file_type: Filter by type (pdf/txt/epub/docx/all)

    Returns:
        200: List of documents with storage stats
    """
    sort_by = request.args.get('sort_by', 'upload_date')
    order = request.args.get('order', 'desc')
    file_type = request.args.get('file_type', 'all')

    # Get documents
    documents = DocumentService.get_user_documents(
        current_user.id,
        order_by=sort_by,
        ascending=(order == 'asc')
    )

    # Filter by file type if specified
    if file_type != 'all':
        documents = [doc for doc in documents if doc.file_type == file_type]

    # Get storage stats
    storage_stats = DocumentService.get_user_storage_usage(current_user.id)

    # Get question counts for each document
    doc_data = []
    for doc in documents:
        doc_dict = doc.to_dict()

        # Add question count
        questions = DocumentQAService.get_document_questions(doc.id, current_user.id)
        doc_dict['questions_count'] = len(questions) if questions else 0

        doc_data.append(doc_dict)

    return success_response(
        data={
            'documents': doc_data,
            'storage_stats': storage_stats
        }
    )


@api_v1_bp.route('/documents/<int:document_id>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_document(current_user, document_id):
    """
    Get detailed information about a specific document.

    Returns:
        200: Document details with statistics
        404: Document not found
    """
    document = DocumentService.get_document(document_id, current_user.id)

    if not document:
        return error_response('document_not_found', 'Document not found', 404)

    # Get document statistics
    stats = DocumentService.get_document_stats(document_id)

    # Get generated questions count
    questions = DocumentQAService.get_document_questions(document_id, current_user.id)
    stats['questions_count'] = len(questions) if questions else 0

    # Build response
    doc_data = document.to_dict()
    doc_data['statistics'] = stats

    return success_response(data={'document': doc_data})


@api_v1_bp.route('/documents/upload', methods=['POST'])
@jwt_required_with_user
@handle_service_error
def upload_document(current_user):
    """
    Upload a new document.

    Form data (multipart/form-data):
        file: Document file (required)
        title: Custom title (optional, uses filename if not provided)

    Returns:
        201: Document uploaded successfully
        400: Invalid file or validation error
    """
    # Check if file is present
    if 'file' not in request.files:
        return error_response(
            'no_file',
            'No file provided',
            400
        )

    file = request.files['file']

    # Check if filename is empty
    if file.filename == '':
        return error_response(
            'empty_filename',
            'No file selected',
            400
        )

    # Get custom title if provided
    custom_title = request.form.get('title', '').strip() or None

    try:
        # Create document (saves locally and uploads to Gemini)
        document = DocumentService.create_document(
            user_id=current_user.id,
            file=file,
            original_filename=custom_title or file.filename
        )

        if not document:
            return error_response(
                'upload_failed',
                'Failed to upload document',
                500
            )

        # Determine message based on processing status
        if document.processing_status == 'ready':
            message = f'Document "{document.original_filename}" uploaded successfully'
        elif document.processing_status == 'error':
            message = f'Document uploaded but processing failed: {document.error_message}'
        else:
            message = f'Document "{document.original_filename}" uploaded and processing'

        return success_response(
            data={'document': document.to_dict()},
            message=message,
            status_code=201
        )

    except ValueError as e:
        return error_response('validation_error', str(e), 400)
    except Exception as e:
        return error_response('upload_error', f'Upload failed: {str(e)}', 500)


@api_v1_bp.route('/documents/<int:document_id>', methods=['DELETE'])
@jwt_required_with_user
@handle_service_error
def delete_document(current_user, document_id):
    """
    Delete a document.

    Returns:
        200: Document deleted successfully
        404: Document not found
    """
    document = DocumentService.get_document(document_id, current_user.id)

    if not document:
        return error_response('document_not_found', 'Document not found', 404)

    filename = document.original_filename

    if DocumentService.delete_document(document_id, current_user.id):
        return success_response(
            message=f'Document "{filename}" deleted successfully'
        )
    else:
        return error_response(
            'delete_failed',
            'Failed to delete document',
            500
        )


@api_v1_bp.route('/documents/<int:document_id>/refresh-cache', methods=['POST'])
@jwt_required_with_user
@handle_service_error
def refresh_document_cache(current_user, document_id):
    """
    Refresh Gemini cache for a document.

    Returns:
        200: Cache refreshed successfully
        404: Document not found
        500: Failed to refresh cache
    """
    document = DocumentService.get_document(document_id, current_user.id)

    if not document:
        return error_response('document_not_found', 'Document not found', 404)

    try:
        gemini_service = GeminiFileService()
        success = gemini_service.refresh_expired_file(document)

        if success:
            # FIX: Return the full document object so the frontend can update its list/view state
            return success_response(
                data={'document': document.to_dict()},
                message='Cache refreshed successfully'
            )
        else:
            return error_response(
                'refresh_failed',
                document.error_message or 'Failed to refresh cache',
                500
            )

    except Exception as e:
        return error_response('refresh_error', str(e), 500)


@api_v1_bp.route('/documents/<int:document_id>/status', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_document_status(current_user, document_id):
    """
    Get document processing status (for polling).

    Returns:
        200: Current status
        404: Document not found
    """
    document = Document.query.filter_by(id=document_id, user_id=current_user.id).first()

    if not document:
        return error_response('document_not_found', 'Document not found', 404)

    # FIX: Wrap the status data in a dictionary, assuming success_response 
    # either uses the whole data dict, or expects a single wrapper key.
    return success_response(
        data={
            'status_info': {
                'status': document.processing_status,
                'error': document.error_message,
                'gemini_ready': document.gemini_file_uri is not None,
                'cache_expired': document.is_gemini_cache_expired()
            }
        }
    )


# ==================== QUESTION GENERATION ====================

@api_v1_bp.route('/documents/<int:document_id>/generate-questions', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['deck_id', 'count'])
@handle_service_error
def generate_questions(current_user, document_id):
    """
    Generate multiple choice questions from a document.

    Request body:
        {
            "deck_id": 123,
            "count": 10,
            "difficulty": "medium",  # easy/medium/hard
            "topics": "Optional specific topics"
        }

    Returns:
        201: Questions generated successfully
        400: Validation error
        404: Document not found
    """
    document = DocumentService.get_document(document_id, current_user.id)

    if not document:
        return error_response('document_not_found', 'Document not found', 404)

    # Validate document is ready
    if document.processing_status != 'ready':
        return error_response(
            'document_not_ready',
            'Document is not ready for question generation',
            400
        )

    if document.is_gemini_cache_expired():
        return error_response(
            'cache_expired',
            'Document cache has expired. Please refresh the cache first.',
            400
        )

    data = request.get_json()

    # Validate deck ownership
    deck = Deck.query.filter_by(id=data['deck_id'], user_id=current_user.id).first()
    if not deck:
        return error_response('invalid_deck', 'Invalid deck selected', 400)

    # Validate count
    count = data['count']
    if count < 1 or count > 50:
        return error_response(
            'invalid_count',
            'Question count must be between 1 and 50',
            400
        )

    try:
        # Generate questions
        result = DocumentQAService.generate_questions_from_document(
            document_id=document_id,
            deck_id=data['deck_id'],
            user_id=current_user.id,
            count=count,
            difficulty=data.get('difficulty', 'medium'),
            topics=data.get('topics')
        )

        if not result['success']:
            return error_response(
                'generation_failed',
                result.get('error', 'Failed to generate questions'),
                500
            )

        # Save questions to database
        save_result = DocumentQAService.save_questions(result['questions'])

        if not save_result['success']:
            return error_response(
                'save_failed',
                f"Questions generated but failed to save: {save_result['error']}",
                500
            )

        return success_response(
            data={
                'saved_count': save_result['saved_count'],
                'deck_id': data['deck_id']
            },
            message=f"Successfully generated {save_result['saved_count']} questions",
            status_code=201
        )

    except Exception as e:
        return error_response('generation_error', str(e), 500)


@api_v1_bp.route('/documents/<int:document_id>/questions', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_document_questions(current_user, document_id):
    """
    Get all questions generated from a document.

    Query params:
        group_by_deck: Group questions by deck (true/false)

    Returns:
        200: List of questions
        404: Document not found
    """
    document = DocumentService.get_document(document_id, current_user.id)

    if not document:
        return error_response('document_not_found', 'Document not found', 404)

    # Get all questions for this document
    questions = DocumentQAService.get_document_questions(document_id, current_user.id)

    if questions is None:
        return error_response('unable_to_load', 'Unable to load questions', 500)

    group_by_deck = request.args.get('group_by_deck', 'false').lower() == 'true'

    if group_by_deck:
        # Group questions by deck
        questions_by_deck = {}
        for question in questions:
            deck_name = question.deck.name if question.deck else 'Unknown Deck'
            if deck_name not in questions_by_deck:
                questions_by_deck[deck_name] = {
                    'deck_id': question.deck_id,
                    'deck_name': deck_name,
                    'questions': []
                }

            questions_by_deck[deck_name]['questions'].append({
                'id': question.id,
                'question_text': question.question_text,
                'difficulty': question.difficulty if hasattr(question, 'difficulty') else None,
                'created_at': question.created_at.isoformat() if hasattr(question, 'created_at') else None
            })

        return success_response(
            data={
                'total_questions': len(questions),
                'by_deck': list(questions_by_deck.values())
            }
        )
    else:
        # Flat list
        questions_data = [
            {
                'id': q.id,
                'question_text': q.question_text,
                'deck_id': q.deck_id,
                'deck_name': q.deck.name if q.deck else None,
                'difficulty': q.difficulty if hasattr(q, 'difficulty') else None,
                'created_at': q.created_at.isoformat() if hasattr(q, 'created_at') else None
            }
            for q in questions
        ]

        return success_response(
            data={
                'questions': questions_data,
                'count': len(questions_data)
            }
        )


@api_v1_bp.route('/documents/storage', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_storage_stats(current_user):
    """
    Get user's storage usage statistics.

    Returns:
        200: Storage statistics
    """
    stats = DocumentService.get_user_storage_usage(current_user.id)

    return success_response(data={'storage': stats})


# Add this to the END of your backend/app/api/v1/documents.py file

@api_v1_bp.route('/documents/debug/sdk-info', methods=['GET'])
@jwt_required_with_user
def get_sdk_info(current_user):
    """Debug endpoint to check SDK versions"""
    import sys
    
    info = {
        'python_version': sys.version,
        'python_executable': sys.executable,
    }
    
    # Check old SDK
    try:
        import google.generativeai as genai
        info['old_sdk'] = {
            'installed': True,
            'version': genai.__version__,
            'has_upload_file': hasattr(genai, 'upload_file'),
            'location': genai.__file__
        }
    except ImportError as e:
        info['old_sdk'] = {'installed': False, 'error': str(e)}
    except Exception as e:
        info['old_sdk'] = {'installed': False, 'error': str(e)}
    
    # Check new SDK
    try:
        from google import genai as new_genai
        info['new_sdk'] = {
            'installed': True,
            'has_client': hasattr(new_genai, 'Client')
        }
    except ImportError:
        info['new_sdk'] = {'installed': False}
    except Exception as e:
        info['new_sdk'] = {'installed': False, 'error': str(e)}
    
    # Check GeminiFileService
    try:
        from app.services.gemini_file_service import GeminiFileService
        service = GeminiFileService()
        info['gemini_service'] = {
            'sdk_type': service.sdk_type,
            'initialized': True
        }
    except Exception as e:
        info['gemini_service'] = {'initialized': False, 'error': str(e)}
    
    return success_response(data=info)
