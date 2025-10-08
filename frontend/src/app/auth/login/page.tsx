'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/hooks/use-auth'
import { LogIn } from 'lucide-react'

export default function LoginPage() {
    const { login, isLoggingIn, loginError } = useAuth()
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        login(formData)
    }

    return (
        <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Welcome Back</h1>
        <p className="text-muted-foreground">Sign in to continue your learning journey</p>
        </div>

        {/* Form Card */}
        <div className="rounded-lg border bg-card p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium">
        Email
        </label>
        <input
        id="email"
        type="email"
        required
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        className="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        placeholder="you@example.com"
        />
        </div>

        {/* Password */}
        <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium">
        Password
        </label>
        <input
        id="password"
        type="password"
        required
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        className="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        placeholder="••••••••"
        />
        </div>

        {/* Error Message */}
        {loginError && (
            <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {loginError.message || 'Failed to login. Please check your credentials.'}
            </div>
        )}

        {/* Submit Button */}
        <button
        type="submit"
        disabled={isLoggingIn}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
        {isLoggingIn ? (
            <>
            <span className="animate-spin">⏳</span>
            Signing in...
            </>
        ) : (
            <>
            <LogIn className="w-4 h-4" />
            Sign In
            </>
        )}
        </button>
        </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground">
        Don't have an account?{' '}
        <Link href="/register" className="text-primary hover:underline font-medium">
        Create one
        </Link>
        </p>
        </div>
    )
}
