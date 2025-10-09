// components/decks/CreateDeckModal.tsx - Modal for Creating New Decks
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useCreateDeck } from '@/lib/hooks/useDecks';
import { toast } from '@/lib/stores/ui.store';
import type { CreateDeckInput } from '@/lib/types/deck.types';

interface CreateDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateDeckModal({ isOpen, onClose }: CreateDeckModalProps) {
  const router = useRouter();
  const createDeck = useCreateDeck();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [tags, setTags] = useState('');
  const [errors, setErrors] = useState<{ name?: string }>({});

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setName('');
      setDescription('');
      setIsPublic(false);
      setTags('');
      setErrors({});
    }
  }, [isOpen]);

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: { name?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Deck name is required';
    } else if (name.length < 3) {
      newErrors.name = 'Deck name must be at least 3 characters';
    } else if (name.length > 100) {
      newErrors.name = 'Deck name must be less than 100 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const deckData: CreateDeckInput = {
        name: name.trim(),
        description: description.trim() || undefined,
        is_public: isPublic,
        tags: tags.trim() || undefined,
      };

      const newDeck = await createDeck.mutateAsync(deckData);
      toast.success('Deck created successfully! 🎉');
      onClose();
      
      // Navigate to the new deck
      router.push(`/dashboard/decks/${newDeck.id}`);
    } catch (error: any) {
      toast.error(error?.message || 'Failed to create deck');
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
            className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-700"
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
                    Create New Deck
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Start building your flashcard collection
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
              {/* Deck Name */}
              <div>
                <label htmlFor="deck-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Deck Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="deck-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border ${
                    errors.name
                      ? 'border-red-300 dark:border-red-600 focus:ring-red-500'
                      : 'border-slate-300 dark:border-slate-600 focus:ring-violet-500'
                  } rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-all text-slate-900 dark:text-white placeholder:text-slate-400`}
                  placeholder="e.g., Spanish Vocabulary"
                  disabled={createDeck.isPending}
                  autoFocus
                />
                {errors.name && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-red-600 dark:text-red-400 mt-1"
                  >
                    {errors.name}
                  </motion.p>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="deck-description" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  id="deck-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all text-slate-900 dark:text-white placeholder:text-slate-400 resize-none"
                  placeholder="What is this deck about?"
                  disabled={createDeck.isPending}
                />
              </div>

              {/* Tags */}
              <div>
                <label htmlFor="deck-tags" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Tags (Optional)
                </label>
                <input
                  id="deck-tags"
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all text-slate-900 dark:text-white placeholder:text-slate-400"
                  placeholder="e.g., language, beginner, school"
                  disabled={createDeck.isPending}
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Separate multiple tags with commas
                </p>
              </div>

              {/* Public Toggle */}
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                <div className="flex-1">
                  <label htmlFor="deck-public" className="block text-sm font-medium text-slate-900 dark:text-white">
                    Make this deck public
                  </label>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Other users will be able to view and copy this deck
                  </p>
                </div>
                <button
                  type="button"
                  id="deck-public"
                  onClick={() => setIsPublic(!isPublic)}
                  disabled={createDeck.isPending}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 disabled:opacity-50 ${
                    isPublic ? 'bg-violet-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isPublic ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={createDeck.isPending}
                  className="flex-1 px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createDeck.isPending}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg shadow-violet-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createDeck.isPending ? (
                    <div className="flex items-center justify-center space-x-2">
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Creating...</span>
                    </div>
                  ) : (
                    'Create Deck'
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