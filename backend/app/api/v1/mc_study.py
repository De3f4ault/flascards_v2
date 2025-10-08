"""
Multiple Choice Study API
Handles MC study sessions, answer submission, and progress tracking
"""

from flask import request, jsonify
from app.api.v1 import api_v1_bp
from app.api.v1.middleware import (
    jwt_required_with_user,
    validate_json_request,
    handle_service_error,
    success_response,
    error_response
)
from app.services.mc_study_service import MCStudyService
from app.models import Deck, MCSession, MCAttempt
from app.extensions import db


@api_v1_bp.route('/mc/study/start', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['deck_id'])
@handle_service_error
def start_mc_session(current_user):
    """
    Start a new MC study session.

    Request body:
        {
            "deck_id": 1,
            "session_title": "Morning Practice" (optional)
        }

    Returns:
        201: Session created successfully
        403: User doesn't own deck
        404: Deck not found
    """
    data = request.get_json()
    deck_id = data['deck_id']
    session_title = data.get('session_title')

    # Validate deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to study it',
            404
        )

    # Check if deck has MC cards
    if deck.get_mc_card_count() == 0:
        return error_response(
            'no_cards',
            'This deck has no multiple choice cards',
            400
        )

    # Create session
    session = MCStudyService.create_session(
        deck_id=deck_id,
        user_id=current_user.id,
        session_title=session_title
    )

    # Get cards for the session
    cards = MCStudyService.get_session_cards(deck_id, shuffle=True)

    return success_response(
        data={
            'session': session.to_dict(),
            'total_cards': len(cards),
            'deck_name': deck.name
        },
        message='Study session started',
        status_code=201
    )


@api_v1_bp.route('/mc/study/sessions/<int:session_id>/cards', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_session_cards(current_user, session_id):
    """
    Get all cards for a study session (without answers).

    Query params:
        shuffle: Whether to randomize order (default: true)

    Returns:
        200: List of cards
        403: User doesn't own session
        404: Session not found
    """
    session = MCSession.query.filter_by(id=session_id, user_id=current_user.id).first()
    if not session:
        return error_response(
            'session_not_found',
            'Session not found or you do not have permission to access it',
            404
        )

    shuffle = request.args.get('shuffle', 'true').lower() == 'true'
    cards = MCStudyService.get_session_cards(session.deck_id, shuffle=shuffle)

    # Return cards without answers (for study mode)
    return success_response(
        data={
            'cards': [card.to_dict() for card in cards],
            'count': len(cards)
        }
    )


@api_v1_bp.route('/mc/study/sessions/<int:session_id>/answer', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['card_id', 'selected_choice'])
@handle_service_error
def submit_answer(current_user, session_id):
    """
    Submit an answer for a question in a study session.

    Request body:
        {
            "card_id": 1,
            "selected_choice": "A",
            "confidence_rating": 4,
            "time_spent_seconds": 15
        }

    Returns:
        200: Answer recorded with feedback
        403: User doesn't own session
        404: Session not found
    """
    data = request.get_json()

    # Validate session ownership
    session = MCSession.query.filter_by(id=session_id, user_id=current_user.id).first()
    if not session:
        return error_response(
            'session_not_found',
            'Session not found or you do not have permission to access it',
            404
        )

    # Validate choice
    selected_choice = data['selected_choice'].upper()
    if selected_choice not in ['A', 'B', 'C', 'D']:
        return error_response(
            'invalid_choice',
            'Selected choice must be A, B, C, or D',
            400
        )

    # Record attempt
    result = MCStudyService.record_attempt(
        session_id=session_id,
        card_id=data['card_id'],
        user_id=current_user.id,
        selected_choice=selected_choice,
        confidence_rating=data.get('confidence_rating', 3),
        time_spent_seconds=data.get('time_spent_seconds', 0)
    )

    if not result['success']:
        return error_response(
            'record_failed',
            result.get('error', 'Failed to record answer'),
            500
        )

    return success_response(
        data={
            'is_correct': result['is_correct'],
            'correct_answer': result['correct_answer'],
            'selected_choice': result['selected_choice'],
            'misconception': result.get('misconception'),
            'attempt_id': result['attempt_id']
        },
        message='Correct!' if result['is_correct'] else 'Incorrect'
    )


@api_v1_bp.route('/mc/study/sessions/<int:session_id>/complete', methods=['POST'])
@jwt_required_with_user
@handle_service_error
def complete_session(current_user, session_id):
    """
    Mark a study session as complete and get final summary.

    Returns:
        200: Session completed with summary
        403: User doesn't own session
        404: Session not found
    """
    session = MCSession.query.filter_by(id=session_id, user_id=current_user.id).first()
    if not session:
        return error_response(
            'session_not_found',
            'Session not found or you do not have permission to access it',
            404
        )

    result = MCStudyService.complete_session(session_id)

    if not result['success']:
        return error_response(
            'complete_failed',
            result.get('error', 'Failed to complete session'),
            500
        )

    return success_response(
        data={'summary': result['summary']},
        message='Study session completed!'
    )


@api_v1_bp.route('/mc/study/sessions/<int:session_id>/progress', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_session_progress(current_user, session_id):
    """
    Get current progress in a study session.

    Returns:
        200: Session progress
        403: User doesn't own session
        404: Session not found
    """
    session = MCSession.query.filter_by(id=session_id, user_id=current_user.id).first()
    if not session:
        return error_response(
            'session_not_found',
            'Session not found or you do not have permission to access it',
            404
        )

    progress = MCStudyService.get_session_progress(session_id)

    return success_response(data={'progress': progress})


@api_v1_bp.route('/mc/study/attempts/<int:attempt_id>/feedback', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_attempt_feedback(current_user, attempt_id):
    """
    Get detailed feedback for a specific attempt.

    Returns:
        200: Attempt feedback
        403: User doesn't own attempt
        404: Attempt not found
    """
    attempt = MCAttempt.query.filter_by(id=attempt_id, user_id=current_user.id).first()
    if not attempt:
        return error_response(
            'attempt_not_found',
            'Attempt not found or you do not have permission to access it',
            404
        )

    feedback = MCStudyService.get_feedback_data(attempt_id)

    return success_response(data={'feedback': feedback})


@api_v1_bp.route('/mc/study/sessions', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_user_sessions(current_user):
    """
    Get user's recent MC study sessions.

    Query params:
        deck_id: Filter by deck (optional)
        limit: Max sessions to return (default: 10)

    Returns:
        200: List of sessions
    """
    deck_id = request.args.get('deck_id', type=int)
    limit = request.args.get('limit', 10, type=int)
    limit = min(limit, 50)  # Cap at 50

    sessions = MCStudyService.get_user_sessions(
        user_id=current_user.id,
        deck_id=deck_id,
        limit=limit
    )

    return success_response(
        data={
            'sessions': [session.to_dict() for session in sessions],
            'count': len(sessions)
        }
    )


@api_v1_bp.route('/mc/study/sessions/<int:session_id>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_session_details(current_user, session_id):
    """
    Get detailed information about a specific session.

    Returns:
        200: Session details with attempts
        403: User doesn't own session
        404: Session not found
    """
    session = MCSession.query.filter_by(id=session_id, user_id=current_user.id).first()
    if not session:
        return error_response(
            'session_not_found',
            'Session not found or you do not have permission to access it',
            404
        )

    # Get all attempts in this session
    attempts = MCAttempt.query.filter_by(session_id=session_id).all()

    return success_response(
        data={
            'session': session.get_summary_stats(),
            'attempts': [attempt.to_dict_with_card() for attempt in attempts]
        }
    )


@api_v1_bp.route('/mc/study/sessions/<int:session_id>/next-card', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['answered_card_ids'])
@handle_service_error
def get_next_card(current_user, session_id):
    """
    Get the next card to show in a session.

    Request body:
        {
            "answered_card_ids": [1, 2, 3]
        }

    Returns:
        200: Next card or null if no more cards
        403: User doesn't own session
        404: Session not found
    """
    data = request.get_json()

    session = MCSession.query.filter_by(id=session_id, user_id=current_user.id).first()
    if not session:
        return error_response(
            'session_not_found',
            'Session not found or you do not have permission to access it',
            404
        )

    next_card = MCStudyService.get_next_card_in_session(
        session_id=session_id,
        answered_card_ids=data['answered_card_ids']
    )

    if next_card:
        return success_response(
            data={'card': next_card.to_dict(), 'has_more': True}
        )
    else:
        return success_response(
            data={'card': None, 'has_more': False},
            message='No more cards in this session'
        )
