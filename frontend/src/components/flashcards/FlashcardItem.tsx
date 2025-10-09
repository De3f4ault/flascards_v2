// components/flashcards/FlashcardItem.tsx - Individual Flashcard Display
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDeleteFlashcard } from '@/lib/hooks/useFlashcards';
import { toast } from '@/lib/stores/ui.store';
import EditCardModal from './EditCardModal';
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
      toast.success('Card deleted');
      setShowDeleteConfirm(false);
    } catch (error) {
      toast.error('Failed to delete card');
    }
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty: number) => {
    if (difficulty >= 2.5) return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
    if (difficulty >= 2.0) return 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30';
    if (difficulty >= 1.5) return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
    return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
  };

  // Get state color
  const getStateColor = (state: string) => {
    switch (state) {
      case 'new':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
      case 'learning':
        return 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30';
      case 'review':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
      case 'mastered':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700';
    }
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -100 }}
        transition={{ delay: index * 0.05 }}
        className="bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-600 transition-colors overflow-hidden"
      >
        {/* Card Header */}
        <button
          onClick={onToggle}
          className="w-full p-4 flex items-center justify-between text-left"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                #{index + 1}
              </span>
              
              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStateColor(card.learning_state)}`}>
                {card.learning_state}
              </span>

              {card.difficulty_rating && (
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getDifficultyColor(card.difficulty_rating)}`}>
                  Difficulty: {card.difficulty_rating.toFixed(1)}
                </span>
              )}

              {card.consecutive_correct > 0 && (
                <span className="text-xs text-green-600 dark:text-green-400">
                  🔥 {card.consecutive_correct} streak
                </span>
              )}
            </div>

            <p className="text-slate-900 dark:text-white font-medium line-clamp-2">
              {card.front}
            </p>
          </div>

          <svg
            className={`w-5 h-5 text-slate-400 flex-shrink-0 ml-4 transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Expanded Content */}
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-slate-200 dark:border-slate-700"
          >
            <div className="p-4 space-y-4">
              {/* Back */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Back
                </label>
                <p className="text-slate-900 dark:text-white bg-white dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
                  {card.back}
                </p>
              </div>

              {/* Explanation (if exists) */}
              {card.explanation && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Explanation
                  </label>
                  <p className="text-slate-700 dark:text-slate-300 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800 text-sm">
                    {card.explanation}
                  </p>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Times Reviewed</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {card.times_reviewed}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Accuracy</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {card.accuracy_rate ? `${Math.round(card.accuracy_rate)}%` : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Ease Factor</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {card.ease_factor.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Interval</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {card.interval} days
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-2 pt-2">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400 font-medium rounded-lg hover:bg-violet-100 dark:hover:bg-violet-900/30 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span>Edit</span>
                </button>
                
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 font-medium rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Edit Modal */}
      <EditCardModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        card={card}
        deckId={deckId}
      />

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-700"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              Delete Card
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Are you sure you want to delete this card? This action cannot be undone.
            </p>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleteCard.isPending}
                className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteCard.isPending}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {deleteCard.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}