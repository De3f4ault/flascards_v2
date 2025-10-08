export interface User {
    id: number
    email: string
    username: string
    ai_enabled: boolean
    created_at: string
}

export interface AuthTokens {
    token: string
    refresh_token?: string
}

export interface LoginCredentials {
    email: string
    password: string
}

export interface RegisterData {
    email: string
    username: string
    password: string
    confirm_password: string
}

export interface ChangePasswordData {
    current_password: string
    new_password: string
    confirm_password: string
}

export interface UpdateProfileData {
    username?: string
    email?: string
}

export interface UserStats {
    total_decks: number
    total_cards: number
    total_study_sessions: number
    cards_studied_today: number
    streak_days: number
    avg_accuracy: number
    total_ai_generations?: number
}

export interface AuthState {
    user: User | null
    token: string | null
    isAuthenticated: boolean
    isLoading: boolean
}
