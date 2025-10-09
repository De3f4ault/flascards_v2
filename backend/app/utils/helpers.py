"""
Helper Functions
Utility functions for formatting, date handling, and common operations
"""

from datetime import datetime, timedelta
from typing import Optional, Dict, Tuple, List


def format_datetime(dt: Optional[datetime], format_str: str = '%B %d, %Y at %I:%M %p') -> str:
    """
    Format datetime for display

    Args:
        dt: Datetime object to format
        format_str: strftime format string

    Returns:
        Formatted date string or empty string if dt is None
    """
    if dt:
        return dt.strftime(format_str)
    return ''


def time_ago(dt: Optional[datetime]) -> str:
    """
    Get human-readable time ago string

    Args:
        dt: Datetime object to compare with now

    Returns:
        Human-readable string like "2 hours ago"
    """
    if not dt:
        return 'Unknown'

    now = datetime.utcnow()
    diff = now - dt

    days = diff.days
    seconds = diff.seconds

    if days > 365:
        years = days // 365
        return f"{years} year{'s' if years > 1 else ''} ago"
    elif days > 30:
        months = days // 30
        return f"{months} month{'s' if months > 1 else ''} ago"
    elif days > 0:
        return f"{days} day{'s' if days > 1 else ''} ago"
    elif seconds > 3600:
        hours = seconds // 3600
        return f"{hours} hour{'s' if hours > 1 else ''} ago"
    elif seconds > 60:
        minutes = seconds // 60
        return f"{minutes} minute{'s' if minutes > 1 else ''} ago"
    else:
        return "Just now"


def truncate_text(text: str, length: int = 50, suffix: str = '...') -> str:
    """
    Truncate text to specified length

    Args:
        text: Text to truncate
        length: Maximum length
        suffix: Suffix to add when truncating

    Returns:
        Truncated text with suffix if needed
    """
    if len(text) <= length:
        return text
    return text[:length].strip() + suffix


def get_difficulty_badge_class(difficulty: int) -> str:
    """
    Get CSS badge class for difficulty level
    Used for frontend styling consistency

    Args:
        difficulty: Difficulty level (1-5)

    Returns:
        CSS class name for badge styling
    """
    classes = {
        1: 'success',    # Very Easy - Green
        2: 'info',       # Easy - Blue
        3: 'warning',    # Medium - Yellow
        4: 'danger',     # Hard - Red
        5: 'dark'        # Very Hard - Dark
    }
    return classes.get(difficulty, 'secondary')


def get_accuracy_badge_class(accuracy: float) -> str:
    """
    Get CSS badge class for accuracy percentage
    Used for frontend styling consistency

    Args:
        accuracy: Accuracy percentage (0-100)

    Returns:
        CSS class name for badge styling
    """
    if accuracy >= 90:
        return 'success'
    elif accuracy >= 70:
        return 'info'
    elif accuracy >= 50:
        return 'warning'
    else:
        return 'danger'


def pluralize(count: int, singular: str, plural: Optional[str] = None) -> str:
    """
    Return singular or plural form based on count

    Args:
        count: Number to check
        singular: Singular form
        plural: Plural form (defaults to singular + 's')

    Returns:
        Appropriate form based on count

    Examples:
        pluralize(1, "card") -> "card"
        pluralize(5, "card") -> "cards"
        pluralize(1, "activity", "activities") -> "activity"
        pluralize(3, "activity", "activities") -> "activities"
    """
    if plural is None:
        plural = singular + 's'
    return singular if count == 1 else plural


def safe_int(value, default: int = 0) -> int:
    """
    Safely convert value to int

    Args:
        value: Value to convert
        default: Default value if conversion fails

    Returns:
        Integer value or default
    """
    try:
        return int(value)
    except (ValueError, TypeError):
        return default


def calculate_study_streak(study_dates: List[datetime]) -> int:
    """
    Calculate consecutive study days streak

    Args:
        study_dates: List of datetime objects when user studied

    Returns:
        Number of consecutive days studied
    """
    if not study_dates:
        return 0

    # Sort dates in descending order (most recent first)
    sorted_dates = sorted(set(date.date() for date in study_dates), reverse=True)

    if not sorted_dates:
        return 0

    today = datetime.utcnow().date()
    streak = 0

    # Check if user studied today or yesterday
    if sorted_dates[0] == today:
        streak = 1
        check_date = today
    elif len(sorted_dates) > 1 and sorted_dates[0] == (today - timedelta(days=1)):
        streak = 1
        check_date = sorted_dates[0]
    else:
        return 0

    # Count consecutive days
    for i in range(1, len(sorted_dates)):
        expected_date = check_date - timedelta(days=i)
        if sorted_dates[i] == expected_date:
            streak += 1
        else:
            break

    return streak


def get_study_recommendation(stats: Dict) -> Tuple[str, str]:
    """
    Get study recommendation based on deck statistics

    Args:
        stats: Dictionary containing deck statistics:
            - total_cards: Total number of cards
            - unstudied_cards: Cards never studied
            - cards_needing_review: Cards due for review
            - avg_accuracy: Average accuracy percentage

    Returns:
        Tuple of (message, level) where level is 'info', 'warning', or 'success'
    """
    total_cards = stats.get('total_cards', 0)
    unstudied_cards = stats.get('unstudied_cards', 0)
    cards_needing_review = stats.get('cards_needing_review', 0)
    avg_accuracy = stats.get('avg_accuracy', 0)

    if total_cards == 0:
        return "Add some flashcards to start studying!", "info"

    if unstudied_cards == total_cards:
        return "Start studying this new deck!", "success"

    if cards_needing_review > 0:
        return f"{cards_needing_review} {pluralize(cards_needing_review, 'card')} need review", "warning"

    if avg_accuracy < 70:
        return "Keep practicing to improve your accuracy", "info"

    if avg_accuracy >= 90:
        return "Great job! You've mastered this deck!", "success"

    return "Continue studying to maintain your progress", "info"


def format_file_size(size_bytes: int) -> str:
    """
    Format file size in human-readable format

    Args:
        size_bytes: Size in bytes

    Returns:
        Formatted string like "1.5 MB"
    """
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024.0:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024.0
    return f"{size_bytes:.1f} TB"


def sanitize_filename(filename: str) -> str:
    """
    Sanitize filename for safe storage

    Args:
        filename: Original filename

    Returns:
        Sanitized filename
    """
    import re
    # Remove any non-alphanumeric characters except dots, hyphens, and underscores
    sanitized = re.sub(r'[^\w\s.-]', '', filename)
    # Replace spaces with underscores
    sanitized = sanitized.replace(' ', '_')
    # Remove consecutive dots
    sanitized = re.sub(r'\.+', '.', sanitized)
    return sanitized.lower()


def parse_bulk_cards(text: str) -> List[Dict[str, str]]:
    """
    Parse bulk card format (front|back per line)

    Args:
        text: Multi-line text with cards in format "front|back"

    Returns:
        List of dictionaries with 'front' and 'back' keys
    """
    cards = []
    lines = text.strip().split('\n')

    for line in lines:
        line = line.strip()
        if line and '|' in line:
            parts = line.split('|', 1)
            if len(parts) == 2:
                front = parts[0].strip()
                back = parts[1].strip()
                if front and back:
                    cards.append({
                        'front': front,
                        'back': back
                    })

    return cards
