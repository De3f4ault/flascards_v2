from flask import request, jsonify
from app.api.v1 import api_v1_bp
from app.api.v1.middleware import (
    jwt_required_with_user, validate_json_request,
    handle_service_error, success_response, error_response,
    paginate_response
)
from app.services import DeckService, StudyService
from app.models import Deck
from app.extensions import db
from app.config import Config


@api_v1_bp.route('/decks', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_decks(current_user):
    """
    Get user's decks with optional search and pagination.

    Query params:
        page: Page number (default: 1)
        per_page: Items per page (default: 20, max: 100)
        query: Search query (optional)
        include_public: Include public decks (default: false)

    Returns:
        200: List of decks with pagination
    """
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    query = request.args.get('query', '').strip()
    include_public = request.args.get('include_public', 'false').lower() == 'true'

    # Search or list decks
    if query:
        decks = DeckService.search_decks(
            query=query,
            user_id=current_user.id,
            include_public=include_public
        )
        # Convert to list for manual pagination
        result = {
            'items': [deck.to_dict_summary() for deck in decks],
            'pagination': {
                'page': 1,
                'per_page': len(decks),
                'total_items': len(decks),
                'total_pages': 1,
                'has_next': False,
                'has_prev': False
            }
        }
    else:
        # Use pagination for listing
        pagination = DeckService.get_user_decks(
            user_id=current_user.id,
            page=page,
            per_page=min(per_page, 100)
        )
        result = {
            'items': [deck.to_dict_summary() for deck in pagination.items],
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

    return success_response(data=result)


@api_v1_bp.route('/decks/public', methods=['GET'])
@handle_service_error
def get_public_decks():
    """
    Get public decks (no authentication required).

    Query params:
        page: Page number (default: 1)
        per_page: Items per page (default: 20, max: 100)
        query: Search query (optional)

    Returns:
        200: List of public decks with pagination
    """
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    query = request.args.get('query', '').strip()

    if query:
        decks = DeckService.search_decks(query=query, include_public=True)
        # Filter only public decks
        decks = [d for d in decks if d.is_public]
        result = {
            'items': [deck.to_dict_summary() for deck in decks],
            'pagination': {
                'page': 1,
                'per_page': len(decks),
                'total_items': len(decks),
                'total_pages': 1
            }
        }
    else:
        pagination = DeckService.get_public_decks(
            page=page,
            per_page=min(per_page, 100)
        )
        result = {
            'items': [deck.to_dict_summary() for deck in pagination.items],
            'pagination': {
                'page': pagination.page,
                'per_page': pagination.per_page,
                'total_items': pagination.total,
                'total_pages': pagination.pages,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        }

    return success_response(data=result)


@api_v1_bp.route('/decks/<int:deck_id>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_deck(current_user, deck_id):
    """
    Get detailed information about a specific deck.

    Returns:
        200: Deck details with statistics
        403: User doesn't have access to this deck
        404: Deck not found
    """
    deck = DeckService.get_or_404(deck_id)

    # Check access permissions
    if not DeckService.user_can_access_deck(deck, current_user.id):
        return error_response(
            'forbidden',
            'You do not have access to this deck',
            403
        )

    # Get comprehensive statistics
    stats = DeckService.get_deck_card_statistics(deck_id)
    difficulty_dist = DeckService.get_deck_difficulty_distribution(deck_id)
    study_stats = StudyService.get_study_statistics(deck_id)

    # Build detailed response
    deck_data = deck.to_dict_detailed()
    deck_data['study_statistics'] = study_stats
    deck_data['is_owner'] = DeckService.user_owns_deck(deck, current_user.id)

    return success_response(data={'deck': deck_data})


@api_v1_bp.route('/decks', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['name'])
@handle_service_error
def create_deck(current_user):
    """
    Create a new deck.

    Request body:
        {
            "name": "My New Deck",
            "description": "Optional description",
            "is_public": false
        }

    Returns:
        201: Deck created successfully
        400: Validation error
    """
    data = request.get_json()

    deck = DeckService.create_deck(
        user_id=current_user.id,
        name=data['name'],
        description=data.get('description', ''),
        is_public=data.get('is_public', False)
    )

    return success_response(
        data={'deck': deck.to_dict_summary()},
        message=f'Deck "{deck.name}" created successfully',
        status_code=201
    )


@api_v1_bp.route('/decks/<int:deck_id>', methods=['PUT'])
@jwt_required_with_user
@validate_json_request()
@handle_service_error
def update_deck(current_user, deck_id):
    """
    Update deck information.

    Request body (all fields optional):
        {
            "name": "Updated Name",
            "description": "Updated description",
            "is_public": true
        }

    Returns:
        200: Deck updated successfully
        403: User doesn't own this deck
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to edit it',
            404
        )

    data = request.get_json()

    # Update deck using service
    updated_deck = DeckService.update_deck(
        deck,
        name=data.get('name'),
        description=data.get('description'),
        is_public=data.get('is_public')
    )

    return success_response(
        data={'deck': updated_deck.to_dict_summary()},
        message='Deck updated successfully'
    )


@api_v1_bp.route('/decks/<int:deck_id>', methods=['DELETE'])
@jwt_required_with_user
@handle_service_error
def delete_deck(current_user, deck_id):
    """
    Delete a deck and all its cards.

    Returns:
        200: Deck deleted successfully
        403: User doesn't own this deck
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to delete it',
            404
        )

    deck_name = deck.name
    DeckService.delete(deck)

    return success_response(
        message=f'Deck "{deck_name}" has been deleted'
    )


@api_v1_bp.route('/decks/<int:deck_id>/duplicate', methods=['POST'])
@jwt_required_with_user
@validate_json_request()
@handle_service_error
def duplicate_deck(current_user, deck_id):
    """
    Duplicate/copy a deck to current user's account.

    Request body:
        {
            "name": "Copy of Original Deck" (optional, auto-generated if not provided)
        }

    Returns:
        201: Deck duplicated successfully
        403: User doesn't have access to source deck
        404: Source deck not found
    """
    original_deck = DeckService.get_or_404(deck_id)

    # Check access permissions
    if not DeckService.user_can_access_deck(original_deck, current_user.id):
        return error_response(
            'forbidden',
            'You do not have access to this deck',
            403
        )

    data = request.get_json()
    new_name = data.get('name', f"Copy of {original_deck.name}")

    new_deck = DeckService.duplicate_deck(
        original_deck=original_deck,
        new_user_id=current_user.id,
        new_name=new_name
    )

    return success_response(
        data={'deck': new_deck.to_dict_summary()},
        message=f'Deck copied as "{new_deck.name}"',
        status_code=201
    )


@api_v1_bp.route('/decks/<int:deck_id>/statistics', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_deck_statistics(current_user, deck_id):
    """
    Get detailed statistics for a deck.

    Returns:
        200: Deck statistics
        403: User doesn't have access
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to view it',
            404
        )

    # Get all statistics
    stats = DeckService.get_deck_card_statistics(deck_id)
    difficulty_dist = DeckService.get_deck_difficulty_distribution(deck_id)
    study_stats = StudyService.get_study_statistics(deck_id)

    # Try to get advanced stats if available
    advanced_stats = DeckService.get_advanced_deck_stats(deck_id) if hasattr(DeckService, 'get_advanced_deck_stats') else None

    result = {
        'basic_stats': stats,
        'difficulty_distribution': difficulty_dist,
        'study_statistics': study_stats
    }

    if advanced_stats:
        result['advanced_stats'] = advanced_stats

    return success_response(data=result)


@api_v1_bp.route('/decks/<int:deck_id>/export', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def export_deck(current_user, deck_id):
    """
    Export deck data as JSON.

    Query params:
        include_stats: Include statistics (default: false)

    Returns:
        200: Deck export data
        403: User doesn't own this deck
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to export it',
            404
        )

    include_stats = request.args.get('include_stats', 'false').lower() == 'true'

    export_data = DeckService.export_deck_data(deck_id, include_stats=include_stats)

    return success_response(data={'export': export_data})


@api_v1_bp.route('/decks/<int:deck_id>/cards/search', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def search_deck_cards(current_user, deck_id):
    """
    Quick search cards in a deck.

    Query params:
        q: Search query (minimum 2 characters)

    Returns:
        200: List of matching cards (id and front text)
        400: Query too short
        403: User doesn't own deck
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to search it',
            404
        )

    query = request.args.get('q', '').strip()

    if not query or len(query) < 2:
        return error_response(
            'invalid_query',
            'Search query must be at least 2 characters',
            400
        )

    # Quick search
    results = DeckService.quick_search_cards(deck_id, query)

    return success_response(
        data={
            'results': [
                {'id': card_id, 'front_text': front_text}
                for card_id, front_text in results
            ]
        }
    )


@api_v1_bp.route('/decks/<int:deck_id>/cards/filter', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def filter_deck_cards(current_user, deck_id):
    """
    Get filtered list of cards with advanced filtering.

    Query params:
        query: Text search query
        learning_state: Filter by state (new, learning, review, mastered)
        difficulty: Filter by difficulty (easy, medium, hard)
        sort_by: Sort order (created_desc, created_asc, alpha_asc, etc.)
        limit: Maximum results (default: 50, max: 100)

    Returns:
        200: Filtered cards list
        403: User doesn't own deck
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()

    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to access it',
            404
        )

    filters = {
        'query': request.args.get('query'),
        'learning_state': request.args.get('learning_state'),
        'difficulty': request.args.get('difficulty'),
        'sort_by': request.args.get('sort_by', 'created_desc')
    }

    limit = min(request.args.get('limit', 50, type=int), 100)

    cards = DeckService.get_filtered_cards(deck_id, filters)

    # Limit results
    cards = cards[:limit]

    return success_response(
        data={
            'count': len(cards),
            'cards': [
                {
                    'id': card.id,
                    'front': card.front,
                    'back': card.back,
                    'learning_state': card.learning_state,
                    'ease_factor': card.ease_factor,
                    'times_studied': card.times_studied,
                    'is_due': card.is_due_for_review() if hasattr(card, 'is_due_for_review') else False
                }
                for card in cards
            ]
        }
    )
