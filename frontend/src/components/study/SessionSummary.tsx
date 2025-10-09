// components/study/SessionSummary.tsx - Study Session Results

'use client';

import { motion } from 'framer-motion';
import { useStudyStore } from '@/lib/stores/study.store';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

interface SessionSummaryProps {
  onContinue: () => void;
}

export default function SessionSummary({ onContinue }: SessionSummaryProps) {
  const {
    deckName,
    cards,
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

  // Fire confetti on mount if completed
  useEffect(() => {
    if (completionRate === 100) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [completionRate]);

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  // Get performance message
  const getPerformanceMessage = () => {
    if (averageQuality >= 4.5) return { text: 'Outstanding!', emoji: '🏆', color: 'text-yellow-600' };
    if (averageQuality >= 4) return { text: 'Excellent!', emoji: '🎉', color: 'text-green-600' };
    if (averageQuality >= 3) return { text: 'Good Job!', emoji: '👍', color: 'text-blue-600' };
    if (averageQuality >= 2) return { text: 'Keep Practicing!', emoji: '💪', color: 'text-orange-600' };
    return { text: 'Review Needed', emoji: '📚', color: 'text-red-600' };
  };

  const performance = getPerformanceMessage();

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-8"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="text-6xl mb-4"
          >
            {performance.emoji}
          </motion.div>
          <h1 className={`text-3xl font-bold ${performance.color} mb-2`}>
            {performance.text}
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            You completed your study session for <strong>{deckName}</strong>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-xl p-4 text-center border border-violet-200 dark:border-violet-800">
            <div className="text-3xl font-bold text-violet-600 dark:text-violet-400">
              {cardsStudied}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Cards Studied
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-4 text-center border border-blue-200 dark:border-blue-800">
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {averageQuality.toFixed(1)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Avg Quality
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 text-center border border-green-200 dark:border-green-800">
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {completionRate}%
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Completion
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-4 text-center border border-orange-200 dark:border-orange-800">
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
              {formatTime(sessionDuration)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Duration
            </div>
          </div>
        </div>

        {/* Quality Distribution */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            Quality Distribution
          </h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-20 text-sm font-medium text-slate-600 dark:text-slate-400">
                Perfect
              </div>
              <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${(qualityDistribution.perfect / cardsStudied) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                />
              </div>
              <div className="w-12 text-sm font-bold text-slate-700 dark:text-slate-300 text-right">
                {qualityDistribution.perfect}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-20 text-sm font-medium text-slate-600 dark:text-slate-400">
                Easy
              </div>
              <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                <motion.div
                  className="h-full bg-green-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${(qualityDistribution.easy / cardsStudied) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                />
              </div>
              <div className="w-12 text-sm font-bold text-slate-700 dark:text-slate-300 text-right">
                {qualityDistribution.easy}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-20 text-sm font-medium text-slate-600 dark:text-slate-400">
                Good
              </div>
              <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                <motion.div
                  className="h-full bg-blue-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${(qualityDistribution.good / cardsStudied) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                />
              </div>
              <div className="w-12 text-sm font-bold text-slate-700 dark:text-slate-300 text-right">
                {qualityDistribution.good}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-20 text-sm font-medium text-slate-600 dark:text-slate-400">
                Hard
              </div>
              <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                <motion.div
                  className="h-full bg-orange-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${(qualityDistribution.hard / cardsStudied) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                />
              </div>
              <div className="w-12 text-sm font-bold text-slate-700 dark:text-slate-300 text-right">
                {qualityDistribution.hard}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-20 text-sm font-medium text-slate-600 dark:text-slate-400">
                Again
              </div>
              <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                <motion.div
                  className="h-full bg-red-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${(qualityDistribution.again / cardsStudied) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                />
              </div>
              <div className="w-12 text-sm font-bold text-slate-700 dark:text-slate-300 text-right">
                {qualityDistribution.again}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onContinue}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg transition-all"
          >
            Back to Deck
          </motion.button>
        </div>

        {/* Motivational Message */}
        {averageQuality >= 4 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-center"
          >
            <p className="text-sm text-green-700 dark:text-green-400">
              💡 <strong>Great retention!</strong> Your next review intervals have been optimized for long-term memory.
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}