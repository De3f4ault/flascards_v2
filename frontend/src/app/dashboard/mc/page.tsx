'use client';

import { useRouter } from 'next/navigation';
import { useDecks } from '@/lib/hooks/useDecks';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function MCPage() {
  const router = useRouter();
  const { data: decksData, isLoading } = useDecks();

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Multiple Choice Questions</h1>
          <p className="text-slate-400 mt-1">AI-powered practice questions</p>
        </div>
        <Button onClick={() => router.push('/dashboard/mc/generate')}>
          Generate Questions
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <button
          onClick={() => router.push('/dashboard/mc/generate')}
          className="p-6 bg-slate-800 border border-slate-700 rounded hover:border-blue-600 transition-colors text-left"
        >
          <h3 className="text-lg font-semibold text-white mb-2">Generate Questions</h3>
          <p className="text-sm text-slate-400">Create AI-powered MC questions</p>
        </button>

        <button
          onClick={() => router.push('/dashboard/mc/metrics')}
          className="p-6 bg-slate-800 border border-slate-700 rounded hover:border-blue-600 transition-colors text-left"
        >
          <h3 className="text-lg font-semibold text-white mb-2">View Metrics</h3>
          <p className="text-sm text-slate-400">Track your performance</p>
        </button>

        <button
          onClick={() => router.push('/dashboard/decks')}
          className="p-6 bg-slate-800 border border-slate-700 rounded hover:border-blue-600 transition-colors text-left"
        >
          <h3 className="text-lg font-semibold text-white mb-2">Browse Decks</h3>
          <p className="text-sm text-slate-400">Start studying from your decks</p>
        </button>
      </div>

      {/* Decks with MC Questions */}
      <div className="bg-slate-800 border border-slate-700 rounded p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Your Decks</h2>
        {isLoading ? (
          <p className="text-slate-400">Loading decks...</p>
        ) : decksData?.decks && decksData.decks.length > 0 ? (
          <div className="space-y-3">
            {decksData.decks.map((deck) => (
              <Link
                key={deck.id}
                href={`/dashboard/decks/${deck.id}`}
                className="block p-4 bg-slate-900 border border-slate-700 rounded hover:border-slate-600 transition-colors"
              >
                <h3 className="font-semibold text-white">{deck.name}</h3>
                {deck.description && (
                  <p className="text-sm text-slate-400 mt-1">{deck.description}</p>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-slate-400 mb-4">No decks yet</p>
            <Button onClick={() => router.push('/dashboard/decks')}>
              Create Your First Deck
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}