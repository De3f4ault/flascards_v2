// Re-export all types
export * from './auth'
export * from './deck'
export * from './flashcard'
export * from './study'
export * from './chat'
export * from './api'

// Common types
export type LearningState = 'new' | 'learning' | 'review' | 'mastered'
export type StudyMode = 'sm2' | 'random' | 'difficulty_asc' | 'difficulty_desc' | 'accuracy_asc' | 'accuracy_desc' | 'least_studied' | 'newest' | 'oldest'
export type Difficulty = 'easy' | 'medium' | 'hard'

// Utility types
export type WithId<T> = T & { id: number }
export type WithTimestamps<T> = T & {
    created_at: string
    updated_at?: string
}

// Pagination
export interface PaginationParams {
    page?: number
    per_page?: number
}

export interface PaginationMeta {
    page: number
    per_page: number
    total_items: number
    total_pages: number
    has_next: boolean
    has_prev: boolean
    next_page?: number
    prev_page?: number
}

export interface PaginatedData<T> {
    items: T[]
    pagination: PaginationMeta
}
