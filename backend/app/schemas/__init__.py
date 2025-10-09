"""
Pydantic Schemas Package
Request/Response validation schemas for API endpoints
"""

from app.schemas.auth_schemas import (
    RegisterSchema,
    LoginSchema,
    UpdateProfileSchema,
    ChangePasswordSchema,
    RefreshTokenSchema,
    UserResponseSchema
)

from app.schemas.deck_schemas import (
    CreateDeckSchema,
    UpdateDeckSchema,
    DeckResponseSchema,
    DeckListResponseSchema
)

from app.schemas.flashcard_schemas import (
    CreateFlashcardSchema,
    UpdateFlashcardSchema,
    BulkCreateSchema,
    FlashcardResponseSchema,
    ReviewCardSchema
)

from app.schemas.study_schemas import (
    StartSessionSchema,
    SubmitReviewSchema,
    StudyCardResponseSchema,
    StudyStatsResponseSchema
)

from app.schemas.chat_schemas import (
    CreateSessionSchema,
    SendMessageSchema,
    UpdateSessionTitleSchema,
    MessageResponseSchema,
    SessionResponseSchema
)

from app.schemas.document_schemas import (
    UploadDocumentSchema,
    GenerateQuestionsSchema,
    DocumentResponseSchema,
    QuestionResponseSchema
)

from app.schemas.mc_schemas import (
    GenerateMCSchema,
    CreateMCCardSchema,
    UpdateMCCardSchema,
    StartMCSessionSchema,
    SubmitMCAnswerSchema,
    MCCardResponseSchema,
    MCSessionResponseSchema
)

__all__ = [
    # Auth schemas
    'RegisterSchema',
    'LoginSchema',
    'UpdateProfileSchema',
    'ChangePasswordSchema',
    'RefreshTokenSchema',
    'UserResponseSchema',

    # Deck schemas
    'CreateDeckSchema',
    'UpdateDeckSchema',
    'DeckResponseSchema',
    'DeckListResponseSchema',

    # Flashcard schemas
    'CreateFlashcardSchema',
    'UpdateFlashcardSchema',
    'BulkCreateSchema',
    'FlashcardResponseSchema',
    'ReviewCardSchema',

    # Study schemas
    'StartSessionSchema',
    'SubmitReviewSchema',
    'StudyCardResponseSchema',
    'StudyStatsResponseSchema',

    # Chat schemas
    'CreateSessionSchema',
    'SendMessageSchema',
    'UpdateSessionTitleSchema',
    'MessageResponseSchema',
    'SessionResponseSchema',

    # Document schemas
    'UploadDocumentSchema',
    'GenerateQuestionsSchema',
    'DocumentResponseSchema',
    'QuestionResponseSchema',

    # MC schemas
    'GenerateMCSchema',
    'CreateMCCardSchema',
    'UpdateMCCardSchema',
    'StartMCSessionSchema',
    'SubmitMCAnswerSchema',
    'MCCardResponseSchema',
    'MCSessionResponseSchema',
]
