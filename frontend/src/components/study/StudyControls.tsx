'use client';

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
          className="p-3 rounded-lg border border-slate-700 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Session Info */}
        <div className="flex items-center gap-6 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">
              {cardsRemaining}
            </div>
            <div className="text-xs text-slate-500">
              Remaining
            </div>
          </div>

          <div className="w-px h-12 bg-slate-700" />

          <div className="text-center">
            <div className="text-2xl font-bold text-slate-300">
              {currentIndex + 1}/{totalCards}
            </div>
            <div className="text-xs text-slate-500">
              Current Card
            </div>
          </div>
        </div>

        {/* End Session Button */}
        <button
          onClick={() => setShowEndConfirm(true)}
          className="px-4 py-3 rounded-lg border border-red-800 text-red-400 hover:bg-red-900/20 font-medium transition-colors"
        >
          End Session
        </button>
      </div>

      {/* End Session Confirmation Modal */}
      {showEndConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full border border-slate-700">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white mb-2">
                  End Study Session?
                </h3>
                <p className="text-sm text-slate-400 mb-4">
                  You have <strong>{cardsRemaining}</strong> card{cardsRemaining !== 1 ? 's' : ''} remaining. 
                  Your progress will be saved, but you won't complete this session.
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowEndConfirm(false)}
                    className="flex-1 px-4 py-2 border border-slate-600 rounded-lg text-slate-300 font-medium hover:bg-slate-700 transition-colors"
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
          </div>
        </div>
      )}
    </div>
  );
}