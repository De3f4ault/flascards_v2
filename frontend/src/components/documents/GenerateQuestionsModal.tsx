'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useGenerateQuestions } from '@/lib/hooks/useDocuments';
import { decksApi } from '@/lib/api/decks';
import type { Document } from '@/lib/types/document.types';
import { useUIStore } from '@/lib/stores/ui.store';

interface GenerateQuestionsModalProps {
  document: Document | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (deckId: number, count: number) => void;
}

export default function GenerateQuestionsModal({
  document,
  isOpen,
  onClose,
  onSuccess,
}: GenerateQuestionsModalProps) {
  const [deckId, setDeckId] = useState<number | null>(null);
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [topics, setTopics] = useState('');

  const toast = useUIStore((state) => state.toast);
  const { mutateAsync: generateQuestions, isPending } = useGenerateQuestions(document?.id || 0);

  const { data: decksData } = useQuery({
    queryKey: ['decks', { page: 1 }],
    queryFn: async () => {
      const res = await decksApi.list({ page: 1, per_page: 100 });
      return res.items;
    },
    enabled: isOpen,
  });

  const handleGenerate = async () => {
    if (!deckId || !document) return;

    try {
      const result = await generateQuestions({
        deck_id: deckId,
        count,
        difficulty,
        topics: topics.trim() || undefined,
      });
      onSuccess(result.deck_id, result.saved_count);
    } catch (err: any) {
      toast.error(err.message || 'Failed to generate questions');
    }
  };

  if (!isOpen || !document) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/80" onClick={onClose} />
      <div className="relative z-50 w-full max-w-lg mx-4 bg-slate-800 rounded-lg border border-slate-700 p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Generate Questions</h2>
        <p className="text-sm text-slate-400 mb-6">
          Generate AI-powered questions from: <strong className="text-white">{document.filename}</strong>
        </p>

        <div className="space-y-4">
          {/* Deck Selection */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Target Deck <span className="text-red-400">*</span>
            </label>
            <select
              value={deckId || ''}
              onChange={(e) => setDeckId(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded text-white"
            >
              <option value="">Select a deck</option>
              {decksData?.map((deck: any) => (
                <option key={deck.id} value={deck.id}>
                  {deck.name} ({deck.card_count || 0} cards)
                </option>
              ))}
            </select>
          </div>

          {/* Question Count */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Number of Questions (1-50)
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded text-white"
            />
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded text-white"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          {/* Topics (Optional) */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Topics (optional)
            </label>
            <input
              type="text"
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              placeholder="e.g., Chapter 3, Introduction"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded text-white placeholder-slate-500"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end mt-6">
          <button
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2 bg-slate-700 text-white rounded hover:bg-slate-600 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={!deckId || isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>
    </div>
  );
}