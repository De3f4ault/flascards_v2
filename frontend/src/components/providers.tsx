'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useUIStore } from '@/lib/stores/ui.store'

export function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(
        () =>
        new QueryClient({
            defaultOptions: {
                queries: {
                    staleTime: 60 * 1000, // 1 minute
                    retry: 1,
                },
            },
        })
    )

    const initializeAuth = useAuthStore((state) => state.initialize)
    const theme = useUIStore((state) => state.theme)
    const setTheme = useUIStore((state) => state.setTheme)

    // Initialize auth on mount
    useEffect(() => {
        initializeAuth()
    }, [initializeAuth])

    // Apply theme on mount and when it changes
    useEffect(() => {
        const root = window.document.documentElement
        root.classList.remove('light', 'dark')

        if (theme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
    root.classList.add(systemTheme)
        } else {
            root.classList.add(theme)
        }
    }, [theme])

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
