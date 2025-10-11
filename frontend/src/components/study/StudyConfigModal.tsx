'use client';

import { useState } from 'react';
import type { StudyMode } from '@/lib/types/study.types';

interface StudyConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (config: StudyConfig) => void;
  deckName: string;
  totalCards: number;
  dueCards: number;
}

export interface StudyConfig {
  studyMode: StudyMode;
  cardLimit: number | null;
  timerEnabled: boolean;
  timerSeconds: number;
}

const STUDY_MODES = [
  {
    value: 'sm2' as StudyMode,
    label: 'Smart Review (SM-2)',
    description: 'Cards due for review using spaced repetition',
    recommended: true,
  },
  {
    value: 'all' as StudyMode,
    label: 'All Cards',
    description: 'Review the entire deck in order',
  },
  {
    value: 'new' as StudyMode,
    label: 'New Cards Only',
    description: 'Cards you haven\'t studied yet',
  },
  {
    value: 'difficult' as StudyMode,
    label: 'Difficult Cards',
    description: 'Focus on cards with low accuracy',
  },
  {
    value: 'random' as StudyMode,
    label: 'Random Shuffle',
    description: 'Study cards in random order',
  },
];

export default function StudyConfigModal({
  isOpen,
  onClose,
  onStart,
  deckName,
  totalCards,
  dueCards,
}: StudyConfigModalProps) {
  const [studyMode, setStudyMode] = useState<StudyMode>('sm2');
  const [cardLimit, setCardLimit] = useState<number | null>(null);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(30);

  const handleStart = () => {
    onStart({
      studyMode,
      cardLimit,
      timerEnabled,
      timerSeconds,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg max-w-2xl w-full border border-slate-700 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">
                Configure Study Session
              </h2>
              <p className="text-sm text-slate-400">
                Studying: <strong>{deckName}</strong> · {totalCards} cards · {dueCards} due
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Study Mode Selection */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-3">
              Study Mode
            </label>
            <div className="space-y-2">
              {STUDY_MODES.map((mode) => (
                <button
                  key={mode.value}
                  onClick={() => setStudyMode(mode.value)}
                  className={`w-full p-4 rounded-lg border-2 transition-colors text-left ${
                    studyMode === mode.value
                      ? 'border-blue-600 bg-blue-900/20'
                      : 'border-slate-700 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">
                          {mode.label}
                        </span>
                        {mode.recommended && (
                          <span className="px-2 py-0.5 bg-green-900/30 text-green-400 text-xs font-semibold rounded-full">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400 mt-1">
                        {mode.description}
                      </p>
                    </div>
                    {studyMode === mode.value && (
                      <svg className="w-6 h-6 text-blue-600 flex-shrink-0 ml-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Card Limit */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-3">
              Card Limit (Optional)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="number"
                min="1"
                max={totalCards}
                value={cardLimit || ''}
                onChange={(e) => setCardLimit(e.target.value ? parseInt(e.target.value) : null)}
                placeholder="No limit"
                className="flex-1 px-4 py-3 border border-slate-700 rounded-lg bg-slate-900 text-white focus:outline-none focus:border-blue-600"
              />
              <button
                onClick={() => setCardLimit(null)}
                className="px-4 py-3 text-sm font-medium text-blue-400 hover:bg-slate-700 rounded-lg transition-colors"
              >
                Clear
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Limit the number of cards in this session. Leave empty to study all available cards.
            </p>
          </div>

          {/* Timer Settings */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-slate-300">
                Card Timer
              </label>
              <button
                onClick={() => setTimerEnabled(!timerEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  timerEnabled ? 'bg-blue-600' : 'bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    timerEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {timerEnabled && (
              <div className="space-y-3">
                <input
                  type="range"
                  min="10"
                  max="120"
                  step="5"
                  value={timerSeconds}
                  onChange={(e) => setTimerSeconds(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Time per card:</span>
                  <span className="font-semibold text-blue-400">
                    {timerSeconds} seconds
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  A timer will show on each card to encourage quick recall.
                </p>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="p-4 bg-slate-900 rounded-lg border border-slate-700">
            <h4 className="text-sm font-semibold text-slate-300 mb-2">
              Session Summary
            </h4>
            <div className="space-y-1 text-sm text-slate-400">
              <div className="flex justify-between">
                <span>Study mode:</span>
                <span className="font-medium text-white">
                  {STUDY_MODES.find((m) => m.value === studyMode)?.label}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Cards to study:</span>
                <span className="font-medium text-white">
                  {cardLimit || 'All available'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Timer:</span>
                <span className="font-medium text-white">
                  {timerEnabled ? `${timerSeconds}s per card` : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-700 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 border border-slate-600 rounded-lg text-slate-300 font-semibold hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleStart}
            className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
          >
            Start Studying
          </button>
        </div>
      </div>
    </div>
  );
}