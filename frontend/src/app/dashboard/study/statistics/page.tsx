'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import apiClient from '@/lib/api/client';

interface StudyStatistics {
  total_cards: number;
  new_cards: number;
  learning_cards: number;
  review_cards: number;
  mastered_cards: number;
  due_today: number;
  avg_accuracy: number;
  avg_ease_factor: number;
  total_study_sessions: number;
  retention_rate: number;
}

export default function StudyStatisticsPage() {
  const searchParams = useSearchParams();
  const deckId = searchParams.get('deckId');
  
  const [stats, setStats] = useState<StudyStatistics | null>(null);
  const [deckName, setDeckName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!deckId) {
      setLoading(false);
      return;
    }

    const fetchStatistics = async () => {
      try {
        const [statsResponse, deckResponse] = await Promise.all([
          apiClient.get(`/study/${deckId}/statistics`),
          apiClient.get(`/decks/${deckId}`),
        ]);

        setStats(statsResponse.data.statistics);
        setDeckName(deckResponse.data.name);
      } catch (error) {
        console.error('Error fetching statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, [deckId]);

  if (!deckId) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h1 className="text-2xl font-bold text-white mb-4">
          No Deck Selected
        </h1>
        <p className="text-slate-400">
          Please select a deck to view statistics.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-slate-400">Loading statistics...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h1 className="text-2xl font-bold text-white mb-4">
          No Statistics Available
        </h1>
        <p className="text-slate-400">
          Start studying to see your progress.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Study Statistics
        </h1>
        <p className="text-slate-400">
          {deckName}
        </p>
      </div>

      {/* Card Distribution */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold text-white mb-4">
          Card Distribution
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-blue-400">
              {stats.new_cards}
            </div>
            <div className="text-xs text-slate-400 mt-1">New</div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-orange-400">
              {stats.learning_cards}
            </div>
            <div className="text-xs text-slate-400 mt-1">Learning</div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-purple-400">
              {stats.review_cards}
            </div>
            <div className="text-xs text-slate-400 mt-1">Review</div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-green-400">
              {stats.mastered_cards}
            </div>
            <div className="text-xs text-slate-400 mt-1">Mastered</div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-white">
              {stats.total_cards}
            </div>
            <div className="text-xs text-slate-400 mt-1">Total</div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">
          Performance Metrics
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <div className="text-sm text-slate-400 mb-1">Due Today</div>
            <div className="text-2xl font-bold text-blue-400">
              {stats.due_today}
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <div className="text-sm text-slate-400 mb-1">Avg Accuracy</div>
            <div className="text-2xl font-bold text-green-400">
              {stats.avg_accuracy.toFixed(1)}%
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <div className="text-sm text-slate-400 mb-1">Ease Factor</div>
            <div className="text-2xl font-bold text-purple-400">
              {stats.avg_ease_factor.toFixed(2)}
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <div className="text-sm text-slate-400 mb-1">Retention</div>
            <div className="text-2xl font-bold text-yellow-400">
              {stats.retention_rate.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}