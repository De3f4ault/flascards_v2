"""
Multiple Choice Schemas
Pydantic models for MC generation and study API requests and responses
"""

from pydantic import BaseModel, Field, field_validator, ConfigDict
from typing import Optional, List, Dict, Any  # Fixed: Added Any
from datetime import datetime
from enum import Enum


class SubjectAreaEnum(str, Enum):
    """Subject areas for MC generation"""
    SCIENCE = "science"
    MATH = "math"
    HISTORY = "history"
    LANGUAGE = "language"
    SOCIAL_STUDIES = "social_studies"
    COMPUTER_SCIENCE = "computer_science"
    GENERAL = "general"


class ChoiceLetterEnum(str, Enum):
    """Valid multiple choice answers"""
    A = "A"
    B = "B"
    C = "C"
    D = "D"


class GenerateMCSchema(BaseModel):
    """Schema for generating multiple choice questions"""
    topic: str = Field(..., min_length=1, max_length=500)
    count: int = Field(default=5, ge=1, le=20)
    difficulty: int = Field(default=3, ge=1, le=5)
    subject_area: SubjectAreaEnum = Field(default=SubjectAreaEnum.GENERAL)
    additional_context: Optional[str] = Field(None, max_length=1000)

    @field_validator('topic')
    @classmethod
    def validate_topic(cls, v):
        if not v.strip():
            raise ValueError('Topic cannot be empty')
        return v.strip()

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "topic": "Spanish subjunctive mood",
                "count": 5,
                "difficulty": 3,
                "subject_area": "language",
                "additional_context": "Focus on present subjunctive conjugations"
            }
        }
    )


class CreateMCCardSchema(BaseModel):
    """Schema for manually creating a multiple choice card"""
    deck_id: int
    question: str = Field(..., min_length=1, max_length=2000)
    choice_a: str = Field(..., min_length=1, max_length=500)
    choice_b: str = Field(..., min_length=1, max_length=500)
    choice_c: str = Field(..., min_length=1, max_length=500)
    choice_d: str = Field(..., min_length=1, max_length=500)
    correct_answer: ChoiceLetterEnum
    misconception_a: Optional[str] = Field(None, max_length=500)
    misconception_b: Optional[str] = Field(None, max_length=500)
    misconception_c: Optional[str] = Field(None, max_length=500)
    misconception_d: Optional[str] = Field(None, max_length=500)
    difficulty: int = Field(default=3, ge=1, le=5)
    concept_tags: Optional[str] = Field(None, max_length=200)

    @field_validator('question', 'choice_a', 'choice_b', 'choice_c', 'choice_d')
    @classmethod
    def validate_text(cls, v):
        if not v.strip():
            raise ValueError('Field cannot be empty')
        return v.strip()

    @field_validator('correct_answer')
    @classmethod
    def validate_correct_answer(cls, v):
        """Ensure correct answer is one of A, B, C, D"""
        if v not in ['A', 'B', 'C', 'D']:
            raise ValueError('Correct answer must be A, B, C, or D')
        return v

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "deck_id": 1,
                "question": "Which verb form is correct: 'Espero que tú ___ bien'?",
                "choice_a": "estás",
                "choice_b": "estés",
                "choice_c": "estar",
                "choice_d": "estarás",
                "correct_answer": "B",
                "misconception_a": "Using indicative instead of subjunctive",
                "misconception_b": None,
                "misconception_c": "Using infinitive incorrectly",
                "misconception_d": "Using future tense incorrectly",
                "difficulty": 3,
                "concept_tags": "subjunctive, estar"
            }
        }
    )


class UpdateMCCardSchema(BaseModel):
    """Schema for updating a multiple choice card"""
    question: Optional[str] = Field(None, min_length=1, max_length=2000)
    choice_a: Optional[str] = Field(None, min_length=1, max_length=500)
    choice_b: Optional[str] = Field(None, min_length=1, max_length=500)
    choice_c: Optional[str] = Field(None, min_length=1, max_length=500)
    choice_d: Optional[str] = Field(None, min_length=1, max_length=500)
    correct_answer: Optional[ChoiceLetterEnum] = None
    misconception_a: Optional[str] = Field(None, max_length=500)
    misconception_b: Optional[str] = Field(None, max_length=500)
    misconception_c: Optional[str] = Field(None, max_length=500)
    misconception_d: Optional[str] = Field(None, max_length=500)
    difficulty: Optional[int] = Field(None, ge=1, le=5)
    concept_tags: Optional[str] = Field(None, max_length=200)


class StartMCSessionSchema(BaseModel):
    """Schema for starting an MC study session"""
    deck_id: int
    card_count: Optional[int] = Field(None, ge=1, le=50)
    shuffle: bool = Field(default=True)
    time_limit: Optional[int] = Field(None, ge=60, le=7200, description="Time limit in seconds")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "deck_id": 1,
                "card_count": 10,
                "shuffle": True,
                "time_limit": 1200
            }
        }
    )


class SubmitMCAnswerSchema(BaseModel):
    """Schema for submitting an MC answer"""
    card_id: int
    selected_answer: ChoiceLetterEnum
    time_taken: Optional[int] = Field(None, ge=0, description="Time taken in seconds")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "card_id": 1,
                "selected_answer": "B",
                "time_taken": 15
            }
        }
    )


class MCCardResponseSchema(BaseModel):
    """Schema for MC card data in responses"""
    id: int
    deck_id: int
    question: str
    choice_a: str
    choice_b: str
    choice_c: str
    choice_d: str
    correct_answer: str
    misconception_a: Optional[str] = None
    misconception_b: Optional[str] = None
    misconception_c: Optional[str] = None
    misconception_d: Optional[str] = None
    difficulty: int
    concept_tags: Optional[str] = None
    created_at: datetime

    # Statistics
    times_shown: Optional[int] = 0
    times_correct: Optional[int] = 0
    accuracy: Optional[float] = 0.0

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id": 1,
                "deck_id": 1,
                "question": "Which verb form is correct?",
                "choice_a": "estás",
                "choice_b": "estés",
                "choice_c": "estar",
                "choice_d": "estarás",
                "correct_answer": "B",
                "misconception_a": "Using indicative",
                "misconception_b": None,
                "misconception_c": "Using infinitive",
                "misconception_d": "Using future tense",
                "difficulty": 3,
                "concept_tags": "subjunctive, estar",
                "created_at": "2024-01-20T15:45:00",
                "times_shown": 5,
                "times_correct": 4,
                "accuracy": 80.0
            }
        }
    )


class MCStudyCardSchema(BaseModel):
    """Schema for MC card during study session (without answer)"""
    id: int
    question: str
    choice_a: str
    choice_b: str
    choice_c: str
    choice_d: str
    difficulty: int

    model_config = ConfigDict(from_attributes=True)


class MCSessionResponseSchema(BaseModel):
    """Schema for MC study session data"""
    id: int
    user_id: int
    deck_id: int
    started_at: datetime
    completed_at: Optional[datetime] = None
    total_cards: int
    cards_completed: int
    correct_answers: int
    incorrect_answers: int
    score_percentage: Optional[float] = None
    time_limit: Optional[int] = None

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id": 1,
                "user_id": 1,
                "deck_id": 1,
                "started_at": "2024-01-20T15:45:00",
                "completed_at": "2024-01-20T16:00:00",
                "total_cards": 10,
                "cards_completed": 10,
                "correct_answers": 8,
                "incorrect_answers": 2,
                "score_percentage": 80.0,
                "time_limit": 1200
            }
        }
    )


class MCAttemptResponseSchema(BaseModel):
    """Schema for individual MC attempt with feedback"""
    id: int
    session_id: int
    card_id: int
    selected_answer: str
    is_correct: bool
    time_taken: Optional[int] = None
    created_at: datetime

    # Include question details for feedback
    question: Optional[str] = None
    correct_answer: Optional[str] = None
    misconception_feedback: Optional[str] = None

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "id": 1,
                "session_id": 1,
                "card_id": 1,
                "selected_answer": "A",
                "is_correct": False,
                "time_taken": 15,
                "created_at": "2024-01-20T15:50:00",
                "question": "Which verb form is correct?",
                "correct_answer": "B",
                "misconception_feedback": "You selected the indicative form, but subjunctive is required after 'Espero que'"
            }
        }
    )


class MCStatisticsSchema(BaseModel):
    """Schema for MC deck statistics"""
    deck_id: int
    total_cards: int
    average_difficulty: float
    overall_accuracy: float
    total_attempts: int
    correct_attempts: int

    # Performance by difficulty
    difficulty_breakdown: Dict[int, Dict[str, float]]

    # Common misconceptions - FIXED: Changed 'any' to 'Any'
    most_common_errors: List[Dict[str, Any]]

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "deck_id": 1,
                "total_cards": 20,
                "average_difficulty": 3.2,
                "overall_accuracy": 78.5,
                "total_attempts": 150,
                "correct_attempts": 118,
                "difficulty_breakdown": {
                    1: {"accuracy": 95.0, "attempts": 20},
                    2: {"accuracy": 85.0, "attempts": 30},
                    3: {"accuracy": 75.0, "attempts": 50}
                },
                "most_common_errors": []
            }
        }
    )


class MCProgressSchema(BaseModel):
    """Schema for MC session progress"""
    session_id: int
    cards_completed: int
    cards_remaining: int
    current_score: float
    time_elapsed: int
    time_remaining: Optional[int] = None

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "session_id": 1,
                "cards_completed": 7,
                "cards_remaining": 3,
                "current_score": 71.4,
                "time_elapsed": 420,
                "time_remaining": 780
            }
        }
    )
