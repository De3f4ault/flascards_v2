"""
Utils Package
Utility functions, decorators, and validators
"""

from app.utils.decorators import (
    deck_owner_required,
    deck_access_required,
    jwt_required_with_user
)
from app.utils.helpers import (
    format_datetime,
    time_ago,
    truncate_text,
    get_difficulty_badge_class,
    get_accuracy_badge_class,
    pluralize,
    safe_int,
    get_study_recommendation,
    calculate_study_streak
)
from app.utils.validators import (
    validate_username_unique,
    validate_email_unique,
    validate_strong_password,
    validate_no_html,
    validate_clean_text,
    validate_flashcard_text,
    validate_bulk_cards_format,
    sanitize_html
)

__all__ = [
    # Decorators
    'deck_owner_required',
    'deck_access_required',
    'jwt_required_with_user',

    # Helpers
    'format_datetime',
    'time_ago',
    'truncate_text',
    'get_difficulty_badge_class',
    'get_accuracy_badge_class',
    'pluralize',
    'safe_int',
    'get_study_recommendation',
    'calculate_study_streak',

    # Validators
    'validate_username_unique',
    'validate_email_unique',
    'validate_strong_password',
    'validate_no_html',
    'validate_clean_text',
    'validate_flashcard_text',
    'validate_bulk_cards_format',
    'sanitize_html'
]
