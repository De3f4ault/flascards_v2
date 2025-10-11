'use client';

import { useState, useEffect } from 'react';
import { useUpdateFlashcard } from '@/lib/hooks/useFlashcards';
import { X } from 'lucide-react';
import type { Flashcard } from '@/lib/types/flashcard.types';

interface EditCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: Flashcard;
  deckId: number;
}

export default function EditCardModal({ isOpen, onClose, card, deckId }: EditCardModalProps) {
  const updateCard = useUpdateFlashcard(deckId);

  const [front, setFront] = useState(card.front);
  const [back, setBack] = useState(card.back);
  const [errors, setErrors] = useState<{ front?: string; back?: string }>({});

  useEffect(() => {
    if (isOpen) {
      setFront(card.front);
      setBack(card.back);
      setErrors({});
    }
  }, [isOpen, card]);

  const validateForm = (): boolean => {
    const newErrors: { front?: string; back?: string } = {};
    if (!front.trim()) newErrors.front = 'Front is required';
    if (!back.trim()) newErrors.back = 'Back is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      await updateCard.mutateAsync({
        cardId: card.id,
        data: {
          front_text: front.trim(),
          back_text: back.trim(),
        },
      });
      onClose();
    } catch (error: any) {
      alert(error?.message || 'Failed to update card');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-800 rounded-lg max-w-2xl w-full border border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">Edit Card</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          {/* Front */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Front (Question) <span className="text-red-500">*</span>
            </label>
            <textarea
              value={front}
              onChange={(e) => {
                setFront(e.target.value);
                setErrors((prev) => ({ ...prev, front: undefined }));
              }}
              rows={3}
              className={`w-full px-4 py-2 bg-slate-900 border ${
                errors.front ? 'border-red-600' : 'border-slate-600'
              } rounded text-white placeholder:text-slate-500 resize-none`}
              disabled={updateCard.isPending}
              autoFocus
            />
            {errors.front && (
              <p className="text-xs text-red-400 mt-1">{errors.front}</p>
            )}
          </div>

          {/* Back */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Back (Answer) <span className="text-red-500">*</span>
            </label>
            <textarea
              value={back}
              onChange={(e) => {
                setBack(e.target.value);
                setErrors((prev) => ({ ...prev, back: undefined }));
              }}
              rows={3}
              className={`w-full px-4 py-2 bg-slate-900 border ${
                errors.back ? 'border-red-600' : 'border-slate-600'
              } rounded text-white placeholder:text-slate-500 resize-none`}
              disabled={updateCard.isPending}
            />
            {errors.back && (
              <p className="text-xs text-red-400 mt-1">{errors.back}</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              disabled={updateCard.isPending}
              className="flex-1 px-4 py-2 border border-slate-600 rounded text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={updateCard.isPending}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {updateCard.isPending ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}