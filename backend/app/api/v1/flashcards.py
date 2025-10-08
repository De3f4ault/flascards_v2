from flask import request, jsonify
from app.api.v1 import api_v1_bp
from app.api.v1.middleware import (
    jwt_required_with_user, validate_json_request,
    handle_service_error, success_response, error_response
)
from app.services import StudyService
from app.models import Deck, Flashcard
from app.extensions import db


@api_v1_bp.route('/decks/<int:deck_id>/cards', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_deck_cards(current_user, deck_id):
    """
    Get all cards in a deck with optional filtering.

    Query params:
        page: Page number (default: 1)
        per_page: Items per page (default: 20, max: 100)
        query: Search query
        learning_state: Filter by state (new, learning, review, mastered)
        difficulty: Filter by difficulty (easy, medium, hard)
        sort_by: Sort order (created_desc, alpha_asc, etc.)
        date_from: Filter by creation date (YYYY-MM-DD)
        date_to: Filter by creation date (YYYY-MM-DD)

    Returns:
        200: List of cards with pagination
        403: User doesn't own deck
        404: Deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to access it',
            404
        )

    # Get pagination and filter params
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 100)

    # Parse date filters
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')

    from datetime import datetime
    try:
        date_from = datetime.strptime(date_from, '%Y-%m-%d') if date_from else None
        date_to = datetime.strptime(date_to, '%Y-%m-%d') if date_to else None
        if date_to:
            date_to = date_to.replace(hour=23, minute=59, second=59)
    except ValueError:
        return error_response(
            'invalid_date_format',
            'Date must be in YYYY-MM-DD format',
            400
        )

    # Get filtered and paginated cards
    from app.services import DeckService
    pagination = DeckService.search_deck_cards(
        deck_id=deck_id,
        query=request.args.get('query'),
        learning_state=request.args.get('learning_state'),
        difficulty=request.args.get('difficulty'),
        sort_by=request.args.get('sort_by', 'created_desc'),
        date_from=date_from,
        date_to=date_to,
        page=page,
        per_page=per_page
    )

    return success_response(
        data={
            'cards': [card.to_dict() for card in pagination.items],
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
    )


@api_v1_bp.route('/decks/<int:deck_id>/cards/<int:card_id>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_card(current_user, deck_id, card_id):
    """
    Get a specific flashcard.

    Returns:
        200: Card details
        403: User doesn't own deck
        404: Card or deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Get card
    card = Flashcard.query.filter_by(id=card_id, deck_id=deck_id).first()
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    return success_response(data={'card': card.to_dict()})


@api_v1_bp.route('/decks/<int:deck_id>/cards', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['front_text', 'back_text'])
@handle_service_error
def create_card(current_user, deck_id):
    """
    Create a new flashcard in a deck.

    Request body:
        {
            "front_text": "Question or term",
            "back_text": "Answer or definition",
            "ai_generated": false (optional),
            "generation_prompt": "..." (optional),
            "ai_provider": "gemini" (optional)
        }

    Returns:
        201: Card created successfully
        403: User doesn't own deck
        404: Deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    data = request.get_json()

    # Create card using service
    card = StudyService.create_flashcard(
        deck_id=deck_id,
        front_text=data['front_text'],
        back_text=data['back_text']
    )

    # Set AI-related fields if provided
    if data.get('ai_generated'):
        card.ai_generated = True
        card.generation_prompt = data.get('generation_prompt')
        card.ai_provider = data.get('ai_provider')
        db.session.commit()

    return success_response(
        data={'card': card.to_dict()},
        message='Flashcard created successfully',
        status_code=201
    )


@api_v1_bp.route('/decks/<int:deck_id>/cards/bulk', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['cards'])
@handle_service_error
def bulk_create_cards(current_user, deck_id):
    """
    Create multiple flashcards at once.

    Request body:
        {
            "cards": [
                {
                    "front_text": "Question 1",
                    "back_text": "Answer 1"
                },
                {
                    "front_text": "Question 2",
                    "back_text": "Answer 2"
                }
            ]
        }

    Returns:
        201: Cards created successfully
        400: Invalid card data
        403: User doesn't own deck
        404: Deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    data = request.get_json()
    cards_data = data['cards']

    # Validate cards data
    if not isinstance(cards_data, list) or len(cards_data) == 0:
        return error_response(
            'invalid_cards_data',
            'Cards must be a non-empty array',
            400
        )

    # Validate each card has required fields
    for i, card_data in enumerate(cards_data):
        if 'front_text' not in card_data or 'back_text' not in card_data:
            return error_response(
                'missing_fields',
                f'Card at index {i} is missing required fields',
                400
            )

    # Create cards using service
    created_cards = StudyService.bulk_create_flashcards(deck_id, cards_data)

    return success_response(
        data={
            'cards': [card.to_dict() for card in created_cards],
            'count': len(created_cards)
        },
        message=f'{len(created_cards)} flashcards created successfully',
        status_code=201
    )


@api_v1_bp.route('/decks/<int:deck_id>/cards/<int:card_id>', methods=['PUT'])
@jwt_required_with_user
@validate_json_request()
@handle_service_error
def update_card(current_user, deck_id, card_id):
    """
    Update a flashcard.

    Request body (all fields optional):
        {
            "front_text": "Updated question",
            "back_text": "Updated answer"
        }

    Returns:
        200: Card updated successfully
        403: User doesn't own deck
        404: Card or deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Get card
    card = Flashcard.query.filter_by(id=card_id, deck_id=deck_id).first()
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    data = request.get_json()

    # Update card using service
    updated_card = StudyService.update_flashcard(
        card,
        front_text=data.get('front_text'),
        back_text=data.get('back_text')
    )

    return success_response(
        data={'card': updated_card.to_dict()},
        message='Flashcard updated successfully'
    )


@api_v1_bp.route('/decks/<int:deck_id>/cards/<int:card_id>', methods=['DELETE'])
@jwt_required_with_user
@handle_service_error
def delete_card(current_user, deck_id, card_id):
    """
    Delete a flashcard.

    Returns:
        200: Card deleted successfully
        403: User doesn't own deck
        404: Card or deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Get card
    card = Flashcard.query.filter_by(id=card_id, deck_id=deck_id).first()
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    # Delete card using service
    StudyService.delete(card)

    return success_response(message='Flashcard deleted successfully')


@api_v1_bp.route('/decks/<int:deck_id>/cards/<int:card_id>/review', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['quality'])
@handle_service_error
def review_card(current_user, deck_id, card_id):
    """
    Record a study review using SM-2 spaced repetition algorithm.

    Request body:
        {
            "quality": 4,  # 0-5 quality rating
            "correct": true,  # Alternative: simple boolean (deprecated)
            "confidence": "medium"  # Used with 'correct' field (deprecated)
        }

    Quality ratings:
        5 = Perfect recall (immediate, confident)
        4 = Correct after hesitation
        3 = Correct with difficulty
        2 = Incorrect, but answer seemed familiar
        1 = Incorrect, but remembered after seeing answer
        0 = Complete blackout

    Returns:
        200: Review processed with updated scheduling
        400: Invalid quality rating
        403: User doesn't own deck
        404: Card or deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Get card
    card = Flashcard.query.filter_by(id=card_id, deck_id=deck_id).first()
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    data = request.get_json()

    # Get quality rating (support both new and old formats)
    if 'quality' in data:
        quality = data['quality']

        # Validate quality rating
        if not isinstance(quality, int) or quality < 0 or quality > 5:
            return error_response(
                'invalid_quality',
                'Quality must be an integer between 0 and 5',
                400
            )
    elif 'correct' in data:
        # Backward compatibility: convert boolean to quality
        correct = data['correct']
        confidence = data.get('confidence', 'medium')
        quality = card.get_quality_from_boolean(correct, confidence)
    else:
        return error_response(
            'missing_quality',
            'Either "quality" or "correct" field is required',
            400
        )

    # Process review using SM-2 algorithm
    scheduling = card.process_sm2_review(quality)
    db.session.commit()

    return success_response(
        data={
            'card': card.to_dict(),
            'scheduling': scheduling
        },
        message='Review recorded successfully'
    )


@api_v1_bp.route('/decks/<int:deck_id>/cards/by-state/<state>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_cards_by_state(current_user, deck_id, state):
    """
    Get cards filtered by learning state.

    Path params:
        state: Learning state (new, learning, review, mastered)

    Returns:
        200: List of cards in the specified state
        400: Invalid state
        403: User doesn't own deck
        404: Deck not found
    """
    # Validate state
    valid_states = ['new', 'learning', 'review', 'mastered']
    if state not in valid_states:
        return error_response(
            'invalid_state',
            f'State must be one of: {", ".join(valid_states)}',
            400
        )

    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Get cards by state
    cards = deck.get_cards_by_state(state)

    return success_response(
        data={
            'state': state,
            'count': len(cards),
            'cards': [card.to_dict() for card in cards]
        }
    )


@api_v1_bp.route('/decks/<int:deck_id>/cards/due', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_due_cards(current_user, deck_id):
    """
    Get all cards that are due for review today.

    Returns:
        200: List of due cards
        403: User doesn't own deck
        404: Deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Get all cards and filter for due cards
    all_cards = Flashcard.query.filter_by(deck_id=deck_id).all()
    due_cards = [card for card in all_cards if card.is_due_for_review()]

    return success_response(
        data={
            'count': len(due_cards),
            'cards': [card.to_dict() for card in due_cards]
        }
    )


@api_v1_bp.route('/decks/<int:deck_id>/cards/<int:card_id>/reset', methods=['POST'])
@jwt_required_with_user
@handle_service_error
def reset_card(current_user, deck_id, card_id):
    """
    Reset a card's learning progress (back to 'new' state).

    Returns:
        200: Card reset successfully
        403: User doesn't own deck
        404: Card or deck not found
    """
    # Verify deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Get card
    card = Flashcard.query.filter_by(id=card_id, deck_id=deck_id).first()
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    # Reset card to initial state
    from datetime import datetime
    card.ease_factor = 2.5
    card.interval = 0
    card.repetitions = 0
    card.learning_state = 'new'
    card.next_review_date = datetime.utcnow()
    card.last_reviewed = None

    db.session.commit()

    return success_response(
        data={'card': card.to_dict()},
        message='Card progress reset successfully'
    )
