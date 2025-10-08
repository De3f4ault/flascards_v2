export interface ChatSession {
    id: number
    user_id: number
    title: string
    document_id?: number
    created_at: string
    updated_at?: string
    message_count?: number
    last_message?: string
}

export interface ChatMessage {
    id: number
    session_id: number
    role: 'user' | 'assistant'
    content: string
    image_path?: string
    created_at: string
}

export interface CreateSessionData {
    title?: string
    document_id?: number
}

export interface SendMessageData {
    content: string
    image?: File
}

export interface UpdateSessionTitleData {
    title: string
}
