'use client';

import { CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MCPage() {
  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Multiple Choice</h1>
            <p className="text-slate-400">AI-generated practice questions</p>
          </div>
          <Button>
            Generate Questions
          </Button>
        </div>

        <div className="text-center py-20">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckSquare className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            No questions yet
          </h2>
          <p className="text-slate-400">
            Generate multiple choice questions from your documents
          </p>
        </div>
      </div>
    </div>
  );
}