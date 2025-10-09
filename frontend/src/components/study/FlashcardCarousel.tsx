// components/study/FlashcardCarousel.tsx - 3D Card Carousel

'use client';

import { useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import type { Flashcard } from '@/lib/types/flashcard.types';

interface FlashcardCarouselProps {
  cards: Flashcard[];
  currentIndex: number;
  isFlipped: boolean;
  onFlip: () => void;
  onQualityRating: (quality: number) => void;
}

const QUALITY_LABELS = [
  { value: 0, label: 'Again', description: 'Complete blackout', color: 'bg-red-600', emoji: '❌' },
  { value: 1, label: 'Hard', description: 'Incorrect but familiar', color: 'bg-orange-600', emoji: '😰' },
  { value: 3, label: 'Good', description: 'Correct with difficulty', color: 'bg-blue-600', emoji: '👍' },
  { value: 4, label: 'Easy', description: 'Correct after hesitation', color: 'bg-green-600', emoji: '😊' },
  { value: 5, label: 'Perfect', description: 'Immediate recall', color: 'bg-emerald-600', emoji: '🎯' },
];

const SWIPE_THRESHOLD = 150;
const SWIPE_VELOCITY_THRESHOLD = 500;

export default function FlashcardCarousel({
  cards,
  currentIndex,
  isFlipped,
  onFlip,
  onQualityRating,
}: FlashcardCarouselProps) {
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-15, 0, 15]);
  const opacity = useTransform(x, [-300, -150, 0, 150, 300], [0.5, 0.8, 1, 0.8, 0.5]);

  const currentCard = cards[currentIndex];
  const nextCard = cards[currentIndex + 1];
  const nextNextCard = cards[currentIndex + 2];

  if (!currentCard) return null;

  // Handle swipe gesture
  const handleDragEnd = (_: any, info: PanInfo) => {
    const { offset, velocity } = info;
    
    // Check if swipe is strong enough
    if (Math.abs(offset.x) > SWIPE_THRESHOLD || Math.abs(velocity.x) > SWIPE_VELOCITY_THRESHOLD) {
      if (offset.x > 0) {
        // Swipe right - Easy (5)
        setExitDirection('right');
        onQualityRating(5);
      } else {
        // Swipe left - Again (0)
        setExitDirection('left');
        onQualityRating(0);
      }
    }
  };

  return (
    <div className="relative" style={{ perspective: '1000px' }}>
      {/* Card Stack Container */}
      <div className="relative h-[500px]">
        {/* Next-next card (index + 2) - furthest back */}
        {nextNextCard && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ scale: 0.85, y: 40, opacity: 0.3 }}
            animate={{ scale: 0.85, y: 40, opacity: 0.3 }}
          >
            <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 rounded-2xl shadow-lg" />
          </motion.div>
        )}

        {/* Next card (index + 1) - middle layer */}
        {nextCard && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ scale: 0.92, y: 20, opacity: 0.6 }}
            animate={{ scale: 0.92, y: 20, opacity: 0.6 }}
          >
            <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-600 dark:to-slate-700 rounded-2xl shadow-xl" />
          </motion.div>
        )}

        {/* Active card - top layer */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.7}
          onDragEnd={handleDragEnd}
          style={{ x, rotate, opacity }}
          exit={
            exitDirection
              ? {
                  x: exitDirection === 'left' ? -500 : 500,
                  rotate: exitDirection === 'left' ? -20 : 20,
                  opacity: 0,
                  transition: { duration: 0.4 },
                }
              : undefined
          }
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          <motion.div
            className="relative w-full h-full rounded-2xl shadow-2xl"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.6, ease: [0.43, 0.13, 0.23, 0.96] }}
            onClick={!isFlipped ? onFlip : undefined}
          >
            {/* Card Front */}
            <div
              className="absolute inset-0 bg-gradient-to-br from-violet-600 via-purple-600 to-violet-700 rounded-2xl p-8 flex flex-col items-center justify-center text-white"
              style={{ backfaceVisibility: 'hidden' }}
            >
              {/* Card type indicator */}
              <div className="absolute top-6 left-6">
                <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold">
                  Question
                </span>
              </div>

              {/* Flip hint */}
              {!isFlipped && (
                <motion.div
                  className="absolute bottom-6 left-1/2 -translate-x-1/2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="flex items-center space-x-2 text-white/70 text-sm">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                    <span>Click or press Space to flip</span>
                  </div>
                </motion.div>
              )}

              {/* Front content */}
              <div className="text-center max-w-lg">
                <p className="text-2xl md:text-3xl font-semibold leading-relaxed">
                  {currentCard.front_text}
                </p>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
            </div>

            {/* Card Back */}
            <div
              className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 rounded-2xl p-8 flex flex-col"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              {/* Card type indicator */}
              <div className="absolute top-6 left-6">
                <span className="px-3 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 rounded-full text-xs font-semibold">
                  Answer
                </span>
              </div>

              {/* Back content */}
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center max-w-lg">
                  <p className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white leading-relaxed mb-4">
                    {currentCard.back_text}
                  </p>
                  
                  {/* Learning state badge */}
                  <div className="flex items-center justify-center space-x-2 mt-6">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        currentCard.learning_state === 'new'
                          ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                          : currentCard.learning_state === 'learning'
                          ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                          : currentCard.learning_state === 'review'
                          ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
                          : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                      }`}
                    >
                      {currentCard.learning_state}
                    </span>
                    
                    {currentCard.times_studied > 0 && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Studied {currentCard.times_studied}x · {currentCard.accuracy}% accuracy
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quality Rating Buttons */}
              <div className="space-y-3">
                <p className="text-center text-sm font-medium text-slate-600 dark:text-slate-400 mb-4">
                  How well did you know this?
                </p>
                
                <div className="grid grid-cols-5 gap-2">
                  {QUALITY_LABELS.map((item) => (
                    <motion.button
                      key={item.value}
                      onClick={() => onQualityRating(item.value)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`${item.color} hover:opacity-90 text-white rounded-xl p-3 flex flex-col items-center justify-center space-y-1 transition-all shadow-lg hover:shadow-xl group`}
                    >
                      <span className="text-2xl">{item.emoji}</span>
                      <span className="text-xs font-bold">{item.label}</span>
                      <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.value}
                      </span>
                    </motion.button>
                  ))}
                </div>

                <div className="grid grid-cols-5 gap-2 text-[10px] text-center text-slate-500 dark:text-slate-400">
                  {QUALITY_LABELS.map((item) => (
                    <div key={item.value}>{item.description}</div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Swipe Direction Indicators */}
        <motion.div
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-20 pointer-events-none"
          animate={{ opacity: x.get() < -50 ? 1 : 0, x: x.get() < -50 ? 0 : -20 }}
          transition={{ duration: 0.2 }}
        >
          <div className="bg-red-600 text-white rounded-full p-4 shadow-2xl">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </motion.div>

        <motion.div
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-20 pointer-events-none"
          animate={{ opacity: x.get() > 50 ? 1 : 0, x: x.get() > 50 ? 0 : 20 }}
          transition={{ duration: 0.2 }}
        >
          <div className="bg-green-600 text-white rounded-full p-4 shadow-2xl">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </motion.div>
      </div>

      {/* Card Counter */}
      <div className="text-center mt-6">
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Card {currentIndex + 1} of {cards.length}
        </span>
      </div>
    </div>
  );
}