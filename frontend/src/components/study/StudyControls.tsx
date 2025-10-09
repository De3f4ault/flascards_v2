// components/study/StudyControls.tsx - Study Session Controls

'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

interface StudyControlsProps {
  currentIndex: number;
  totalCards: number;
  cardsRemaining: number;
  isFlipped: boolean;
  onEndSession: () => void;
  onPrevious?: () => void;
}

export default function StudyControls({
  currentIndex,
  totalCards,
  cardsRemaining,
  isFlipped,
  onEndSession,
  onPrevious,
}: StudyControlsProps) {
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  return (
    <div className="mt-8">
      {/* Control Buttons */}
      <div className="flex items-center justify-between">
        {/* Previous Button */}
        <button
          onClick={onPrevious}
          disabled={!onPrevious}
          className="p-3 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <svg className="w-5 h-5 text-slate-700 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Session Info */}
        <div className="flex items-center space-x-6 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">
              {cardsRemaining}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Remaining
            </div>
          </div>

          <div className="w-px h-12 bg-slate-200 dark:bg-slate-700" />

          <div className="text-center">
            <div className="text-2xl font-bold text-slate-700 dark:text-slate-300">
              {currentIndex + 1}/{totalCards}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Current Card
            </div>
          </div>
        </div>

        {/* End Session Button */}
        <button
          onClick={() => setShowEndConfirm(true)}
          className="px-4 py-3 rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium transition-colors"
        >
          End Session
        </button>
      </div>

      {/* End Session Confirmation Modal */}
      {showEndConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-700 shadow-2xl"
          >
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  End Study Session?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  You have <strong>{cardsRemaining}</strong> card{cardsRemaining !== 1 ? 's' : ''} remaining. 
                  Your progress will be saved, but you won't complete this session.
                </p>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowEndConfirm(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Continue
                  </button>
                  <button
                    onClick={() => {
                      setShowEndConfirm(false);
                      onEndSession();
                    }}
                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                  >
                    End Session
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}