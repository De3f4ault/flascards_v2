import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, AlertCircle, CheckCircle, Loader2, BookOpen } from 'lucide-react';
import { useGenerateQuestions } from '@/lib/hooks/useDocuments';
import { useDecks } from '@/lib/hooks/useDecks';
import { useDocumentsStore } from '@/lib/stores/documents.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import type { Document } from '@/lib/types/document.types';

interface GenerateQuestionsModalProps {
  document: Document | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (deckId: number, count: number) => void;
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
  
  const {
    startGeneration,
    updateGenerationProgress,
    completeGeneration,
    cancelGeneration,
  } = useDocumentsStore();

  const { data: decksData } = useDecks();
  const { mutate: generateQuestions, isPending, isSuccess, isError, error } = useGenerateQuestions(
    document?.id || 0
  );

  // Simulate progress during generation
  useEffect(() => {
    if (isPending) {
      startGeneration();
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 90) progress = 90;
        updateGenerationProgress(progress);
      }, 500);

      return () => clearInterval(interval);
    }
  }, [isPending]);

  // Handle success
  useEffect(() => {
    if (isSuccess && deckId) {
      completeGeneration(deckId);
      setTimeout(() => {
        onSuccess?.(deckId, count);
        handleClose();
      }, 2000);
    }
  }, [isSuccess]);

  const handleGenerate = () => {
    if (!deckId) return;

    generateQuestions({
      deck_id: deckId,
      count,
      difficulty,
      topics: topics.trim() || undefined,
    });
  };

  const handleClose = () => {
    if (!isPending) {
      cancelGeneration();
      onClose();
      // Reset form
      setTimeout(() => {
        setDeckId(null);
        setCount(10);
        setDifficulty('medium');
        setTopics('');
      }, 300);
    }
  };

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'easy':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'hard':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <DialogTitle className="text-2xl">Generate Questions</DialogTitle>
              <DialogDescription className="mt-1">
                AI-powered flashcard generation from {document?.filename}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {/* Form State */}
          {!isPending && !isSuccess && !isError && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6 py-4"
            >
              {/* Select Deck */}
              <div className="space-y-2">
                <Label htmlFor="deck-select" className="text-base font-semibold">
                  Target Deck *
                </Label>
                <Select
                  value={deckId?.toString()}
                  onValueChange={(value) => setDeckId(parseInt(value))}
                >
                  <SelectTrigger id="deck-select" className="h-12">
                    <SelectValue placeholder="Select a deck..." />
                  </SelectTrigger>
                  <SelectContent>
                    {decksData?.items?.map((deck: any) => (
                      <SelectItem key={deck.id} value={deck.id.toString()}>
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-gray-500" />
                          <span>{deck.name}</span>
                          <span className="text-xs text-gray-400">
                            ({deck.card_count} cards)
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-500">
                  Generated questions will be added to this deck
                </p>
              </div>

              {/* Number of Questions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="count-slider" className="text-base font-semibold">
                    Number of Questions
                  </Label>
                  <span className="text-2xl font-bold text-primary">{count}</span>
                </div>
                <Slider
                  id="count-slider"
                  min={1}
                  max={50}
                  step={1}
                  value={[count]}
                  onValueChange={(value) => setCount(value[0])}
                  className="py-4"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>1 question</span>
                  <span>50 questions</span>
                </div>
              </div>

              {/* Difficulty Level */}
              <div className="space-y-2">
                <Label className="text-base font-semibold">Difficulty Level</Label>
                <div className="grid grid-cols-3 gap-3">
                  {(['easy', 'medium', 'hard'] as const).map((level) => (
                    <motion.button
                      key={level}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setDifficulty(level)}
                      className={`
                        px-4 py-3 rounded-lg border-2 font-medium capitalize
                        transition-all text-center
                        ${
                          difficulty === level
                            ? getDifficultyColor(level) + ' border-current'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                        }
                      `}
                    >
                      {level}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Optional Topics */}
              <div className="space-y-2">
                <Label htmlFor="topics" className="text-base font-semibold">
                  Specific Topics (Optional)
                </Label>
                <Textarea
                  id="topics"
                  placeholder="e.g., 'Focus on chapters 3-5, emphasize key concepts about...'"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
                <p className="text-sm text-gray-500">
                  Leave blank to generate questions from the entire document
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleGenerate}
                  disabled={!deckId}
                  className="flex-1 h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate {count} Question{count !== 1 ? 's' : ''}
                </Button>
                <Button variant="outline" onClick={handleClose} className="h-12">
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}

          {/* Generating State */}
          {isPending && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 text-center"
            >
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-purple-200 rounded-full animate-ping opacity-75" />
                <div className="relative p-6 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full">
                  <Sparkles className="w-12 h-12 text-purple-600 animate-pulse" />
                </div>
              </div>

              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Generating Questions...
              </h3>
              <p className="text-gray-600 mb-6">
                AI is analyzing the document and creating {count} questions
              </p>

              <div className="max-w-md mx-auto">
                <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${useDocumentsStore.getState().generationProgress}%` }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {Math.round(useDocumentsStore.getState().generationProgress)}% Complete
                </p>
              </div>

              <div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>This may take up to 30 seconds...</span>
              </div>
            </motion.div>
          )}

          {/* Success State */}
          {isSuccess && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="inline-block mb-6"
              >
                <div className="p-6 bg-green-100 rounded-full">
                  <CheckCircle className="w-16 h-16 text-green-600" />
                </div>
              </motion.div>

              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Questions Generated!
              </h3>
              <p className="text-gray-600 mb-4">
                Successfully created {count} flashcard{count !== 1 ? 's' : ''} from the document
              </p>

              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg text-green-700">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Added to your deck</span>
              </div>
            </motion.div>
          )}

          {/* Error State */}
          {isError && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 text-center"
            >
              <div className="inline-block p-6 bg-red-100 rounded-full mb-6">
                <AlertCircle className="w-16 h-16 text-red-600" />
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Generation Failed
              </h3>
              <p className="text-gray-600 mb-6">
                {error instanceof Error ? error.message : 'An error occurred during generation'}
              </p>

              <Button onClick={handleClose} variant="outline">
                Try Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}