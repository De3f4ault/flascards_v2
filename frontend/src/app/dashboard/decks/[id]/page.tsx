'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDeck, useDeckStatistics, useDeleteDeck } from '@/lib/hooks/useDecks';
import { useFlashcards } from '@/lib/hooks/useFlashcards';
import DeckHeader from '@/components/decks/DeckHeader';
import DeckStats from '@/components/decks/DeckStats';
import FlashcardList from '@/components/flashcards/FlashcardList';
import AddCardModal from '@/components/flashcards/AddCardModal';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function DeckDetailPage() {
  const params = useParams();
  const router = useRouter();
  const deckId = parseInt(params.id as string);

  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);

  const { data: deckData, isLoading: isDeckLoading, isError } = useDeck(deckId);
  const { data: statsData, isLoading: isStatsLoading } = useDeckStatistics(deckId);
  const { data: cardsData, isLoading: isCardsLoading } = useFlashcards(deckId);
  const deleteDeck = useDeleteDeck();

  const deck = deckData?.deck || deckData;
  const stats = statsData?.basic_stats;
  const cards = cardsData?.cards || [];

  const handleDelete = async () => {
    if (confirm(`Delete "${deck?.name}" and all ${deck?.card_count || 0} cards?`)) {
      await deleteDeck.mutateAsync(deckId);
      router.push('/dashboard/decks');
    }
  };

  const handleStudy = () => {
    if (deck && deck.card_count > 0) {
      router.push(`/dashboard/study/${deckId}`);
    } else {
      alert('Add some cards first before studying');
    }
  };

  if (isDeckLoading) {
    return (
      <div className="min-h-screen bg-slate-900 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="h-32 bg-slate-800 rounded mb-6 animate-pulse"></div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-slate-800 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !deck) {
    return (
      <div className="min-h-screen bg-slate-900 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-8 text-center">
            <h2 className="text-xl font-bold text-white mb-2">Deck Not Found</h2>
            <p className="text-slate-400 mb-6">
              This deck doesn't exist or you don't have permission to view it.
            </p>
            <Link
              href="/dashboard/decks"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Decks
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <DeckHeader
          deck={deck}
          onStudy={handleStudy}
          onAddCard={() => setIsAddCardModalOpen(true)}
          onDelete={handleDelete}
        />

        {/* Statistics */}
        {stats && <DeckStats stats={stats} isLoading={isStatsLoading} />}

        {/* Flashcards List */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              Flashcards ({cards.length})
            </h2>
            <button
              onClick={() => setIsAddCardModalOpen(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Add Card
            </button>
          </div>

          <FlashcardList
            cards={cards}
            deckId={deckId}
            isLoading={isCardsLoading}
          />
        </div>

        {/* Add Card Modal */}
        <AddCardModal
          isOpen={isAddCardModalOpen}
          onClose={() => setIsAddCardModalOpen(false)}
          deckId={deckId}
        />
      </div>
    </div>
  );
}