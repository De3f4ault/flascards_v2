'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/hooks/use-auth'
import { UserPlus } from 'lucide-react'

export default function RegisterPage() {
    const { register, isRegistering, registerError } = useAuth()
    const [formData, setFormData] = useState({
        email: '',
        username: '',
        password: '',
        confirm_password: '',
    })
    const [localError, setLocalError] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setLocalError('')

        // Validate passwords match
        if (formData.password !== formData.confirm_password) {
            setLocalError('Passwords do not match')
            return
        }

        // Validate password length
        if (formData.password.length < 6) {
            setLocalError('Password must be at least 6 characters')
            return
        }

        register(formData)
    }

    const error = localError || registerError?.message

    return (
        <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Create Account</h1>
        <p className="text-muted-foreground">Start your learning journey today</p>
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

        {/* Username */}
        <div className="space-y-2">
        <label htmlFor="username" className="text-sm font-medium">
        Username
        </label>
        <input
        id="username"
        type="text"
        required
        value={formData.username}
        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
        className="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        placeholder="johndoe"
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
        minLength={6}
        />
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
        <label htmlFor="confirm_password" className="text-sm font-medium">
        Confirm Password
        </label>
        <input
        id="confirm_password"
        type="password"
        required
        value={formData.confirm_password}
        onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
        className="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        placeholder="••••••••"
        minLength={6}
        />
        </div>

        {/* Error Message */}
        {error && (
            <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
            </div>
        )}

        {/* Submit Button */}
        <button
        type="submit"
        disabled={isRegistering}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
        {isRegistering ? (
            <>
            <span className="animate-spin">⏳</span>
            Creating account...
            </>
        ) : (
            <>
            <UserPlus className="w-4 h-4" />
            Create Account
            </>
        )}
        </button>
        </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="text-primary hover:underline font-medium">
        Sign in
        </Link>
        </p>
        </div>
    )
}
