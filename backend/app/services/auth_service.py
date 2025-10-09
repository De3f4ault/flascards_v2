"""
Auth Service - User authentication and management
Adapted for JWT-based authentication (no Flask-Login)
"""
from app.models.user import User
from app.services.base_service import BaseService


class AuthService(BaseService):
    model = User

    @classmethod
    def register_user(cls, username, email, password):
        """
        Register a new user

        Returns:
            tuple: (user, message) or (None, error_message)
        """
        # Check if user already exists
        if cls.exists(username=username):
            return None, "Username already exists"

        if cls.exists(email=email):
            return None, "Email already registered"

        # Create new user
        user = User(username=username, email=email)
        user.set_password(password)
        user.save()

        return user, "Registration successful"

    @classmethod
    def authenticate_user(cls, username_or_email, password):
        """
        Authenticate user with username/email and password

        Returns:
            tuple: (user, message) or (None, error_message)
        """
        # Try to find user by username or email
        user = User.query.filter(
            (User.username == username_or_email) |
            (User.email == username_or_email)
        ).first()

        if user and user.check_password(password):
            return user, "Login successful"

        return None, "Invalid credentials"

    @classmethod
    def get_user_by_username(cls, username):
        """Get user by username"""
        return User.query.filter_by(username=username).first()

    @classmethod
    def get_user_by_email(cls, email):
        """Get user by email"""
        return User.query.filter_by(email=email).first()

    @classmethod
    def get_user_by_id(cls, user_id):
        """Get user by ID"""
        return User.query.get(int(user_id))

    @classmethod
    def change_password(cls, user_id, current_password, new_password):
        """
        Change user password

        Args:
            user_id: User ID
            current_password: Current password for verification
            new_password: New password to set

        Returns:
            bool: True if successful, False if current password is incorrect
        """
        user = cls.get_user_by_id(user_id)
        if not user:
            raise ValueError("User not found")

        # Verify current password
        if not user.check_password(current_password):
            return False

        # Set new password
        user.set_password(new_password)
        user.save()
        return True

    @classmethod
    def update_profile(cls, user_id, username=None, email=None):
        """
        Update user profile information

        Args:
            user_id: User ID
            username: New username (optional)
            email: New email (optional)

        Returns:
            User: Updated user object
        """
        user = cls.get_user_by_id(user_id)
        if not user:
            raise ValueError("User not found")

        # Update username if provided
        if username and username != user.username:
            if cls.exists(username=username):
                raise ValueError("Username already taken")
            user.username = username

        # Update email if provided
        if email and email != user.email:
            if cls.exists(email=email):
                raise ValueError("Email already registered")
            user.email = email

        user.save()
        return user

    @classmethod
    def toggle_ai_features(cls, user_id, enabled=True, provider='gemini'):
        """
        Toggle AI features for user

        Args:
            user_id: User ID
            enabled: Boolean to enable/disable AI
            provider: AI provider ('gemini', 'openai', 'claude')

        Returns:
            User: Updated user object
        """
        user = cls.get_user_by_id(user_id)
        if not user:
            raise ValueError("User not found")

        user.ai_enabled = enabled
        user.ai_provider = provider
        user.save()
        return user

    @classmethod
    def update_password(cls, user, new_password):
        """Update user password"""
        user.set_password(new_password)
        return user.save()

    @classmethod
    def deactivate_user(cls, user):
        """Deactivate user account"""
        user.is_active = False
        return user.save()

    @classmethod
    def activate_user(cls, user):
        """Activate user account"""
        user.is_active = True
        return user.save()

    @classmethod
    def get_user_stats(cls, user):
        """
        Get comprehensive user statistics

        Returns:
            dict: User statistics
        """
        from app.models.deck import Deck
        from app.models.flashcard import Flashcard

        total_decks = Deck.query.filter_by(user_id=user.id).count()
        total_cards = Flashcard.query.join(Deck).filter(Deck.user_id == user.id).count()

        # Study statistics
        cards = Flashcard.query.join(Deck).filter(Deck.user_id == user.id).all()
        total_studies = sum(card.times_studied for card in cards)
        total_correct = sum(card.times_correct for card in cards)
        avg_accuracy = (total_correct / total_studies * 100) if total_studies > 0 else 0

        return {
            'user_id': user.id,
            'username': user.username,
            'email': user.email,
            'member_since': user.created_at.isoformat() if user.created_at else None,
            'ai_enabled': user.ai_enabled,
            'total_decks': total_decks,
            'total_cards': total_cards,
            'total_studies': total_studies,
            'avg_accuracy': round(avg_accuracy, 1)
        }
