from flask import request, jsonify
from datetime import datetime
from app.api.v1 import api_v1_bp
from app.api.v1.middleware import (
    jwt_required_with_user, validate_json_request,
    handle_service_error, success_response, error_response
)
from app.services.mc_study_service import MCStudyService
from app.services import DeckService
from app.models import Deck, MCCard, MCSession, Document
from app.extensions import db


@api_v1_bp.route('/mc/decks/<int:deck_id>/cards', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_mc_cards(current_user, deck_id):
    """
    Get multiple choice cards for a deck.

    Query params:
        document_id: Filter by document source (optional)
        shuffle: Shuffle cards (true/false, default: false)

    Returns:
        200: List of MC cards
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    document_id = request.args.get('document_id', type=int)
    shuffle = request.args.get('shuffle', 'false').lower() == 'true'

    # Get cards
    if document_id:
        # Verify document belongs to user
        document = Document.query.filter_by(id=document_id, user_id=current_user.id).first()
        if not document:
            return error_response('document_not_found', 'Document not found', 404)

        cards = MCCard.query.filter_by(deck_id=deck_id, document_id=document_id).all()
    else:
        cards = MCStudyService.get_session_cards(deck_id, shuffle=shuffle)

    # Shuffle if requested
    if shuffle and not document_id:
        import random
        cards = list(cards)
        random.shuffle(cards)

    return success_response(
        data={
            'cards': [card.to_dict() for card in cards],
            'count': len(cards)
        }
    )


@api_v1_bp.route('/mc/decks/<int:deck_id>/stats', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_deck_mc_stats(current_user, deck_id):
    """
    Get MC statistics for a deck.

    Returns:
        200: Statistics
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    stats = MCStudyService.get_deck_mc_stats(deck_id)

    return success_response(data={'stats': stats})


@api_v1_bp.route('/mc/sessions', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['deck_id'])
@handle_service_error
def create_mc_session(current_user, deck_id=None):
    """
    Create a new MC study session.

    Request body:
        {
            "deck_id": 123,
            "session_title": "My Study Session",  # Optional
            "document_id": 456  # Optional, filter cards by document
        }

    Returns:
        201: Session created with card IDs
        400: No cards available
        403: User doesn't have access
        404: Deck not found
    """
    data = request.get_json()
    deck_id = data['deck_id']

    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Check for document filter
    document_id = data.get('document_id')
    document = None

    if document_id:
        document = Document.query.filter_by(id=document_id, user_id=current_user.id).first()
        if not document:
            return error_response('document_not_found', 'Document not found', 404)

        cards = MCCard.query.filter_by(deck_id=deck_id, document_id=document_id).all()

        if not cards:
            return error_response(
                'no_cards',
                f'No questions from "{document.original_filename}" found in this deck',
                400
            )

        # Shuffle cards
        import random
        cards = list(cards)
        random.shuffle(cards)
    else:
        cards = MCStudyService.get_session_cards(deck_id, shuffle=True)

    if not cards:
        return error_response(
            'no_cards',
            'This deck has no MC questions yet',
            400
        )

    # Create session title
    session_title = data.get('session_title')
    if not session_title and document_id:
        session_title = f"Questions from {document.original_filename}"

    # Create session
    mc_session = MCStudyService.create_session(
        deck_id=deck_id,
        user_id=current_user.id,
        session_title=session_title or f"MC Study - {datetime.now().strftime('%b %d, %Y')}"
    )

    return success_response(
        data={
            'session': mc_session.to_dict(),
            'card_ids': [card.id for card in cards],
            'total_questions': len(cards),
            'document_id': document_id
        },
        message='Study session created',
        status_code=201
    )


@api_v1_bp.route('/mc/sessions/<int:session_id>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_mc_session(current_user, session_id):
    """
    Get MC session details.

    Returns:
        200: Session details
        403: User doesn't own session
        404: Session not found
    """
    mc_session = MCSession.query.get(session_id)

    if not mc_session:
        return error_response('session_not_found', 'Session not found', 404)

    if mc_session.user_id != current_user.id:
        return error_response('forbidden', 'Permission denied', 403)

    summary = mc_session.get_summary_stats()

    return success_response(data={'session': summary})


@api_v1_bp.route('/mc/sessions/<int:session_id>/progress', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_session_progress(current_user, session_id):
    """
    Get current progress of an MC session.

    Returns:
        200: Progress information
        403: User doesn't own session
        404: Session not found
    """
    mc_session = MCSession.query.get(session_id)

    if not mc_session:
        return error_response('session_not_found', 'Session not found', 404)

    if mc_session.user_id != current_user.id:
        return error_response('forbidden', 'Permission denied', 403)

    progress = MCStudyService.get_session_progress(session_id)

    return success_response(data={'progress': progress})


@api_v1_bp.route('/mc/sessions/<int:session_id>/answer', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['card_id', 'selected_choice'])
@handle_service_error
def submit_mc_answer(current_user, session_id):
    """
    Submit an answer for an MC question.

    Request body:
        {
            "card_id": 123,
            "selected_choice": "B",
            "confidence_rating": 4,  # 1-5 scale (optional)
            "time_spent_seconds": 30  # Optional
        }

    Returns:
        200: Answer recorded with feedback
        400: Invalid data
        403: User doesn't own session
        404: Session or card not found
    """
    mc_session = MCSession.query.get(session_id)

    if not mc_session:
        return error_response('session_not_found', 'Session not found', 404)

    if mc_session.user_id != current_user.id:
        return error_response('forbidden', 'Permission denied', 403)

    data = request.get_json()

    # Record attempt
    result = MCStudyService.record_attempt(
        session_id=session_id,
        card_id=data['card_id'],
        user_id=current_user.id,
        selected_choice=data['selected_choice'],
        confidence_rating=data.get('confidence_rating'),
        time_spent_seconds=data.get('time_spent_seconds', 0)
    )

    if not result['success']:
        return error_response(
            'record_failed',
            result.get('error', 'Failed to record answer'),
            400
        )

    return success_response(
        data={
            'attempt_id': result['attempt_id'],
            'is_correct': result['is_correct'],
            'correct_answer': result.get('correct_answer')
        },
        message='Answer recorded'
    )


@api_v1_bp.route('/mc/attempts/<int:attempt_id>/feedback', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_attempt_feedback(current_user, attempt_id):
    """
    Get detailed feedback for an attempt.

    Returns:
        200: Feedback with explanations
        404: Attempt not found
    """
    feedback = MCStudyService.get_feedback_data(attempt_id)

    if not feedback['success']:
        return error_response(
            'feedback_not_found',
            feedback.get('error', 'Feedback not available'),
            404
        )

    return success_response(data={'feedback': feedback})


@api_v1_bp.route('/mc/sessions/<int:session_id>/complete', methods=['POST'])
@jwt_required_with_user
@handle_service_error
def complete_mc_session(current_user, session_id):
    """
    Mark an MC session as complete and get summary.

    Returns:
        200: Session completed with summary
        403: User doesn't own session
        404: Session not found
    """
    mc_session = MCSession.query.get(session_id)

    if not mc_session:
        return error_response('session_not_found', 'Session not found', 404)

    if mc_session.user_id != current_user.id:
        return error_response('forbidden', 'Permission denied', 403)

    result = MCStudyService.complete_session(session_id)

    if not result['success']:
        return error_response(
            'complete_failed',
            result.get('error', 'Failed to complete session'),
            400
        )

    return success_response(
        data={'summary': result['summary']},
        message='Session completed successfully'
    )


@api_v1_bp.route('/mc/sessions', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_mc_sessions(current_user):
    """
    Get user's MC study sessions.

    Query params:
        deck_id: Filter by deck (optional)
        limit: Maximum sessions to return (default: 50)

    Returns:
        200: List of sessions
    """
    deck_id = request.args.get('deck_id', type=int)
    limit = min(request.args.get('limit', 50, type=int), 100)

    if deck_id:
        deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
        if not deck:
            return error_response('deck_not_found', 'Deck not found', 404)

        sessions = MCStudyService.get_user_sessions(current_user.id, deck_id=deck_id)
    else:
        sessions = MCStudyService.get_user_sessions(current_user.id)

    # Limit results
    sessions = sessions[:limit]

    return success_response(
        data={
            'sessions': [session.to_dict() for session in sessions],
            'count': len(sessions)
        }
    )


@api_v1_bp.route('/mc/cards/<int:card_id>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_mc_card(current_user, card_id):
    """
    Get a specific MC card with statistics.

    Query params:
        include_answer: Include correct answer and misconceptions (true/false)

    Returns:
        200: Card details
        403: User doesn't own card's deck
        404: Card not found
    """
    card = MCCard.query.get(card_id)

    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    # Verify ownership
    deck = Deck.query.get(card.deck_id)
    if deck.user_id != current_user.id:
        return error_response('forbidden', 'Permission denied', 403)

    include_answer = request.args.get('include_answer', 'false').lower() == 'true'

    if include_answer:
        card_data = card.to_dict_with_answer()
    else:
        card_data = card.to_dict()

    return success_response(data={'card': card_data})
