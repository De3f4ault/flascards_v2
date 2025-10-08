import { StudyMode } from './index'
import { Flashcard } from './flashcard'

export interface StudySessionConfig {
    study_mode: StudyMode
    card_limit?: number
    interaction_mode?: 'flip' | 'type' | 'multiple_choice'
}

export interface StudySession {
    deck_id: number
    cards: Flashcard[]
    config: StudySessionConfig
    current_index: number
    correct_count: number
    total_studied: number
}

export interface ReviewForecast {
    date: string
    count: number
}

export interface StudyDashboard {
    deck: any
    statistics: any
    due_cards: {
        count: number
        preview: Flashcard[]
    }
    new_cards: {
        count: number
        preview: Flashcard[]
    }
    learning_cards: {
        count: number
        preview: Flashcard[]
    }
    review_cards: {
        count: number
        preview: Flashcard[]
    }
    mastered_cards: {
        count: number
        preview: Flashcard[]
    }
    forecast: ReviewForecast[]
}

export interface CardsByState {
    by_state: {
        new: {
            count: number
            cards: Flashcard[]
        }
        learning: {
            count: number
            cards: Flashcard[]
        }
        review: {
            count: number
            cards: Flashcard[]
        }
        mastered: {
            count: number
            cards: Flashcard[]
        }
    }
}
