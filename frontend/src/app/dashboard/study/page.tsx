'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/lib/api/client';
import Link from 'next/link';

interface Deck {
  id: number;
  name: string;
  card_count: number;
  cards_due_today?: number;
}

export default function StudyPage() {
  const router = useRouter();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDecks = async () => {
      try {
        const response = await apiClient.get('/decks');
        setDecks(response.data.decks || []);
      } catch (error) {
        console.error('Error fetching decks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDecks();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-slate-400">Loading decks...</div>
      </div>
    );
  }

  if (decks.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <h1 className="text-3xl font-bold text-white mb-4">
          No Decks Available
        </h1>
        <p className="text-slate-400 mb-6">
          Create a deck and add flashcards to start studying.
        </p>
        <Link
          href="/dashboard/decks/new"
          className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          Create Your First Deck
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Study Sessions
        </h1>
        <p className="text-slate-400">
          Select a deck to begin studying with spaced repetition
        </p>
      </div>

      <div className="grid gap-4">
        {decks.map((deck) => (
          <div
            key={deck.id}
            className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-slate-600 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-2">
                  {deck.name}
                </h3>
                <div className="flex items-center gap-4 text-sm text-slate-400">
                  <span>{deck.card_count} cards</span>
                  {deck.cards_due_today !== undefined && (
                    <span className="text-blue-400 font-medium">
                      {deck.cards_due_today} due today
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => router.push(`/dashboard/study/${deck.id}`)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
              >
                Study Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}