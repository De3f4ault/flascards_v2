'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateDeck } from '@/lib/hooks/useDecks';
import { X } from 'lucide-react';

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
  const [errors, setErrors] = useState<{ name?: string }>({});

  useEffect(() => {
    if (!isOpen) {
      setName('');
      setDescription('');
      setIsPublic(false);
      setErrors({});
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: { name?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Deck name is required';
    } else if (name.length < 3) {
      newErrors.name = 'Deck name must be at least 3 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const newDeck = await createDeck.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        is_public: isPublic,
      });
      
      onClose();
      router.push(`/dashboard/decks/${newDeck.id}`);
    } catch (error: any) {
      alert(error?.message || 'Failed to create deck');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-800 rounded-lg max-w-lg w-full border border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">Create New Deck</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          {/* Deck Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Deck Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              className={`w-full px-4 py-2 bg-slate-900 border ${
                errors.name ? 'border-red-600' : 'border-slate-600'
              } rounded text-white placeholder:text-slate-500`}
              placeholder="e.g., Spanish Vocabulary"
              disabled={createDeck.isPending}
              autoFocus
            />
            {errors.name && (
              <p className="text-xs text-red-400 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded text-white placeholder:text-slate-500 resize-none"
              placeholder="What is this deck about?"
              disabled={createDeck.isPending}
            />
          </div>

          {/* Public Toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-900 rounded">
            <div>
              <label className="block text-sm font-medium text-white">
                Make this deck public
              </label>
              <p className="text-xs text-slate-400 mt-0.5">
                Other users will be able to view and copy this deck
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsPublic(!isPublic)}
              disabled={createDeck.isPending}
              className={`relative inline-flex h-6 w-11 rounded-full transition-colors ${
                isPublic ? 'bg-blue-600' : 'bg-slate-600'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                  isPublic ? 'translate-x-5' : 'translate-x-0.5'
                } translate-y-0.5`}
              />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              disabled={createDeck.isPending}
              className="flex-1 px-4 py-2 border border-slate-600 rounded text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={createDeck.isPending}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {createDeck.isPending ? 'Creating...' : 'Create Deck'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}