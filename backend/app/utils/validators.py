"""
Validation Functions
Standalone validation functions that replace WTForms validators
Used in API request validation (Pydantic schemas or manual validation)
"""

import re
from typing import Optional, Tuple
import bleach


def validate_username_unique(username: str) -> Tuple[bool, Optional[str]]:
    """
    Check if username is unique

    Args:
        username: Username to check

    Returns:
        Tuple of (is_valid, error_message)
    """
    from app.services import AuthService

    if AuthService.exists(username=username):
        return False, 'Username already exists. Please choose a different one.'
    return True, None


def validate_email_unique(email: str, exclude_user_id: Optional[int] = None) -> Tuple[bool, Optional[str]]:
    """
    Check if email is unique

    Args:
        email: Email to check
        exclude_user_id: User ID to exclude from check (for profile updates)

    Returns:
        Tuple of (is_valid, error_message)
    """
    from app.services import AuthService
    from app.models import User

    existing = User.query.filter_by(email=email).first()
    if existing and existing.id != exclude_user_id:
        return False, 'Email already registered. Please use a different email.'
    return True, None


def validate_strong_password(
    password: str,
    min_length: int = 8,
    require_uppercase: bool = True,
    require_lowercase: bool = True,
    require_numbers: bool = True,
    require_symbols: bool = False
) -> Tuple[bool, Optional[str]]:
    """
    Validate password strength

    Args:
        password: Password to validate
        min_length: Minimum password length
        require_uppercase: Require at least one uppercase letter
        require_lowercase: Require at least one lowercase letter
        require_numbers: Require at least one number
        require_symbols: Require at least one special character

    Returns:
        Tuple of (is_valid, error_message)
    """
    if len(password) < min_length:
        return False, f'Password must be at least {min_length} characters long'

    if require_uppercase and not re.search(r'[A-Z]', password):
        return False, 'Password must contain at least one uppercase letter'

    if require_lowercase and not re.search(r'[a-z]', password):
        return False, 'Password must contain at least one lowercase letter'

    if require_numbers and not re.search(r'[0-9]', password):
        return False, 'Password must contain at least one number'

    if require_symbols and not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        return False, 'Password must contain at least one special character'

    return True, None


def validate_email_format(email: str) -> Tuple[bool, Optional[str]]:
    """
    Validate email format

    Args:
        email: Email address to validate

    Returns:
        Tuple of (is_valid, error_message)
    """
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(pattern, email):
        return False, 'Invalid email format'
    return True, None


def validate_no_html(text: str) -> Tuple[bool, Optional[str]]:
    """
    Check if text contains HTML tags

    Args:
        text: Text to check

    Returns:
        Tuple of (is_valid, error_message)
    """
    if text and re.search(r'<[^>]*>', text):
        return False, 'HTML tags are not allowed'
    return True, None


def validate_clean_text(text: str, max_consecutive_spaces: int = 2) -> Tuple[bool, Optional[str]]:
    """
    Validate text doesn't contain excessive whitespace

    Args:
        text: Text to validate
        max_consecutive_spaces: Maximum allowed consecutive spaces

    Returns:
        Tuple of (is_valid, error_message)
    """
    if text:
        # Check for excessive consecutive spaces
        pattern = f' {{{max_consecutive_spaces + 1},}}'
        if re.search(pattern, text):
            return False, f'Text cannot contain more than {max_consecutive_spaces} consecutive spaces'
    return True, None


def validate_flashcard_text(text: str) -> Tuple[bool, Optional[str]]:
    """
    Validate flashcard text content

    Args:
        text: Flashcard text to validate

    Returns:
        Tuple of (is_valid, error_message)
    """
    if not text:
        return False, 'Flashcard text cannot be empty'

    text = text.strip()

    # Check if empty after stripping
    if not text:
        return False, 'Flashcard text cannot be empty or contain only spaces'

    # Check for common issues
    if text.count('|') > 3:  # Probably trying to use bulk format
        return False, 'Use the bulk import feature for multiple cards'

    # Check for extremely repetitive content
    if len(set(text.replace(' ', '').lower())) < 3 and len(text) > 10:
        return False, 'Text appears to be repetitive or invalid'

    # Check minimum meaningful content
    if len(text) < 2:
        return False, 'Flashcard text is too short'

    return True, None


def validate_bulk_cards_format(
    text: str,
    min_cards: int = 1,
    max_cards: int = 100
) -> Tuple[bool, Optional[str], Optional[int]]:
    """
    Validate bulk flashcards format

    Args:
        text: Bulk cards text to validate (format: "front|back" per line)
        min_cards: Minimum number of cards required
        max_cards: Maximum number of cards allowed

    Returns:
        Tuple of (is_valid, error_message, card_count)
    """
    if not text:
        return False, 'Bulk cards text cannot be empty', 0

    lines = text.strip().split('\n')
    valid_cards = 0

    for line in lines:
        line = line.strip()
        if line and '|' in line:
            parts = line.split('|', 1)
            if len(parts) == 2 and parts[0].strip() and parts[1].strip():
                valid_cards += 1

    if valid_cards < min_cards:
        return False, f'Must contain at least {min_cards} valid card(s)', valid_cards

    if valid_cards > max_cards:
        return False, f'Cannot exceed {max_cards} cards per import', valid_cards

    return True, None, valid_cards


def sanitize_html(text: str, allowed_tags: Optional[list] = None) -> str:
    """
    Sanitize HTML by removing potentially dangerous tags

    Args:
        text: HTML text to sanitize
        allowed_tags: List of allowed HTML tags (default: ['b', 'i', 'u', 'em', 'strong', 'a', 'br', 'p'])

    Returns:
        Sanitized HTML text
    """
    if allowed_tags is None:
        allowed_tags = ['b', 'i', 'u', 'em', 'strong', 'a', 'br', 'p', 'code', 'pre']

    allowed_attrs = {
        'a': ['href', 'title'],
        '*': ['class']
    }

    return bleach.clean(
        text,
        tags=allowed_tags,
        attributes=allowed_attrs,
        strip=True
    )


def validate_url(url: str) -> Tuple[bool, Optional[str]]:
    """
    Validate URL format

    Args:
        url: URL to validate

    Returns:
        Tuple of (is_valid, error_message)
    """
    pattern = r'^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$'
    if not re.match(pattern, url):
        return False, 'Invalid URL format'
    return True, None


def validate_positive_integer(value, min_value: int = 1) -> Tuple[bool, Optional[str]]:
    """
    Validate that value is a positive integer

    Args:
        value: Value to validate
        min_value: Minimum allowed value

    Returns:
        Tuple of (is_valid, error_message)
    """
    try:
        int_value = int(value)
        if int_value < min_value:
            return False, f'Value must be at least {min_value}'
        return True, None
    except (ValueError, TypeError):
        return False, 'Value must be a valid integer'


def validate_difficulty(difficulty: int) -> Tuple[bool, Optional[str]]:
    """
    Validate difficulty level (1-5)

    Args:
        difficulty: Difficulty level to validate

    Returns:
        Tuple of (is_valid, error_message)
    """
    if not isinstance(difficulty, int) or difficulty < 1 or difficulty > 5:
        return False, 'Difficulty must be between 1 and 5'
    return True, None


def validate_quality_rating(quality: int) -> Tuple[bool, Optional[str]]:
    """
    Validate SM-2 quality rating (0-5)

    Args:
        quality: Quality rating to validate

    Returns:
        Tuple of (is_valid, error_message)
    """
    if not isinstance(quality, int) or quality < 0 or quality > 5:
        return False, 'Quality rating must be between 0 and 5'
    return True, None


def validate_choice_letter(choice: str) -> Tuple[bool, Optional[str]]:
    """
    Validate multiple choice answer (A, B, C, or D)

    Args:
        choice: Choice letter to validate

    Returns:
        Tuple of (is_valid, error_message)
    """
    if choice not in ['A', 'B', 'C', 'D']:
        return False, 'Choice must be A, B, C, or D'
    return True, None


# Convenience function for API request validation
def validate_request_data(data: dict, validators: dict) -> Tuple[bool, dict]:
    """
    Validate multiple fields in request data

    Args:
        data: Dictionary of request data
        validators: Dictionary mapping field names to validator functions

    Returns:
        Tuple of (is_valid, errors_dict)

    Example:
        is_valid, errors = validate_request_data(
            request.json,
            {
                'email': validate_email_format,
                'password': validate_strong_password
            }
        )
    """
    errors = {}

    for field, validator_func in validators.items():
        if field in data:
            is_valid, error_msg = validator_func(data[field])
            if not is_valid:
                errors[field] = error_msg

    return len(errors) == 0, errors
