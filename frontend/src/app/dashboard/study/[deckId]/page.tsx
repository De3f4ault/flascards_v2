// app/(dashboard)/study/[deckId]/page.tsx - Study Session Page

'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudyStore } from '@/lib/stores/study.store';
import { useStudyCards, useSubmitReview } from '@/lib/hooks/useStudy';
import { useDeck } from '@/lib/hooks/useDecks';
import FlashcardCarousel from '@/components/study/FlashcardCarousel';
import StudyControls from '@/components/study/StudyControls';
import SessionSummary from '@/components/study/SessionSummary';
import { toast } from '@/lib/stores/ui.store';

export default function StudySessionPage() {
  const params = useParams();
  const router = useRouter();
  const deckId = parseInt(params.deckId as string);

  const [cardStartTime, setCardStartTime] = useState<number>(Date.now());
  const [showSummary, setShowSummary] = useState(false);

  // Fetch deck and cards
  const { data: deckData } = useDeck(deckId);
  const { data: cardsResponse, isLoading } = useStudyCards(deckId, {
    study_mode: 'sm2',
    include_metadata: false,
  });

  const submitReview = useSubmitReview(deckId);

  // Study store
  const {
    startSession,
    currentIndex,
    cards,
    cardsStudied,
    isFlipped,
    flipCard,
    submitQuality,
    nextCard,
    previousCard,
    getCurrentCard,
    getProgress,
    getCardsRemaining,
    resetSession,
  } = useStudyStore();

  const deck = deckData;
  const studyCards = cardsResponse?.cards || [];

  // Initialize session when cards are loaded
  useEffect(() => {
    if (deck && studyCards.length > 0 && cards.length === 0) {
      startSession({
        deckId: deck.id,
        deckName: deck.name,
        cards: studyCards as any[],
        studyMode: 'sm2',
        timerEnabled: false,
      });
      setCardStartTime(Date.now());
    }
  }, [deck, studyCards, cards.length, startSession]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if typing in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case ' ':
        case 'Enter':
          e.preventDefault();
          if (!isFlipped) flipCard();
          break;
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
          if (isFlipped) {
            e.preventDefault();
            handleQualityRating(parseInt(e.key));
          }
          break;
        case '0':
          if (isFlipped) {
            e.preventDefault();
            handleQualityRating(0);
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (currentIndex > 0) previousCard();
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (isFlipped && currentIndex < cards.length - 1) {
            handleQualityRating(3); // Default "Good"
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isFlipped, currentIndex, cards.length, flipCard, previousCard]);

  // Handle quality rating submission
  const handleQualityRating = async (quality: number) => {
    const currentCard = getCurrentCard();
    if (!currentCard) return;

    const timeSpent = Math.floor((Date.now() - cardStartTime) / 1000);

    try {
      // Submit to backend
      await submitReview.mutateAsync({
        cardId: currentCard.id,
        quality,
      });

      // Update local state
      submitQuality(quality, timeSpent);

      // Check if session complete
      if (cardsStudied + 1 >= cards.length) {
        setShowSummary(true);
      } else {
        // Move to next card
        nextCard();
        setCardStartTime(Date.now());
      }
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  // Handle session end
  const handleEndSession = () => {
    if (cardsStudied === 0) {
      resetSession();
      router.push(`/dashboard/decks/${deckId}`);
    } else {
      setShowSummary(true);
    }
  };

  // Handle continue from summary
  const handleContinue = () => {
    resetSession();
    router.push(`/dashboard/decks/${deckId}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading study session...</p>
        </div>
      </div>
    );
  }

  // No cards to study
  if (!isLoading && studyCards.length === 0) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-12 text-center">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
            No Cards Due
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-8">
            Great job! You're all caught up. No cards are due for review right now.
          </p>
          <button
            onClick={() => router.push(`/dashboard/decks/${deckId}`)}
            className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-lg transition-colors"
          >
            Back to Deck
          </button>
        </div>
      </div>
    );
  }

  // Show summary
  if (showSummary) {
    return <SessionSummary onContinue={handleContinue} />;
  }

  // Main study interface
  return (
    <div className="max-w-5xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-medium text-slate-700 dark:text-slate-300">
            Progress
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            {cardsStudied} / {cards.length} cards
          </span>
        </div>
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-600 to-purple-600"
            initial={{ width: 0 }}
            animate={{ width: `${getProgress()}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Flashcard Carousel */}
      <FlashcardCarousel
        cards={cards}
        currentIndex={currentIndex}
        isFlipped={isFlipped}
        onFlip={flipCard}
        onQualityRating={handleQualityRating}
      />

      {/* Study Controls */}
      <StudyControls
        currentIndex={currentIndex}
        totalCards={cards.length}
        cardsRemaining={getCardsRemaining()}
        isFlipped={isFlipped}
        onEndSession={handleEndSession}
        onPrevious={currentIndex > 0 ? previousCard : undefined}
      />

      {/* Keyboard Shortcuts Help */}
      <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
          ⌨️ Keyboard Shortcuts
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <kbd className="px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded">Space</kbd>
            <span className="ml-2 text-slate-600 dark:text-slate-400">Flip card</span>
          </div>
          <div>
            <kbd className="px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded">0-5</kbd>
            <span className="ml-2 text-slate-600 dark:text-slate-400">Rate quality</span>
          </div>
          <div>
            <kbd className="px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded">←</kbd>
            <span className="ml-2 text-slate-600 dark:text-slate-400">Previous</span>
          </div>
          <div>
            <kbd className="px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded">→</kbd>
            <span className="ml-2 text-slate-600 dark:text-slate-400">Next (Good)</span>
          </div>
        </div>
      </div>
    </div>
  );
}