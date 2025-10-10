'use client';

import { useState } from 'react';
import { useDecks, useDeleteDeck } from '@/lib/hooks/useDecks';
import { Button } from '@/components/ui/button';
import CreateDeckModal from '@/components/decks/CreateDeckModal';
import { useRouter } from 'next/navigation';
import { Layers, Plus, Trash2, BookOpen } from 'lucide-react';

export default function DecksPage() {
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useDecks();
  const deleteDeck = useDeleteDeck();

  const decks = data?.items || [];

  const handleDelete = async (id: number) => {
    if (confirm('Delete this deck and all its cards?')) {
      await deleteDeck.mutateAsync(id);
      setDeleteId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 bg-slate-800 rounded w-48 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-slate-800 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Flashcard Decks</h1>
            <p className="text-slate-400">Organize your flashcards into decks</p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Deck
          </Button>
        </div>

        {/* Decks Grid */}
        {decks.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Layers className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">No decks yet</h2>
            <p className="text-slate-400 mb-6">Create your first deck to start organizing flashcards</p>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Deck
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {decks.map(deck => (
              <div
                key={deck.id}
                className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-blue-600 transition-colors cursor-pointer"
                onClick={() => router.push(`/dashboard/decks/${deck.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-white mb-1">{deck.name}</h3>
                    {deck.description && (
                      <p className="text-sm text-slate-400 line-clamp-2">{deck.description}</p>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(deck.id);
                    }}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4 text-slate-400">
                    <span>{deck.card_count} cards</span>
                    {deck.is_public && (
                      <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded text-xs">
                        Public
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/dashboard/study/${deck.id}`);
                    }}
                    className="p-2 text-blue-400 hover:bg-slate-700 rounded"
                  >
                    <BookOpen className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Modal */}
        <CreateDeckModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      </div>
    </div>
  );
}