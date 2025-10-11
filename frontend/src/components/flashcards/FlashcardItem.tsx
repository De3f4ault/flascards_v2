'use client';

import { useState } from 'react';
import { useDeleteFlashcard } from '@/lib/hooks/useFlashcards';
import EditCardModal from './EditCardModal';
import { ChevronDown, Edit, Trash2 } from 'lucide-react';
import type { Flashcard } from '@/lib/types/flashcard.types';

interface FlashcardItemProps {
  card: Flashcard;
  deckId: number;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function FlashcardItem({
  card,
  deckId,
  index,
  isExpanded,
  onToggle,
}: FlashcardItemProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const deleteCard = useDeleteFlashcard(deckId);

  const handleDelete = async () => {
    try {
      await deleteCard.mutateAsync(card.id);
      setShowDeleteConfirm(false);
    } catch (error) {
      alert('Failed to delete card');
    }
  };

  const getStateColor = (state: string) => {
    switch (state) {
      case 'new': return 'bg-blue-900/30 text-blue-400';
      case 'learning': return 'bg-orange-900/30 text-orange-400';
      case 'review': return 'bg-yellow-900/30 text-yellow-400';
      case 'mastered': return 'bg-green-900/30 text-green-400';
      default: return 'bg-slate-700 text-slate-400';
    }
  };

  return (
    <>
      <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden hover:border-slate-600 transition-colors">
        {/* Card Header */}
        <button
          onClick={onToggle}
          className="w-full p-4 flex items-center justify-between text-left"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-sm text-slate-500">#{index + 1}</span>
              <span className={`px-2 py-0.5 text-xs font-medium rounded ${getStateColor(card.learning_state)}`}>
                {card.learning_state}
              </span>
            </div>
            <p className="text-white font-medium line-clamp-2">{card.front}</p>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </button>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="border-t border-slate-700 p-4 space-y-4">
            {/* Back */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Back</label>
              <p className="text-white bg-slate-900 rounded p-3 border border-slate-600">{card.back}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-400 mb-1">Reviewed</p>
                <p className="text-lg font-bold text-white">{card.times_reviewed || 0}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Accuracy</p>
                <p className="text-lg font-bold text-white">
                  {card.accuracy_rate ? `${Math.round(card.accuracy_rate)}%` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Ease</p>
                <p className="text-lg font-bold text-white">{card.ease_factor.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Interval</p>
                <p className="text-lg font-bold text-white">{card.interval}d</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-900/20 text-blue-400 rounded hover:bg-blue-900/30"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-900/20 text-red-400 rounded hover:bg-red-900/30"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <EditCardModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        card={card}
        deckId={deckId}
      />

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-2">Delete Card</h3>
            <p className="text-sm text-slate-400 mb-4">
              Are you sure? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleteCard.isPending}
                className="flex-1 px-4 py-2 border border-slate-600 rounded text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteCard.isPending}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                {deleteCard.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}