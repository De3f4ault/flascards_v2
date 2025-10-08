"""
AI Operations API
Handles general AI operations: flashcard generation, hints, enhancements, etc.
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
from app.services.ai_service import AIService
from app.models import Deck, Flashcard
from app.extensions import db


@api_v1_bp.route('/ai/status', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_ai_status(current_user):
    """
    Check if AI services are available for the current user.

    Returns:
        200: AI availability status
    """
    is_available = AIService.is_available(user_id=current_user.id)

    stats = AIService.get_user_stats(current_user.id, days=30) if is_available else {}

    return success_response(
        data={
            'available': is_available,
            'user_enabled': current_user.ai_enabled,
            'usage_stats': stats
        }
    )


@api_v1_bp.route('/ai/generate-flashcards', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['deck_id', 'topic', 'count'])
@handle_service_error
def generate_flashcards(current_user):
    """
    Generate flashcards from a topic using AI.

    Request body:
        {
            "deck_id": 1,
            "topic": "Photosynthesis",
            "count": 10,
            "difficulty": "medium",
            "additional_context": "Focus on Calvin cycle"
        }

    Returns:
        201: Flashcards generated and saved
        400: Validation error
        403: User doesn't own deck or AI disabled
        404: Deck not found
    """
    data = request.get_json()

    # Check AI availability
    if not AIService.is_available(user_id=current_user.id):
        return error_response(
            'ai_unavailable',
            'AI services are not available. Please check your settings or rate limits.',
            403
        )

    deck_id = data['deck_id']
    topic = data['topic']
    count = data['count']
    difficulty = data.get('difficulty', 'medium')
    additional_context = data.get('additional_context')

    # Validate deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to add cards to it',
            404
        )

    # Validate count
    if not isinstance(count, int) or count < 1 or count > 20:
        return error_response(
            'invalid_count',
            'Card count must be between 1 and 20',
            400
        )

    # Validate difficulty
    if difficulty not in ['easy', 'medium', 'hard']:
        return error_response(
            'invalid_difficulty',
            'Difficulty must be "easy", "medium", or "hard"',
            400
        )

    # Generate cards
    cards_data = AIService.generate_flashcards(
        topic=topic,
        count=count,
        difficulty=difficulty,
        user_id=current_user.id,
        additional_context=additional_context
    )

    if not cards_data:
        return error_response(
            'generation_failed',
            'Failed to generate flashcards. Please try again.',
            500
        )

    # Save cards to database
    saved_cards = []
    for card_data in cards_data:
        card = Flashcard(
            deck_id=deck_id,
            front_text=card_data['front'],
            back_text=card_data['back'],
            ai_generated=True,
            generation_prompt=f"{topic} - {difficulty}",
            ai_provider='gemini'
        )
        db.session.add(card)
        saved_cards.append(card)

    db.session.commit()

    return success_response(
        data={
            'cards': [card.to_dict() for card in saved_cards],
            'generated_count': len(saved_cards)
        },
        message=f'Successfully generated {len(saved_cards)} flashcards',
        status_code=201
    )


@api_v1_bp.route('/ai/enhance-card', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['card_id', 'enhancement_type'])
@handle_service_error
def enhance_card(current_user):
    """
    Enhance an existing flashcard using AI.

    Request body:
        {
            "card_id": 1,
            "enhancement_type": "clarity"  // clarity, examples, simplify, detail
        }

    Returns:
        200: Enhanced card content
        403: User doesn't own card or AI disabled
        404: Card not found
    """
    data = request.get_json()

    # Check AI availability
    if not AIService.is_available(user_id=current_user.id):
        return error_response(
            'ai_unavailable',
            'AI services are not available',
            403
        )

    card_id = data['card_id']
    enhancement_type = data['enhancement_type']

    # Validate enhancement type
    valid_types = ['clarity', 'examples', 'simplify', 'detail']
    if enhancement_type not in valid_types:
        return error_response(
            'invalid_type',
            f'Enhancement type must be one of: {", ".join(valid_types)}',
            400
        )

    # Get card and check ownership
    card = Flashcard.query.get(card_id)
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    deck = Deck.query.filter_by(id=card.deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'forbidden',
            'You do not have permission to enhance this card',
            403
        )

    # Enhance card
    result = AIService.enhance_card(
        front_text=card.front_text,
        back_text=card.back_text,
        enhancement_type=enhancement_type,
        user_id=current_user.id
    )

    if not result:
        return error_response(
            'enhancement_failed',
            'Failed to enhance card. Please try again.',
            500
        )

    return success_response(
        data={
            'original': {
                'front': card.front_text,
                'back': card.back_text
            },
            'enhanced': result,
            'enhancement_type': enhancement_type
        },
        message='Card enhanced successfully'
    )


@api_v1_bp.route('/ai/generate-hint', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['card_id'])
@handle_service_error
def generate_hint(current_user):
    """
    Generate a helpful hint for a flashcard.

    Request body:
        {
            "card_id": 1,
            "previous_attempts": 2
        }

    Returns:
        200: Hint generated
        403: User doesn't own card or AI disabled
        404: Card not found
    """
    data = request.get_json()

    # Check AI availability
    if not AIService.is_available(user_id=current_user.id):
        return error_response(
            'ai_unavailable',
            'AI hint generation is not available',
            403
        )

    card_id = data['card_id']
    previous_attempts = data.get('previous_attempts', 0)

    # Get card and check ownership
    card = Flashcard.query.get(card_id)
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    deck = Deck.query.filter_by(id=card.deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'forbidden',
            'You do not have permission to access this card',
            403
        )

    # Generate hint
    hint = AIService.generate_hint(
        card_front=card.front_text,
        card_back=card.back_text,
        previous_attempts=previous_attempts,
        user_id=current_user.id
    )

    return success_response(
        data={
            'hint': hint,
            'card_id': card_id
        },
        message='Hint generated'
    )


@api_v1_bp.route('/ai/suggest-tags', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['card_id'])
@handle_service_error
def suggest_tags(current_user):
    """
    Suggest relevant tags for a flashcard.

    Request body:
        {
            "card_id": 1,
            "max_tags": 3
        }

    Returns:
        200: Tags suggested
        403: User doesn't own card or AI disabled
        404: Card not found
    """
    data = request.get_json()

    # Check AI availability
    if not AIService.is_available(user_id=current_user.id):
        return error_response(
            'ai_unavailable',
            'AI tag suggestions are not available',
            403
        )

    card_id = data['card_id']
    max_tags = data.get('max_tags', 3)

    # Get card and check ownership
    card = Flashcard.query.get(card_id)
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    deck = Deck.query.filter_by(id=card.deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'forbidden',
            'You do not have permission to access this card',
            403
        )

    # Suggest tags
    tags = AIService.suggest_tags(
        card_front=card.front_text,
        card_back=card.back_text,
        max_tags=max_tags,
        user_id=current_user.id
    )

    return success_response(
        data={
            'tags': tags,
            'card_id': card_id
        },
        message=f'Suggested {len(tags)} tags'
    )


@api_v1_bp.route('/ai/usage-stats', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_usage_stats(current_user):
    """
    Get detailed AI usage statistics for the current user.

    Query params:
        days: Number of days to look back (default: 30)

    Returns:
        200: Usage statistics
    """
    days = request.args.get('days', 30, type=int)
    days = min(days, 365)  # Cap at 1 year

    stats = AIService.get_user_stats(current_user.id, days=days)

    return success_response(
        data={
            'stats': stats,
            'period_days': days
        }
    )


@api_v1_bp.route('/ai/bulk-generate', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['deck_id', 'topics'])
@handle_service_error
def bulk_generate_flashcards(current_user):
    """
    Generate flashcards for multiple topics at once.

    Request body:
        {
            "deck_id": 1,
            "topics": [
                {"topic": "Photosynthesis", "count": 5},
                {"topic": "Cellular Respiration", "count": 5}
            ],
            "difficulty": "medium"
        }

    Returns:
        201: Flashcards generated for all topics
        400: Validation error
        403: User doesn't own deck or AI disabled
        404: Deck not found
    """
    data = request.get_json()

    # Check AI availability
    if not AIService.is_available(user_id=current_user.id):
        return error_response(
            'ai_unavailable',
            'AI services are not available',
            403
        )

    deck_id = data['deck_id']
    topics = data['topics']
    difficulty = data.get('difficulty', 'medium')

    # Validate deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to add cards to it',
            404
        )

    # Validate topics
    if not isinstance(topics, list) or len(topics) == 0:
        return error_response(
            'invalid_topics',
            'Topics must be a non-empty array',
            400
        )

    if len(topics) > 10:
        return error_response(
            'too_many_topics',
            'Maximum 10 topics allowed per request',
            400
        )

    # Generate cards for each topic
    all_saved_cards = []
    results = []

    for topic_data in topics:
        topic = topic_data.get('topic')
        count = topic_data.get('count', 5)

        if not topic:
            continue

        # Generate cards
        cards_data = AIService.generate_flashcards(
            topic=topic,
            count=count,
            difficulty=difficulty,
            user_id=current_user.id
        )

        # Save cards
        saved_cards = []
        if cards_data:
            for card_data in cards_data:
                card = Flashcard(
                    deck_id=deck_id,
                    front_text=card_data['front'],
                    back_text=card_data['back'],
                    ai_generated=True,
                    generation_prompt=f"{topic} - {difficulty}",
                    ai_provider='gemini'
                )
                db.session.add(card)
                saved_cards.append(card)

        results.append({
            'topic': topic,
            'requested': count,
            'generated': len(saved_cards)
        })

        all_saved_cards.extend(saved_cards)

    db.session.commit()

    return success_response(
        data={
            'total_generated': len(all_saved_cards),
            'by_topic': results,
            'cards': [card.to_dict() for card in all_saved_cards]
        },
        message=f'Successfully generated {len(all_saved_cards)} flashcards across {len(results)} topics',
        status_code=201
    )


@api_v1_bp.route('/ai/test-connection', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def test_ai_connection(current_user):
    """
    Test the AI provider connection.

    Returns:
        200: Connection status
    """
    try:
        provider = AIService.get_provider(user_id=current_user.id)
        is_available = provider.is_available()

        return success_response(
            data={
                'connected': is_available,
                'provider': provider.__class__.__name__,
                'user_ai_enabled': current_user.ai_enabled
            },
            message='AI connection test successful' if is_available else 'AI provider not available'
        )
    except Exception as e:
        return error_response(
            'connection_failed',
            f'Failed to connect to AI provider: {str(e)}',
            500
        )
