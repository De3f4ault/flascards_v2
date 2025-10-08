export interface Deck {
    id: number
    name: string
    description: string
    is_public: boolean
    user_id: number
    total_cards: number
    created_at: string
    updated_at?: string
}

export interface DeckSummary {
    id: number
    name: string
    description: string
    is_public: boolean
    total_cards: number
    cards_due?: number
    created_at: string
}

export interface DeckDetailed extends Deck {
    cards_statistics?: CardStatistics
    study_statistics?: StudyStatistics
    is_owner: boolean
}

export interface CardStatistics {
    total: number
    new: number
    learning: number
    review: number
    mastered: number
    due_today: number
}

export interface StudyStatistics {
    total_cards: number
    new_cards: number
    learning_cards: number
    review_cards: number
    mastered_cards: number
    due_today: number
    studied_cards: number
    unstudied_cards: number
    avg_accuracy: number
    avg_ease_factor: number
    total_study_sessions: number
    retention_rate: number
    cards_needing_review: number
}

export interface DifficultyDistribution {
    easy: number
    medium: number
    hard: number
}

export interface CreateDeckData {
    name: string
    description?: string
    is_public?: boolean
}

export interface UpdateDeckData {
    name?: string
    description?: string
    is_public?: boolean
}

export interface DuplicateDeckData {
    name: string
}

export interface DeckExport {
    deck: Deck
    cards: any[]
    statistics?: StudyStatistics
}
