'use client';

import Link from 'next/link';
import { ChevronRight, Trash2, Play, Plus } from 'lucide-react';

interface DeckHeaderProps {
  deck: any;
  onStudy: () => void;
  onAddCard: () => void;
  onDelete: () => void;
}

export default function DeckHeader({ deck, onStudy, onAddCard, onDelete }: DeckHeaderProps) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm mb-4 text-slate-400">
        <Link href="/dashboard/decks" className="hover:text-white">
          Decks
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-white font-medium">{deck.name}</span>
      </nav>

      {/* Deck Info */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-white mb-2">{deck.name}</h1>
          
          {deck.description && (
            <p className="text-slate-400 mb-4">{deck.description}</p>
          )}

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
            <span>Created {new Date(deck.created_at).toLocaleDateString()}</span>
            
            {deck.updated_at && (
              <span>Updated {new Date(deck.updated_at).toLocaleDateString()}</span>
            )}

            {deck.is_public && (
              <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded">
                Public
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onStudy}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            Study
          </button>
          <button
            onClick={onAddCard}
            className="px-4 py-2 bg-slate-700 text-white rounded hover:bg-slate-600 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Card
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}