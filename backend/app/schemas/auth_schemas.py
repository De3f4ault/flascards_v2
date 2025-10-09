"""
Authentication Schemas
Pydantic models for authentication-related API requests and responses
"""

from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional
from datetime import datetime
import re


class RegisterSchema(BaseModel):
    """Schema for user registration"""
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)

    @validator('username')
    def validate_username(cls, v):
        if not re.match(r'^[a-zA-Z0-9_]+$', v):
            raise ValueError('Username can only contain letters, numbers, and underscores')
        return v

    @validator('password')
    def validate_password_strength(cls, v):
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'[0-9]', v):
            raise ValueError('Password must contain at least one number')
        return v

    class Config:
        schema_extra = {
            "example": {
                "username": "john_doe",
                "email": "john@example.com",
                "password": "SecurePass123"
            }
        }


class LoginSchema(BaseModel):
    """Schema for user login"""
    email: EmailStr
    password: str = Field(..., min_length=1)

    class Config:
        schema_extra = {
            "example": {
                "email": "john@example.com",
                "password": "SecurePass123"
            }
        }


class RefreshTokenSchema(BaseModel):
    """Schema for token refresh"""
    refresh_token: str = Field(..., min_length=1)


class UpdateProfileSchema(BaseModel):
    """Schema for updating user profile"""
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None
    bio: Optional[str] = Field(None, max_length=500)

    @validator('username')
    def validate_username(cls, v):
        if v is not None and not re.match(r'^[a-zA-Z0-9_]+$', v):
            raise ValueError('Username can only contain letters, numbers, and underscores')
        return v

    class Config:
        schema_extra = {
            "example": {
                "username": "john_doe_updated",
                "email": "newemail@example.com",
                "bio": "Love learning new things!"
            }
        }


class ChangePasswordSchema(BaseModel):
    """Schema for changing password"""
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)

    @validator('new_password')
    def validate_password_strength(cls, v):
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'[0-9]', v):
            raise ValueError('Password must contain at least one number')
        return v

    @validator('new_password')
    def validate_different_password(cls, v, values):
        if 'current_password' in values and v == values['current_password']:
            raise ValueError('New password must be different from current password')
        return v


class UserResponseSchema(BaseModel):
    """Schema for user data in responses"""
    id: int
    username: str
    email: str
    created_at: datetime
    ai_enabled: bool
    total_decks: Optional[int] = 0
    total_cards_studied: Optional[int] = 0
    study_streak: Optional[int] = 0

    class Config:
        orm_mode = True
        schema_extra = {
            "example": {
                "id": 1,
                "username": "john_doe",
                "email": "john@example.com",
                "created_at": "2024-01-15T10:30:00",
                "ai_enabled": True,
                "total_decks": 5,
                "total_cards_studied": 150,
                "study_streak": 7
            }
        }


class UserStatsSchema(BaseModel):
    """Schema for user statistics"""
    total_decks: int
    total_flashcards: int
    total_study_sessions: int
    cards_studied_today: int
    current_streak: int
    average_accuracy: float

    class Config:
        schema_extra = {
            "example": {
                "total_decks": 5,
                "total_flashcards": 120,
                "total_study_sessions": 45,
                "cards_studied_today": 15,
                "current_streak": 7,
                "average_accuracy": 87.5
            }
        }
