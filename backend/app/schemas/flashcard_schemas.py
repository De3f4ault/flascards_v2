"""
Flashcard Schemas
Pydantic models for flashcard-related API requests and responses
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime, date


class CreateFlashcardSchema(BaseModel):
    """Schema for creating a single flashcard"""
    front: str = Field(..., min_length=1, max_length=2000)
    back: str = Field(..., min_length=1, max_length=2000)
    hint: Optional[str] = Field(None, max_length=500)
    tags: Optional[str] = Field(None, max_length=200)
    difficulty: Optional[int] = Field(1, ge=1, le=5)

    @validator('front', 'back')
    def validate_text(cls, v):
        if not v.strip():
            raise ValueError('Card text cannot be empty or contain only spaces')
        return v.strip()

    @validator('hint', 'tags')
    def validate_optional_text(cls, v):
        if v is not None:
            return v.strip()
        return v

    class Config:
        schema_extra = {
            "example": {
                "front": "¿Cómo estás?",
                "back": "How are you?",
                "hint": "A common greeting",
                "tags": "greeting, basic",
                "difficulty": 1
            }
        }


class UpdateFlashcardSchema(BaseModel):
    """Schema for updating an existing flashcard"""
    front: Optional[str] = Field(None, min_length=1, max_length=2000)
    back: Optional[str] = Field(None, min_length=1, max_length=2000)
    hint: Optional[str] = Field(None, max_length=500)
    tags: Optional[str] = Field(None, max_length=200)
    difficulty: Optional[int] = Field(None, ge=1, le=5)

    @validator('front', 'back')
    def validate_text(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Card text cannot be empty')
        return v.strip() if v else v

    @validator('hint', 'tags')
    def validate_optional_text(cls, v):
        if v is not None:
            return v.strip()
        return v


class BulkCreateSchema(BaseModel):
    """Schema for bulk creating flashcards"""
    cards_text: str = Field(..., min_length=1)
    delimiter: str = Field(default="|")

    @validator('cards_text')
    def validate_bulk_format(cls, v, values):
        delimiter = values.get('delimiter', '|')
        lines = v.strip().split('\n')
        valid_cards = 0

        for line in lines:
            line = line.strip()
            if line and delimiter in line:
                parts = line.split(delimiter, 1)
                if len(parts) == 2 and parts[0].strip() and parts[1].strip():
                    valid_cards += 1

        if valid_cards == 0:
            raise ValueError(f'No valid cards found. Format: front{delimiter}back (one per line)')

        if valid_cards > 100:
            raise ValueError('Cannot create more than 100 cards at once')

        return v

    class Config:
        schema_extra = {
            "example": {
                "cards_text": "¿Cómo estás?|How are you?\n¿Qué tal?|What's up?\nGracias|Thank you",
                "delimiter": "|"
            }
        }


class ReviewCardSchema(BaseModel):
    """Schema for reviewing a flashcard (SM-2 algorithm)"""
    quality: int = Field(..., ge=0, le=5, description="Quality rating: 0=complete blackout, 5=perfect recall")

    class Config:
        schema_extra = {
            "example": {
                "quality": 4
            }
        }


class FlashcardResponseSchema(BaseModel):
    """Schema for flashcard data in responses"""
    id: int
    deck_id: int
    front: str
    back: str
    hint: Optional[str]
    tags: Optional[str]
    difficulty: int
    created_at: datetime
    updated_at: Optional[datetime]

    # SM-2 algorithm fields
    easiness_factor: float
    interval: int
    repetitions: int
    next_review_date: Optional[date]
    last_reviewed: Optional[datetime]
    review_count: int
    correct_count: int

    class Config:
        orm_mode = True
        schema_extra = {
            "example": {
                "id": 1,
                "deck_id": 1,
                "front": "¿Cómo estás?",
                "back": "How are you?",
                "hint": "A common greeting",
                "tags": "greeting, basic",
                "difficulty": 1,
                "created_at": "2024-01-15T10:30:00",
                "updated_at": "2024-01-20T15:45:00",
                "easiness_factor": 2.5,
                "interval": 1,
                "repetitions": 0,
                "next_review_date": "2024-01-21",
                "last_reviewed": None,
                "review_count": 0,
                "correct_count": 0
            }
        }


class FlashcardStudySchema(BaseModel):
    """Schema for flashcard during study session (without answer)"""
    id: int
    front: str
    hint: Optional[str]
    difficulty: int
    review_count: int

    class Config:
        orm_mode = True


class FlashcardHealthSchema(BaseModel):
    """Schema for flashcard health metrics"""
    card_id: int
    accuracy: float
    review_count: int
    correct_streak: int
    last_reviewed: Optional[datetime]
    health_status: str  # 'healthy', 'needs_review', 'struggling'
    recommendation: str

    class Config:
        schema_extra = {
            "example": {
                "card_id": 1,
                "accuracy": 85.7,
                "review_count": 12,
                "correct_streak": 3,
                "last_reviewed": "2024-01-20T15:45:00",
                "health_status": "healthy",
                "recommendation": "Continue regular reviews"
            }
        }


class ResetProgressSchema(BaseModel):
    """Schema for resetting flashcard progress"""
    reset_statistics: bool = Field(default=False, description="Also reset review counts and accuracy")

    class Config:
        schema_extra = {
            "example": {
                "reset_statistics": False
            }
        }
