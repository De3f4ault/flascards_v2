// components/flashcards/FlashcardList.tsx - List of Flashcards
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FlashcardItem from './FlashcardItem';
import type { Flashcard } from '@/lib/types/flashcard.types';

interface FlashcardListProps {
  cards: Flashcard[];
  deckId: number;
  isLoading?: boolean;
}

export default function FlashcardList({ cards, deckId, isLoading }: FlashcardListProps) {
  const [expandedCard, setExpandedCard] = useState<number | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="bg-slate-100 dark:bg-slate-700 rounded-lg p-4 animate-pulse"
          >
            <div className="h-6 bg-slate-200 dark:bg-slate-600 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-12 h-12 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          No cards yet
        </h3>
        <p className="text-slate-600 dark:text-slate-400">
          Add your first flashcard to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {cards.map((card, index) => (
          <FlashcardItem
            key={card.id}
            card={card}
            deckId={deckId}
            index={index}
            isExpanded={expandedCard === card.id}
            onToggle={() => setExpandedCard(expandedCard === card.id ? null : card.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}