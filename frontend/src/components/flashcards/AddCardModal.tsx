// components/flashcards/AddCardModal.tsx - Modal for Adding New Cards
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCreateFlashcard } from '@/lib/hooks/useFlashcards';
import { toast } from '@/lib/stores/ui.store';

interface AddCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  deckId: number;
}

export default function AddCardModal({ isOpen, onClose, deckId }: AddCardModalProps) {
  const createCard = useCreateFlashcard(deckId);

  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [explanation, setExplanation] = useState('');
  const [errors, setErrors] = useState<{ front?: string; back?: string }>({});

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setFront('');
      setBack('');
      setExplanation('');
      setErrors({});
    }
  }, [isOpen]);

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: { front?: string; back?: string } = {};

    if (!front.trim()) {
      newErrors.front = 'Front side is required';
    }

    if (!back.trim()) {
      newErrors.back = 'Back side is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await createCard.mutateAsync({
        front: front.trim(),
        back: back.trim(),
        explanation: explanation.trim() || undefined,
      });
      
      toast.success('Card added successfully! 🎉');
      onClose();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to add card');
    }
  };

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={handleBackdropClick}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Add New Card
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Create a flashcard for your deck
                  </p>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Front */}
              <div>
                <label htmlFor="card-front" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Front (Question) <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="card-front"
                  value={front}
                  onChange={(e) => {
                    setFront(e.target.value);
                    setErrors((prev) => ({ ...prev, front: undefined }));
                  }}
                  rows={3}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border ${
                    errors.front
                      ? 'border-red-300 dark:border-red-600 focus:ring-red-500'
                      : 'border-slate-300 dark:border-slate-600 focus:ring-violet-500'
                  } rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-all text-slate-900 dark:text-white placeholder:text-slate-400 resize-none`}
                  placeholder="e.g., What is the capital of France?"
                  disabled={createCard.isPending}
                  autoFocus
                />
                {errors.front && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-red-600 dark:text-red-400 mt-1"
                  >
                    {errors.front}
                  </motion.p>
                )}
              </div>

              {/* Back */}
              <div>
                <label htmlFor="card-back" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Back (Answer) <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="card-back"
                  value={back}
                  onChange={(e) => {
                    setBack(e.target.value);
                    setErrors((prev) => ({ ...prev, back: undefined }));
                  }}
                  rows={3}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border ${
                    errors.back
                      ? 'border-red-300 dark:border-red-600 focus:ring-red-500'
                      : 'border-slate-300 dark:border-slate-600 focus:ring-violet-500'
                  } rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-all text-slate-900 dark:text-white placeholder:text-slate-400 resize-none`}
                  placeholder="e.g., Paris"
                  disabled={createCard.isPending}
                />
                {errors.back && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-red-600 dark:text-red-400 mt-1"
                  >
                    {errors.back}
                  </motion.p>
                )}
              </div>

              {/* Explanation (Optional) */}
              <div>
                <label htmlFor="card-explanation" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Explanation (Optional)
                </label>
                <textarea
                  id="card-explanation"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all text-slate-900 dark:text-white placeholder:text-slate-400 resize-none"
                  placeholder="Add additional context or explanation..."
                  disabled={createCard.isPending}
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  This will be shown after answering to help reinforce learning
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={createCard.isPending}
                  className="flex-1 px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createCard.isPending}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg shadow-violet-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createCard.isPending ? (
                    <div className="flex items-center justify-center space-x-2">
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Adding...</span>
                    </div>
                  ) : (
                    'Add Card'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}