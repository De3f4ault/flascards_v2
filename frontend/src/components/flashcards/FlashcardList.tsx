'use client';

import { useState } from 'react';
import FlashcardItem from './FlashcardItem';
import { Layers } from 'lucide-react';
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
          <div key={i} className="bg-slate-800 rounded-lg p-4 animate-pulse">
            <div className="h-6 bg-slate-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-slate-700 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <Layers className="w-12 h-12 text-slate-600" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No cards yet</h3>
        <p className="text-slate-400">Add your first flashcard to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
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
    </div>
  );
}