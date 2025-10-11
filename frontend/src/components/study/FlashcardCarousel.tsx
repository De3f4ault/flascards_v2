'use client';

import { useState } from 'react';
import type { Flashcard } from '@/lib/types/flashcard.types';

interface FlashcardCarouselProps {
  cards: Flashcard[];
  currentIndex: number;
  isFlipped: boolean;
  onFlip: () => void;
  onQualityRating: (quality: number) => void;
}

const QUALITY_LABELS = [
  { value: 0, label: 'Again', color: 'bg-red-600 hover:bg-red-700' },
  { value: 1, label: 'Hard', color: 'bg-orange-600 hover:bg-orange-700' },
  { value: 3, label: 'Good', color: 'bg-blue-600 hover:bg-blue-700' },
  { value: 4, label: 'Easy', color: 'bg-green-600 hover:bg-green-700' },
  { value: 5, label: 'Perfect', color: 'bg-emerald-600 hover:bg-emerald-700' },
];

export default function FlashcardCarousel({
  cards,
  currentIndex,
  isFlipped,
  onFlip,
  onQualityRating,
}: FlashcardCarouselProps) {
  const currentCard = cards[currentIndex];

  if (!currentCard) return null;

  return (
    <div className="space-y-6">
      {/* Card */}
      <div 
        onClick={!isFlipped ? onFlip : undefined}
        className={`bg-slate-800 border border-slate-700 rounded-lg p-8 min-h-[400px] flex flex-col justify-center cursor-pointer ${!isFlipped ? 'hover:border-slate-600' : ''}`}
      >
        {/* Card type indicator */}
        <div className="mb-4">
          <span className="px-3 py-1 bg-slate-700 rounded text-xs font-medium text-slate-300">
            {isFlipped ? 'Answer' : 'Question'}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-2xl">
            <p className="text-2xl text-white leading-relaxed">
              {isFlipped ? currentCard.back_text : currentCard.front_text}
            </p>
            
            {isFlipped && currentCard.times_studied > 0 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <span className={`px-3 py-1 rounded text-xs font-medium ${
                  currentCard.learning_state === 'new' ? 'bg-blue-900/30 text-blue-400' :
                  currentCard.learning_state === 'learning' ? 'bg-orange-900/30 text-orange-400' :
                  currentCard.learning_state === 'review' ? 'bg-purple-900/30 text-purple-400' :
                  'bg-green-900/30 text-green-400'
                }`}>
                  {currentCard.learning_state}
                </span>
                <span className="text-sm text-slate-400">
                  Studied {currentCard.times_studied}x · {currentCard.accuracy}% accuracy
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Flip hint */}
        {!isFlipped && (
          <div className="text-center text-sm text-slate-500 mt-4">
            Click or press Space to flip
          </div>
        )}
      </div>

      {/* Quality Rating Buttons (only shown when flipped) */}
      {isFlipped && (
        <div className="space-y-3">
          <p className="text-center text-sm font-medium text-slate-400">
            How well did you know this?
          </p>
          
          <div className="grid grid-cols-5 gap-2">
            {QUALITY_LABELS.map((item) => (
              <button
                key={item.value}
                onClick={() => onQualityRating(item.value)}
                className={`${item.color} text-white rounded-lg p-4 flex flex-col items-center justify-center transition-colors`}
              >
                <span className="text-sm font-bold">{item.label}</span>
                <span className="text-xs opacity-75 mt-1">{item.value}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-2 text-xs text-center text-slate-500">
            <div>Complete blackout</div>
            <div>Incorrect but familiar</div>
            <div>Correct with difficulty</div>
            <div>Correct, slight hesitation</div>
            <div>Immediate recall</div>
          </div>
        </div>
      )}

      {/* Card Counter */}
      <div className="text-center">
        <span className="text-sm text-slate-400">
          Card {currentIndex + 1} of {cards.length}
        </span>
      </div>
    </div>
  );
}