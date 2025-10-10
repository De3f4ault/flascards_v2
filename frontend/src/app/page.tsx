'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useRouter } from 'next/navigation';

export default function LandingPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-slate-900">
      <nav className="border-b border-slate-700 bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">FlashFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="px-4 py-2 text-sm text-slate-300 hover:text-white">
              Sign In
            </Link>
            <Link href="/auth/register" className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-white mb-6">
            Master Anything with AI-Powered Flashcards
          </h1>
          <p className="text-xl text-slate-400 mb-8 max-w-3xl mx-auto">
            FlashFlow uses spaced repetition and AI to help you learn faster and remember longer.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/register" className="px-8 py-4 text-lg bg-blue-600 text-white rounded hover:bg-blue-700">
              Start Learning Free
            </Link>
            <Link href="/auth/login" className="px-8 py-4 text-lg bg-slate-800 text-white rounded border border-slate-700 hover:bg-slate-700">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-slate-800">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-16">
            Everything You Need to Learn
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-lg bg-slate-900 border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-2">Smart Flashcards</h3>
              <p className="text-slate-400">AI-powered cards that adapt to your learning pace.</p>
            </div>
            <div className="p-8 rounded-lg bg-slate-900 border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-2">Track Progress</h3>
              <p className="text-slate-400">Detailed analytics to see your improvement.</p>
            </div>
            <div className="p-8 rounded-lg bg-slate-900 border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-2">AI Assistant</h3>
              <p className="text-slate-400">Chat with AI to generate cards and study smarter.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-8 px-6 border-t border-slate-700">
        <div className="max-w-7xl mx-auto text-center text-slate-400">
          <p>&copy; 2024 FlashFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}