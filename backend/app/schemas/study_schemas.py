"""
Study Schemas
Pydantic models for study session-related API requests and responses
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict
from datetime import datetime, date
from enum import Enum


class StudyModeEnum(str, Enum):
    """Study session modes"""
    ALL = "all"
    DUE = "due"
    NEW = "new"
    DIFFICULT = "difficult"


class LearningStateEnum(str, Enum):
    """Flashcard learning states"""
    NEW = "new"
    LEARNING = "learning"
    REVIEW = "review"
    MASTERED = "mastered"


class StartSessionSchema(BaseModel):
    """Schema for starting a study session"""
    mode: StudyModeEnum = Field(default=StudyModeEnum.ALL)
    limit: Optional[int] = Field(None, ge=1, le=100, description="Maximum cards to study")
    shuffle: bool = Field(default=True, description="Randomize card order")

    class Config:
        schema_extra = {
            "example": {
                "mode": "due",
                "limit": 20,
                "shuffle": True
            }
        }


class SubmitReviewSchema(BaseModel):
    """Schema for submitting a card review"""
    quality: int = Field(..., ge=0, le=5, description="SM-2 quality rating (0-5)")
    time_taken: Optional[int] = Field(None, ge=0, description="Time taken in seconds")

    @validator('quality')
    def validate_quality(cls, v):
        if v not in [0, 1, 2, 3, 4, 5]:
            raise ValueError('Quality must be between 0 (complete blackout) and 5 (perfect recall)')
        return v

    class Config:
        schema_extra = {
            "example": {
                "quality": 4,
                "time_taken": 15
            }
        }


class StudyCardResponseSchema(BaseModel):
    """Schema for a card during study session"""
    id: int
    front: str
    back: str
    hint: Optional[str]
    difficulty: int
    state: str  # new, learning, review, mastered

    # Study session metadata
    is_due: bool
    days_until_due: Optional[int]
    review_count: int
    accuracy: Optional[float]

    class Config:
        orm_mode = True
        schema_extra = {
            "example": {
                "id": 1,
                "front": "¿Cómo estás?",
                "back": "How are you?",
                "hint": "A common greeting",
                "difficulty": 1,
                "state": "review",
                "is_due": True,
                "days_until_due": 0,
                "review_count": 5,
                "accuracy": 80.0
            }
        }


class StudyProgressSchema(BaseModel):
    """Schema for study session progress"""
    cards_studied: int
    cards_remaining: int
    correct_answers: int
    incorrect_answers: int
    session_duration: int  # seconds
    average_quality: float

    class Config:
        schema_extra = {
            "example": {
                "cards_studied": 15,
                "cards_remaining": 5,
                "correct_answers": 12,
                "incorrect_answers": 3,
                "session_duration": 450,
                "average_quality": 3.8
            }
        }


class StudyStatsResponseSchema(BaseModel):
    """Schema for detailed study statistics"""
    deck_id: int
    deck_name: str

    # Card counts by state
    total_cards: int
    new_cards: int
    learning_cards: int
    review_cards: int
    mastered_cards: int

    # Due cards
    cards_due_today: int
    cards_due_this_week: int

    # Performance metrics
    average_accuracy: float
    total_reviews: int
    correct_reviews: int

    # Session info
    total_study_sessions: int
    last_study_date: Optional[datetime]
    study_streak: int

    class Config:
        schema_extra = {
            "example": {
                "deck_id": 1,
                "deck_name": "Spanish Vocabulary",
                "total_cards": 50,
                "new_cards": 10,
                "learning_cards": 15,
                "review_cards": 20,
                "mastered_cards": 5,
                "cards_due_today": 12,
                "cards_due_this_week": 25,
                "average_accuracy": 82.5,
                "total_reviews": 234,
                "correct_reviews": 193,
                "total_study_sessions": 15,
                "last_study_date": "2024-01-20T15:45:00",
                "study_streak": 7
            }
        }


class StudyForecastSchema(BaseModel):
    """Schema for review forecast"""
    date: date
    cards_due: int
    estimated_time: int  # minutes

    class Config:
        schema_extra = {
            "example": {
                "date": "2024-01-21",
                "cards_due": 15,
                "estimated_time": 22
            }
        }


class StudyDashboardSchema(BaseModel):
    """Schema for study dashboard overview"""
    cards_due_today: int
    new_cards_available: int
    review_cards_available: int
    cards_mastered: int

    # Performance
    today_accuracy: Optional[float]
    today_cards_studied: int
    this_week_cards_studied: int

    # Streak
    current_streak: int
    longest_streak: int

    # Forecast
    forecast_next_7_days: List[StudyForecastSchema]

    class Config:
        schema_extra = {
            "example": {
                "cards_due_today": 12,
                "new_cards_available": 8,
                "review_cards_available": 20,
                "cards_mastered": 45,
                "today_accuracy": 87.5,
                "today_cards_studied": 15,
                "this_week_cards_studied": 89,
                "current_streak": 7,
                "longest_streak": 14,
                "forecast_next_7_days": []
            }
        }


class CardsByStateSchema(BaseModel):
    """Schema for filtering cards by learning state"""
    state: LearningStateEnum

    class Config:
        schema_extra = {
            "example": {
                "state": "review"
            }
        }
