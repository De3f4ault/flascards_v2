"""
Chat Schemas
Pydantic models for chat-related API requests and responses
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


class MessageRoleEnum(str, Enum):
    """Message roles in chat"""
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class CreateSessionSchema(BaseModel):
    """Schema for creating a new chat session"""
    title: Optional[str] = Field(None, max_length=200)
    document_id: Optional[int] = Field(None, description="Link chat to a specific document for Q&A")
    system_prompt: Optional[str] = Field(None, max_length=1000)

    @validator('title')
    def validate_title(cls, v):
        if v is not None:
            return v.strip()
        return v

    class Config:
        schema_extra = {
            "example": {
                "title": "Spanish Learning Discussion",
                "document_id": None,
                "system_prompt": None
            }
        }


class SendMessageSchema(BaseModel):
    """Schema for sending a message in a chat session"""
    content: str = Field(..., min_length=1, max_length=10000)
    image_path: Optional[str] = Field(None, description="Path to uploaded image for vision queries")

    @validator('content')
    def validate_content(cls, v):
        if not v.strip():
            raise ValueError('Message content cannot be empty')
        return v.strip()

    class Config:
        schema_extra = {
            "example": {
                "content": "Can you help me understand the subjunctive mood in Spanish?",
                "image_path": None
            }
        }


class UpdateSessionTitleSchema(BaseModel):
    """Schema for updating chat session title"""
    title: str = Field(..., min_length=1, max_length=200)

    @validator('title')
    def validate_title(cls, v):
        if not v.strip():
            raise ValueError('Title cannot be empty')
        return v.strip()

    class Config:
        schema_extra = {
            "example": {
                "title": "Spanish Grammar Help - Updated"
            }
        }


class MessageResponseSchema(BaseModel):
    """Schema for chat message in responses"""
    id: int
    session_id: int
    role: MessageRoleEnum
    content: str
    image_path: Optional[str]
    created_at: datetime

    class Config:
        orm_mode = True
        schema_extra = {
            "example": {
                "id": 1,
                "session_id": 1,
                "role": "user",
                "content": "Can you help me with Spanish grammar?",
                "image_path": None,
                "created_at": "2024-01-20T15:45:00"
            }
        }


class SessionResponseSchema(BaseModel):
    """Schema for chat session in responses"""
    id: int
    user_id: int
    title: str
    document_id: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]
    message_count: Optional[int] = 0
    last_message_preview: Optional[str]

    class Config:
        orm_mode = True
        schema_extra = {
            "example": {
                "id": 1,
                "user_id": 1,
                "title": "Spanish Learning Discussion",
                "document_id": None,
                "created_at": "2024-01-20T15:45:00",
                "updated_at": "2024-01-20T16:30:00",
                "message_count": 8,
                "last_message_preview": "That's a great question about..."
            }
        }


class ChatHistorySchema(BaseModel):
    """Schema for chat history with messages"""
    session: SessionResponseSchema
    messages: List[MessageResponseSchema]

    class Config:
        schema_extra = {
            "example": {
                "session": {
                    "id": 1,
                    "user_id": 1,
                    "title": "Spanish Learning",
                    "document_id": None,
                    "created_at": "2024-01-20T15:45:00",
                    "updated_at": "2024-01-20T16:30:00",
                    "message_count": 2
                },
                "messages": []
            }
        }


class StreamResponseSchema(BaseModel):
    """Schema for streaming chat response"""
    chunk: str
    is_complete: bool = False
    metadata: Optional[dict] = None

    class Config:
        schema_extra = {
            "example": {
                "chunk": "The subjunctive mood in Spanish is used to express...",
                "is_complete": False,
                "metadata": None
            }
        }
