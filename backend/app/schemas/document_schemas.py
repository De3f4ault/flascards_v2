"""
Document Schemas
Pydantic models for document-related API requests and responses
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


class DocumentTypeEnum(str, Enum):
    """Supported document types"""
    PDF = "pdf"
    EPUB = "epub"
    TXT = "txt"


class DocumentStatusEnum(str, Enum):
    """Document processing status"""
    PENDING = "pending"
    PROCESSING = "processing"
    READY = "ready"
    FAILED = "failed"


class UploadDocumentSchema(BaseModel):
    """Schema for document upload metadata"""
    title: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)

    @validator('title')
    def validate_title(cls, v):
        if v is not None:
            return v.strip()
        return v

    @validator('description')
    def validate_description(cls, v):
        if v is not None:
            return v.strip()
        return v

    class Config:
        schema_extra = {
            "example": {
                "title": "Spanish Grammar Guide",
                "description": "Comprehensive guide to Spanish grammar rules"
            }
        }


class GenerateQuestionsSchema(BaseModel):
    """Schema for generating questions from document"""
    num_questions: int = Field(default=5, ge=1, le=20)
    question_type: str = Field(default="comprehensive", description="Type: 'comprehensive', 'factual', 'analytical'")
    difficulty: Optional[int] = Field(1, ge=1, le=5)

    @validator('question_type')
    def validate_question_type(cls, v):
        allowed_types = ['comprehensive', 'factual', 'analytical', 'application']
        if v not in allowed_types:
            raise ValueError(f'Question type must be one of: {", ".join(allowed_types)}')
        return v

    class Config:
        schema_extra = {
            "example": {
                "num_questions": 5,
                "question_type": "comprehensive",
                "difficulty": 3
            }
        }


class DocumentResponseSchema(BaseModel):
    """Schema for document data in responses"""
    id: int
    user_id: int
    title: str
    description: Optional[str]
    file_path: str
    file_type: str
    file_size: int
    page_count: Optional[int]
    status: str
    gemini_cache_name: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        orm_mode = True
        schema_extra = {
            "example": {
                "id": 1,
                "user_id": 1,
                "title": "Spanish Grammar Guide",
                "description": "Comprehensive grammar guide",
                "file_path": "uploads/documents/1/abc-def.pdf",
                "file_type": "pdf",
                "file_size": 2048576,
                "page_count": 150,
                "status": "ready",
                "gemini_cache_name": "cache_abc123",
                "created_at": "2024-01-20T15:45:00",
                "updated_at": "2024-01-20T15:50:00"
            }
        }


class DocumentListResponseSchema(BaseModel):
    """Schema for document list item"""
    id: int
    title: str
    file_type: str
    file_size: int
    page_count: Optional[int]
    status: str
    created_at: datetime
    has_cache: bool

    class Config:
        orm_mode = True


class QuestionResponseSchema(BaseModel):
    """Schema for generated question"""
    question: str
    answer: str
    page_reference: Optional[int]
    confidence: Optional[float]

    class Config:
        schema_extra = {
            "example": {
                "question": "What are the main uses of the subjunctive mood?",
                "answer": "The subjunctive mood is used to express doubt, wishes, emotions, and hypothetical situations.",
                "page_reference": 45,
                "confidence": 0.92
            }
        }


class DocumentQASchema(BaseModel):
    """Schema for asking questions about a document"""
    question: str = Field(..., min_length=1, max_length=1000)

    @validator('question')
    def validate_question(cls, v):
        if not v.strip():
            raise ValueError('Question cannot be empty')
        return v.strip()

    class Config:
        schema_extra = {
            "example": {
                "question": "What are the key differences between ser and estar?"
            }
        }


class DocumentQAResponseSchema(BaseModel):
    """Schema for document Q&A response"""
    question: str
    answer: str
    relevant_pages: Optional[List[int]]
    confidence: Optional[float]
    sources: Optional[List[str]]

    class Config:
        schema_extra = {
            "example": {
                "question": "What are the key differences between ser and estar?",
                "answer": "Ser is used for permanent characteristics...",
                "relevant_pages": [23, 24, 25],
                "confidence": 0.95,
                "sources": ["Chapter 3: Verb Usage"]
            }
        }


class RefreshCacheSchema(BaseModel):
    """Schema for refreshing document cache"""
    force: bool = Field(default=False, description="Force cache recreation even if valid")

    class Config:
        schema_extra = {
            "example": {
                "force": False
            }
        }


class DocumentStatusResponseSchema(BaseModel):
    """Schema for document processing status"""
    document_id: int
    status: DocumentStatusEnum
    progress: Optional[int] = Field(None, ge=0, le=100, description="Processing progress percentage")
    message: Optional[str]
    cache_ready: bool
    estimated_completion: Optional[datetime]

    class Config:
        schema_extra = {
            "example": {
                "document_id": 1,
                "status": "processing",
                "progress": 65,
                "message": "Analyzing document content...",
                "cache_ready": False,
                "estimated_completion": "2024-01-20T16:00:00"
            }
        }


class DocumentStorageSchema(BaseModel):
    """Schema for user's document storage statistics"""
    total_documents: int
    total_size_bytes: int
    total_size_mb: float
    storage_limit_mb: float
    storage_used_percent: float
    documents_by_type: dict

    class Config:
        schema_extra = {
            "example": {
                "total_documents": 5,
                "total_size_bytes": 10485760,
                "total_size_mb": 10.0,
                "storage_limit_mb": 100.0,
                "storage_used_percent": 10.0,
                "documents_by_type": {
                    "pdf": 3,
                    "epub": 2
                }
            }
        }
