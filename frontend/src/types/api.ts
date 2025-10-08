export interface ApiResponse<T = any> {
    success: boolean
    data?: T
    message?: string
    error?: string
}

export interface ApiError {
    message: string
    status?: number
    data?: any
}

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

export interface PaginatedResponse<T> {
    items: T[]
    pagination: PaginationMeta
}
