'use client';

import { useStudyStore } from '@/lib/stores/study.store';

interface SessionSummaryProps {
  onContinue: () => void;
}

export default function SessionSummary({ onContinue }: SessionSummaryProps) {
  const {
    deckName,
    cardsStudied,
    qualityRatings,
    getAverageQuality,
    getSessionDuration,
    getCompletionRate,
  } = useStudyStore();

  const averageQuality = getAverageQuality();
  const sessionDuration = getSessionDuration();
  const completionRate = getCompletionRate();

  // Calculate quality distribution
  const qualityDistribution = {
    perfect: qualityRatings.filter((q) => q === 5).length,
    easy: qualityRatings.filter((q) => q === 4).length,
    good: qualityRatings.filter((q) => q === 3).length,
    hard: qualityRatings.filter((q) => q === 1).length,
    again: qualityRatings.filter((q) => q === 0).length,
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  // Get performance message
  const getPerformanceMessage = () => {
    if (averageQuality >= 4.5) return { text: 'Outstanding!', color: 'text-yellow-500' };
    if (averageQuality >= 4) return { text: 'Excellent!', color: 'text-green-500' };
    if (averageQuality >= 3) return { text: 'Good Job!', color: 'text-blue-500' };
    if (averageQuality >= 2) return { text: 'Keep Practicing!', color: 'text-orange-500' };
    return { text: 'Review Needed', color: 'text-red-500' };
  };

  const performance = getPerformanceMessage();

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className={`text-3xl font-bold ${performance.color} mb-2`}>
            {performance.text}
          </h1>
          <p className="text-slate-400">
            You completed your study session for <strong>{deckName}</strong>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-violet-400">
              {cardsStudied}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Cards Studied
            </div>
          </div>

          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-blue-400">
              {averageQuality.toFixed(1)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Avg Quality
            </div>
          </div>

          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-green-400">
              {completionRate}%
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Completion
            </div>
          </div>

          <div className="bg-slate-900 rounded-lg p-4 text-center border border-slate-700">
            <div className="text-3xl font-bold text-orange-400">
              {formatTime(sessionDuration)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Duration
            </div>
          </div>
        </div>

        {/* Quality Distribution */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">
            Quality Distribution
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Perfect', count: qualityDistribution.perfect, color: 'bg-emerald-600' },
              { label: 'Easy', count: qualityDistribution.easy, color: 'bg-green-600' },
              { label: 'Good', count: qualityDistribution.good, color: 'bg-blue-600' },
              { label: 'Hard', count: qualityDistribution.hard, color: 'bg-orange-600' },
              { label: 'Again', count: qualityDistribution.again, color: 'bg-red-600' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-20 text-sm text-slate-400">
                  {item.label}
                </div>
                <div className="flex-1 bg-slate-700 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full ${item.color}`}
                    style={{ width: `${(item.count / cardsStudied) * 100}%` }}
                  />
                </div>
                <div className="w-12 text-sm font-bold text-white text-right">
                  {item.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <button
          onClick={onContinue}
          className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          Back to Deck
        </button>

        {/* Motivational Message */}
        {averageQuality >= 4 && (
          <div className="mt-6 p-4 bg-green-900/20 border border-green-800 rounded-lg text-center">
            <p className="text-sm text-green-400">
              💡 <strong>Great retention!</strong> Your next review intervals have been optimized for long-term memory.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}