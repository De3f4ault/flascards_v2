import Link from 'next/link'
import { ArrowRight, Brain, Zap, Target } from 'lucide-react'

export default function HomePage() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        {/* Hero Section */}
        <div className="container mx-auto px-4 py-20">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
        {/* Logo/Title */}
        <div className="space-y-4">
        <h1 className="text-6xl font-bold tracking-tight">
        Master Any Subject with{' '}
        <span className="bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
        AI-Powered Flashcards
        </span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
        Study smarter with spaced repetition, AI-generated content, and intelligent tracking.
        </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex gap-4 justify-center">
        <Link
        href="/register"
        className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
        >
        Get Started Free
        <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
        href="/login"
        className="inline-flex items-center gap-2 px-8 py-3 rounded-lg border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors"
        >
        Sign In
        </Link>
        </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-24 max-w-5xl mx-auto">
        <FeatureCard
        icon={<Brain className="w-8 h-8 text-primary" />}
        title="AI-Powered Learning"
        description="Generate flashcards from documents, enhance existing cards, and get intelligent hints."
        />
        <FeatureCard
        icon={<Zap className="w-8 h-8 text-primary" />}
        title="Spaced Repetition"
        description="SM-2 algorithm optimizes review timing to maximize retention and minimize study time."
        />
        <FeatureCard
        icon={<Target className="w-8 h-8 text-primary" />}
        title="Progress Tracking"
        description="Detailed analytics and health scores help you focus on cards that need attention."
        />
        </div>
        </div>
        </div>
    )
}

function FeatureCard({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode
    title: string
    description: string
}) {
    return (
        <div className="p-6 rounded-lg border bg-card text-card-foreground shadow-sm hover:shadow-md transition-shadow">
        <div className="mb-4">{icon}</div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
        </div>
    )
}
