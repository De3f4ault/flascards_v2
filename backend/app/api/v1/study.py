from flask import request, jsonify
from app.api.v1 import api_v1_bp
from app.api.v1.middleware import (
    jwt_required_with_user, validate_json_request,
    handle_service_error, success_response, error_response
)
from app.services import DeckService, StudyService
from app.models import Deck
from app.extensions import db


@api_v1_bp.route('/study/<int:deck_id>/start', methods=['POST'])
@jwt_required_with_user
@validate_json_request()
@handle_service_error
def start_study_session(current_user, deck_id):
    """
    Start a new study session and get initial configuration.

    Request body (all optional):
        {
            "study_mode": "sm2",  # sm2/random/difficulty_asc/etc
            "card_limit": 20,     # Max cards per session (null = unlimited)
            "interaction_mode": "flip"  # flip/type/multiple_choice
        }

    Returns:
        200: Session configuration and stats
        403: User doesn't have access to deck
        404: Deck not found
    """
    deck = DeckService.get_or_404(deck_id)

    # Check access permissions
    if not DeckService.user_can_access_deck(deck, current_user.id):
        return error_response(
            'forbidden',
            'You do not have permission to study this deck',
            403
        )

    # Check if deck has cards
    if not deck.can_be_studied():
        return error_response(
            'no_cards',
            'This deck has no cards to study',
            400
        )

    data = request.get_json()

    # Get study configuration
    study_mode = data.get('study_mode', 'sm2')
    card_limit = data.get('card_limit')
    interaction_mode = data.get('interaction_mode', 'flip')

    # Get statistics
    stats = StudyService.get_study_statistics(deck_id)
    due_cards = StudyService.get_due_cards(deck_id)
    upcoming_reviews = StudyService.get_upcoming_reviews(deck_id, days=7)

    return success_response(
        data={
            'deck': deck.to_dict_summary(),
            'statistics': stats,
            'due_cards_count': len(due_cards),
            'upcoming_reviews': [
                {'date': str(r['date']), 'count': r['count']}
                for r in upcoming_reviews
            ],
            'session_config': {
                'study_mode': study_mode,
                'card_limit': card_limit,
                'interaction_mode': interaction_mode
            }
        },
        message='Study session ready to start'
    )


@api_v1_bp.route('/study/<int:deck_id>/cards', methods=['POST'])
@jwt_required_with_user
@validate_json_request()
@handle_service_error
def get_study_cards(current_user, deck_id):
    """
    Get cards for a study session.

    Request body:
        {
            "study_mode": "sm2",     # Study mode
            "card_limit": 20,        # Optional limit
            "include_metadata": true # Include full card stats
        }

    Returns:
        200: List of cards for study
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    data = request.get_json()
    study_mode = data.get('study_mode', 'sm2')
    card_limit = data.get('card_limit')
    include_metadata = data.get('include_metadata', False)

    # Get cards for study
    cards = StudyService.get_study_cards(
        deck_id=deck_id,
        study_mode=study_mode,
        limit=card_limit
    )

    if not cards:
        return success_response(
            data={'cards': [], 'count': 0},
            message='No cards due for review'
        )

    # Serialize cards
    if include_metadata:
        cards_data = [card.to_dict() for card in cards]
    else:
        # Minimal data for study interface
        cards_data = [
            {
                'id': card.id,
                'front_text': card.front_text,
                'back_text': card.back_text,
                'learning_state': card.learning_state,
                'is_due': card.is_due_for_review()
            }
            for card in cards
        ]

    return success_response(
        data={
            'cards': cards_data,
            'count': len(cards),
            'study_mode': study_mode
        }
    )


@api_v1_bp.route('/study/<int:deck_id>/cards/<int:card_id>/review', methods=['POST'])
@jwt_required_with_user
@validate_json_request()
@handle_service_error
def submit_card_review(current_user, deck_id, card_id):
    """
    Submit a review for a card (already exists in flashcards.py).
    This is an alias endpoint for study context.

    See: POST /api/v1/decks/<deck_id>/cards/<card_id>/review
    """
    # This endpoint redirects to the flashcard review endpoint
    # to avoid code duplication
    from app.api.v1.flashcards import review_card
    return review_card(current_user, deck_id, card_id)


@api_v1_bp.route('/study/<int:deck_id>/due', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_study_due_cards(current_user, deck_id):  # ← RENAMED from get_due_cards
    """
    Get cards that are due for review.

    Query params:
        limit: Maximum cards to return (optional)

    Returns:
        200: List of due cards
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    limit = request.args.get('limit', type=int)

    # Get due cards
    due_cards = StudyService.get_due_cards(deck_id, limit=limit)

    return success_response(
        data={
            'cards': [card.to_dict() for card in due_cards],
            'count': len(due_cards)
        }
    )

@api_v1_bp.route('/study/<int:deck_id>/statistics', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_study_statistics(current_user, deck_id):
    """
    Get comprehensive study statistics for a deck.

    Query params:
        forecast_days: Days to forecast reviews (default: 7)
        include_cards: Include individual card stats (default: false)

    Returns:
        200: Complete study statistics
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    forecast_days = request.args.get('forecast_days', 7, type=int)
    include_cards = request.args.get('include_cards', 'false').lower() == 'true'

    # Get statistics
    stats = StudyService.get_study_statistics(deck_id)
    upcoming_reviews = StudyService.get_upcoming_reviews(deck_id, days=forecast_days)

    result = {
        'statistics': stats,
        'upcoming_reviews': [
            {'date': str(r['date']), 'count': r['count']}
            for r in upcoming_reviews
        ]
    }

    # Include individual card stats if requested
    if include_cards:
        cards = StudyService.get_deck_cards(deck_id)
        cards_with_stats = []

        for card in cards:
            health_score = StudyService.get_card_health_score(card)
            cards_with_stats.append({
                'id': card.id,
                'front_text': card.front_text[:50] + '...' if len(card.front_text) > 50 else card.front_text,
                'accuracy': card.get_accuracy(),
                'ease_factor': card.ease_factor,
                'interval': card.interval,
                'repetitions': card.repetitions,
                'learning_state': card.learning_state,
                'days_until_due': card.days_until_due(),
                'health_score': round(health_score),
                'needs_review': card.is_due_for_review()
            })

        # Sort by health score (worst first)
        cards_with_stats.sort(key=lambda x: x['health_score'])
        result['cards'] = cards_with_stats

    return success_response(data=result)


@api_v1_bp.route('/study/<int:deck_id>/by-state', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_cards_by_learning_state(current_user, deck_id):
    """
    Get cards organized by learning state.

    Query params:
        state: Specific state to filter (new/learning/review/mastered)

    Returns:
        200: Cards organized by state
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    state_filter = request.args.get('state')

    # If specific state requested
    if state_filter:
        valid_states = ['new', 'learning', 'review', 'mastered']
        if state_filter not in valid_states:
            return error_response(
                'invalid_state',
                f'State must be one of: {", ".join(valid_states)}',
                400
            )

        cards = deck.get_cards_by_state(state_filter)
        return success_response(
            data={
                'state': state_filter,
                'cards': [card.to_dict() for card in cards],
                'count': len(cards)
            }
        )

    # Return all states
    new_cards = StudyService.get_new_cards(deck_id)
    learning_cards = StudyService.get_learning_cards(deck_id)
    review_cards = StudyService.get_review_cards(deck_id)
    mastered_cards = StudyService.get_mastered_cards(deck_id)

    return success_response(
        data={
            'by_state': {
                'new': {
                    'count': len(new_cards),
                    'cards': [card.to_dict() for card in new_cards[:10]]  # First 10
                },
                'learning': {
                    'count': len(learning_cards),
                    'cards': [card.to_dict() for card in learning_cards[:10]]
                },
                'review': {
                    'count': len(review_cards),
                    'cards': [card.to_dict() for card in review_cards[:10]]
                },
                'mastered': {
                    'count': len(mastered_cards),
                    'cards': [card.to_dict() for card in mastered_cards[:10]]
                }
            }
        }
    )


@api_v1_bp.route('/study/<int:deck_id>/forecast', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_review_forecast(current_user, deck_id):
    """
    Get forecast of upcoming reviews.

    Query params:
        days: Number of days to forecast (default: 30, max: 90)

    Returns:
        200: Daily review forecast
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    days = min(request.args.get('days', 30, type=int), 90)

    forecast = StudyService.get_upcoming_reviews(deck_id, days=days)

    return success_response(
        data={
            'forecast': [
                {'date': str(r['date']), 'count': r['count']}
                for r in forecast
            ],
            'total_reviews': sum(r['count'] for r in forecast)
        }
    )


@api_v1_bp.route('/study/<int:deck_id>/dashboard', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_study_dashboard(current_user, deck_id):
    """
    Get comprehensive dashboard data for a deck.
    Combines statistics, due cards, forecast, and card previews.

    Returns:
        200: Complete dashboard data
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response('deck_not_found', 'Deck not found', 404)

    # Get all dashboard components
    stats = StudyService.get_study_statistics(deck_id)

    # Get preview of each category (first 5 cards)
    new_cards = StudyService.get_new_cards(deck_id, limit=5)
    learning_cards = StudyService.get_learning_cards(deck_id)[:5]
    review_cards = StudyService.get_review_cards(deck_id)[:5]
    mastered_cards = StudyService.get_mastered_cards(deck_id)[:5]
    due_cards = StudyService.get_due_cards(deck_id, limit=20)

    # Get 30-day forecast
    forecast = StudyService.get_upcoming_reviews(deck_id, days=30)

    return success_response(
        data={
            'deck': deck.to_dict_summary(),
            'statistics': stats,
            'due_cards': {
                'count': len(due_cards),
                'preview': [card.to_dict() for card in due_cards[:5]]
            },
            'new_cards': {
                'count': stats['new_cards'],
                'preview': [card.to_dict() for card in new_cards]
            },
            'learning_cards': {
                'count': stats['learning_cards'],
                'preview': [card.to_dict() for card in learning_cards]
            },
            'review_cards': {
                'count': stats['review_cards'],
                'preview': [card.to_dict() for card in review_cards]
            },
            'mastered_cards': {
                'count': stats['mastered_cards'],
                'preview': [card.to_dict() for card in mastered_cards]
            },
            'forecast': [
                {'date': str(r['date']), 'count': r['count']}
                for r in forecast
            ]
        }
    )


@api_v1_bp.route('/study/cards/<int:card_id>/health', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_card_health(current_user, card_id):
    """
    Get health score for a specific card.

    Returns:
        200: Card health information
        403: User doesn't own card's deck
        404: Card not found
    """
    from app.models import Flashcard

    card = Flashcard.query.get(card_id)
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    # Verify ownership
    deck = Deck.query.get(card.deck_id)
    if deck.user_id != current_user.id:
        return error_response('forbidden', 'Permission denied', 403)

    health_score = StudyService.get_card_health_score(card)

    return success_response(
        data={
            'card_id': card_id,
            'health_score': round(health_score),
            'ease_factor': card.ease_factor,
            'accuracy': card.get_accuracy(),
            'times_studied': card.times_studied,
            'learning_state': card.learning_state,
            'days_until_due': card.days_until_due(),
            'needs_review': card.is_due_for_review()
        }
    )


@api_v1_bp.route('/study/cards/<int:card_id>/reset', methods=['POST'])
@jwt_required_with_user
@handle_service_error
def reset_card_study_progress(current_user, card_id):
    """
    Reset a card's learning progress.

    Returns:
        200: Card reset successfully
        403: User doesn't own card's deck
        404: Card not found
    """
    from app.models import Flashcard

    card = Flashcard.query.get(card_id)
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    # Verify ownership
    deck = Deck.query.get(card.deck_id)
    if deck.user_id != current_user.id:
        return error_response('forbidden', 'Permission denied', 403)

    # Reset progress
    reset_card = StudyService.reset_card_progress(card_id)

    return success_response(
        data={'card': reset_card.to_dict()},
        message='Card progress reset successfully'
    )
