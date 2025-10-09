"""
Deck Schemas
Pydantic models for deck-related API requests and responses
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime


class CreateDeckSchema(BaseModel):
    """Schema for creating a new deck"""
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    is_public: bool = Field(default=False)
    tags: Optional[str] = Field(None, max_length=500)

    @validator('name')
    def validate_name(cls, v):
        if not v.strip():
            raise ValueError('Deck name cannot be empty or contain only spaces')
        return v.strip()

    @validator('description')
    def validate_description(cls, v):
        if v is not None:
            return v.strip()
        return v

    class Config:
        schema_extra = {
            "example": {
                "name": "Spanish Vocabulary",
                "description": "Common Spanish words and phrases for beginners",
                "is_public": False,
                "tags": "spanish, vocabulary, language"
            }
        }


class UpdateDeckSchema(BaseModel):
    """Schema for updating an existing deck"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    is_public: Optional[bool] = None
    tags: Optional[str] = Field(None, max_length=500)

    @validator('name')
    def validate_name(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Deck name cannot be empty or contain only spaces')
        return v.strip() if v else v

    @validator('description')
    def validate_description(cls, v):
        if v is not None:
            return v.strip()
        return v

    class Config:
        schema_extra = {
            "example": {
                "name": "Spanish Vocabulary - Updated",
                "description": "Expanded Spanish vocabulary deck",
                "is_public": True,
                "tags": "spanish, vocabulary, language, beginner"
            }
        }


class DeckResponseSchema(BaseModel):
    """Schema for deck data in responses"""
    id: int
    name: str
    description: Optional[str]
    is_public: bool
    tags: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    user_id: int
    card_count: Optional[int] = 0

    class Config:
        orm_mode = True
        schema_extra = {
            "example": {
                "id": 1,
                "name": "Spanish Vocabulary",
                "description": "Common Spanish words and phrases",
                "is_public": False,
                "tags": "spanish, vocabulary",
                "created_at": "2024-01-15T10:30:00",
                "updated_at": "2024-01-20T15:45:00",
                "user_id": 1,
                "card_count": 50
            }
        }


class DeckListResponseSchema(BaseModel):
    """Schema for list of decks with statistics"""
    id: int
    name: str
    description: Optional[str]
    is_public: bool
    card_count: int
    cards_due: Optional[int] = 0
    average_accuracy: Optional[float] = 0.0
    last_studied: Optional[datetime]
    created_at: datetime

    class Config:
        orm_mode = True


class DeckStatisticsSchema(BaseModel):
    """Schema for detailed deck statistics"""
    total_cards: int
    unstudied_cards: int
    learning_cards: int
    review_cards: int
    mastered_cards: int
    cards_due: int
    cards_needing_review: int
    average_accuracy: float
    total_reviews: int
    study_sessions: int
    last_studied: Optional[datetime]

    class Config:
        schema_extra = {
            "example": {
                "total_cards": 50,
                "unstudied_cards": 10,
                "learning_cards": 15,
                "review_cards": 20,
                "mastered_cards": 5,
                "cards_due": 12,
                "cards_needing_review": 8,
                "average_accuracy": 82.5,
                "total_reviews": 234,
                "study_sessions": 15,
                "last_studied": "2024-01-20T15:45:00"
            }
        }


class DuplicateDeckSchema(BaseModel):
    """Schema for duplicating a deck"""
    new_name: Optional[str] = Field(None, min_length=1, max_length=200)
    include_progress: bool = Field(default=False)

    @validator('new_name')
    def validate_name(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Deck name cannot be empty')
        return v.strip() if v else v

    class Config:
        schema_extra = {
            "example": {
                "new_name": "Spanish Vocabulary - Copy",
                "include_progress": False
            }
        }
