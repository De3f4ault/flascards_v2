"""
Multiple Choice Generation API
Handles AI-powered generation of MC questions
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
from app.services.mc_generator_service import MCGeneratorService
from app.models import Deck, MCCard
from app.extensions import db


@api_v1_bp.route('/mc/generate', methods=['POST'])
@jwt_required_with_user
@validate_json_request(required_fields=['deck_id', 'topic', 'count'])
@handle_service_error
def generate_mc_questions(current_user):
    """
    Generate multiple choice questions using AI.

    Request body:
        {
            "deck_id": 1,
            "topic": "Photosynthesis",
            "count": 10,
            "difficulty": 3,
            "subject_area": "Biology",
            "additional_context": "Focus on the light-dependent reactions"
        }

    Returns:
        201: Questions generated successfully
        400: Validation error
        403: User doesn't own deck
        404: Deck not found
    """
    data = request.get_json()

    deck_id = data['deck_id']
    topic = data['topic']
    count = data['count']
    difficulty = data.get('difficulty', 3)
    subject_area = data.get('subject_area', 'General')
    additional_context = data.get('additional_context')

    # Validate deck ownership
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to add questions to it',
            404
        )

    # Validate count
    if not isinstance(count, int) or count < 1 or count > 20:
        return error_response(
            'invalid_count',
            'Question count must be between 1 and 20',
            400
        )

    # Validate difficulty
    if not isinstance(difficulty, int) or difficulty < 1 or difficulty > 5:
        return error_response(
            'invalid_difficulty',
            'Difficulty must be between 1 and 5',
            400
        )

    # Generate questions
    result = MCGeneratorService.generate_questions(
        topic=topic,
        count=count,
        difficulty=difficulty,
        subject_area=subject_area,
        deck_id=deck_id,
        user_id=current_user.id,
        additional_context=additional_context
    )

    if not result['success']:
        return error_response(
            'generation_failed',
            result.get('error', 'Failed to generate questions'),
            500
        )

    # Save questions to database
    save_result = MCGeneratorService.save_questions(result['questions'])

    if not save_result['success']:
        return error_response(
            'save_failed',
            f"Questions generated but failed to save: {save_result.get('error')}",
            500
        )

    return success_response(
        data={
            'questions': [card.to_dict() for card in result['questions']],
            'generated_count': result['generated_count'],
            'requested_count': result['requested_count'],
            'saved_count': save_result['saved_count'],
            'warnings': result.get('parse_warnings')
        },
        message=f"Successfully generated {save_result['saved_count']} questions",
        status_code=201
    )


@api_v1_bp.route('/mc/decks/<int:deck_id>/cards', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_deck_mc_cards(current_user, deck_id):
    """
    Get all MC cards in a deck.

    Returns:
        200: List of MC cards
        403: User doesn't own deck
        404: Deck not found
    """
    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to access it',
            404
        )

    cards = MCCard.query.filter_by(deck_id=deck_id).all()

    return success_response(
        data={
            'cards': [card.to_dict() for card in cards],
            'count': len(cards)
        }
    )


@api_v1_bp.route('/mc/cards/<int:card_id>', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_mc_card(current_user, card_id):
    """
    Get a specific MC card with full details.

    Returns:
        200: Card details
        403: User doesn't own deck
        404: Card not found
    """
    card = MCCard.query.get(card_id)
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    # Check deck ownership
    deck = Deck.query.filter_by(id=card.deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'forbidden',
            'You do not have permission to access this card',
            403
        )

    return success_response(
        data={'card': card.to_dict_with_answer()}
    )


@api_v1_bp.route('/mc/cards/<int:card_id>', methods=['PUT'])
@jwt_required_with_user
@validate_json_request(required_fields=['question_text', 'choices', 'correct_answer'])
@handle_service_error
def update_mc_card(current_user, card_id):
    """
    Manually update an MC card.

    Request body:
        {
            "question_text": "Updated question?",
            "choices": {
                "A": "Choice A",
                "B": "Choice B",
                "C": "Choice C",
                "D": "Choice D"
            },
            "correct_answer": "A",
            "misconceptions": {
                "B": "Why B is wrong",
                "C": "Why C is wrong",
                "D": "Why D is wrong"
            }
        }

    Returns:
        200: Card updated successfully
        403: User doesn't own deck
        404: Card not found
    """
    data = request.get_json()

    card = MCCard.query.get(card_id)
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    # Check deck ownership
    deck = Deck.query.filter_by(id=card.deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'forbidden',
            'You do not have permission to edit this card',
            403
        )

    # Validate choices
    choices = data['choices']
    if not all(key in choices for key in ['A', 'B', 'C', 'D']):
        return error_response(
            'invalid_choices',
            'Must provide all four choices (A, B, C, D)',
            400
        )

    # Validate correct answer
    correct_answer = data['correct_answer'].upper()
    if correct_answer not in ['A', 'B', 'C', 'D']:
        return error_response(
            'invalid_answer',
            'Correct answer must be A, B, C, or D',
            400
        )

    # Update card
    result = MCGeneratorService.update_card_manual(
        card=card,
        question_text=data['question_text'],
        choices=choices,
        correct_answer=correct_answer,
        misconceptions=data.get('misconceptions', {})
    )

    if not result['success']:
        return error_response(
            'update_failed',
            result.get('error', 'Failed to update card'),
            500
        )

    return success_response(
        data={'card': card.to_dict_with_answer()},
        message='Card updated successfully'
    )


@api_v1_bp.route('/mc/cards/<int:card_id>', methods=['DELETE'])
@jwt_required_with_user
@handle_service_error
def delete_mc_card(current_user, card_id):
    """
    Delete an MC card.

    Returns:
        200: Card deleted successfully
        403: User doesn't own deck
        404: Card not found
    """
    from app.services.mc_study_service import MCStudyService

    card = MCCard.query.get(card_id)
    if not card:
        return error_response('card_not_found', 'Card not found', 404)

    # Check deck ownership
    deck = Deck.query.filter_by(id=card.deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'forbidden',
            'You do not have permission to delete this card',
            403
        )

    # Delete card
    result = MCStudyService.delete_card(card_id)

    if not result['success']:
        return error_response(
            'delete_failed',
            result.get('error', 'Failed to delete card'),
            500
        )

    return success_response(message='Card deleted successfully')


@api_v1_bp.route('/mc/decks/<int:deck_id>/statistics', methods=['GET'])
@jwt_required_with_user
@handle_service_error
def get_deck_mc_statistics(current_user, deck_id):
    """
    Get MC card statistics for a deck.

    Returns:
        200: Deck statistics
        403: User doesn't own deck
        404: Deck not found
    """
    from app.services.mc_study_service import MCStudyService

    deck = Deck.query.filter_by(id=deck_id, user_id=current_user.id).first()
    if not deck:
        return error_response(
            'deck_not_found',
            'Deck not found or you do not have permission to access it',
            404
        )

    stats = MCStudyService.get_deck_mc_stats(deck_id)

    return success_response(data={'statistics': stats})
