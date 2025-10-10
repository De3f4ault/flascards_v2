'use client';

import { BookOpen } from 'lucide-react';

export default function StudyPage() {
  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">Study Sessions</h1>
        <p className="text-slate-400 mb-8">Practice with spaced repetition</p>

        <div className="text-center py-20">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            No study sessions
          </h2>
          <p className="text-slate-400">
            Create a deck with flashcards to start studying
          </p>
        </div>
      </div>
    </div>
  );
}