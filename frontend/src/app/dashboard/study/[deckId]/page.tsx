'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useStudyStore } from '@/lib/stores/study.store';
import { useStudyCards, useSubmitReview } from '@/lib/hooks/useStudy';
import FlashcardCarousel from '@/components/study/FlashcardCarousel';
import StudyControls from '@/components/study/StudyControls';
import SessionSummary from '@/components/study/SessionSummary';
import StudyConfigModal, { StudyConfig } from '@/components/study/StudyConfigModal';
import apiClient from '@/lib/api/client';

export default function StudySessionPage() {
  const router = useRouter();
  const params = useParams();
  const deckId = parseInt(params.deckId as string);

  const [showConfig, setShowConfig] = useState(true);
  const [deckInfo, setDeckInfo] = useState<any>(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);

  const {
    cards,
    currentIndex,
    isFlipped,
    cardsStudied,
    startSession,
    flipCard,
    submitQuality,
    nextCard,
    previousCard,
    endSession,
    resetSession,
    getCardsRemaining,
  } = useStudyStore();

  const submitReviewMutation = useSubmitReview(deckId);

  // Fetch deck info on mount
  useEffect(() => {
    const fetchDeckInfo = async () => {
      try {
        const response = await apiClient.get(`/decks/${deckId}`);
        setDeckInfo(response.data);
      } catch (error) {
        console.error('Error fetching deck:', error);
      }
    };
    fetchDeckInfo();
  }, [deckId]);

  // Handle keyboard shortcuts
  useEffect(() => {
    if (!sessionStarted || sessionComplete) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        if (!isFlipped) {
          flipCard();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [sessionStarted, sessionComplete, isFlipped, flipCard]);

  const handleStartSession = async (config: StudyConfig) => {
    try {
      // Fetch cards based on study mode
      const response = await apiClient.post(`/study/${deckId}/cards`, {
        study_mode: config.studyMode,
        card_limit: config.cardLimit,
      });

      const fetchedCards = response.data.cards || [];

      if (fetchedCards.length === 0) {
        alert('No cards available for this study mode.');
        return;
      }

      // Initialize study session in store
      startSession({
        deckId,
        deckName: deckInfo?.name || 'Deck',
        cards: fetchedCards,
        studyMode: config.studyMode,
        cardLimit: config.cardLimit,
        timerEnabled: config.timerEnabled,
        timerSeconds: config.timerSeconds,
      });

      setSessionStarted(true);
      setShowConfig(false);
    } catch (error) {
      console.error('Error starting session:', error);
      alert('Failed to start study session.');
    }
  };

  const handleQualityRating = async (quality: number) => {
    const currentCard = cards[currentIndex];
    if (!currentCard) return;

    // Record quality in store
    submitQuality(quality, 0); // Time tracking can be added later

    // Submit to backend
    try {
      await submitReviewMutation.mutateAsync({
        cardId: currentCard.id,
        quality,
      });
    } catch (error) {
      console.error('Error submitting review:', error);
    }

    // Move to next card or complete session
    if (currentIndex < cards.length - 1) {
      nextCard();
    } else {
      setSessionComplete(true);
    }
  };

  const handleEndSession = () => {
    endSession();
    setSessionComplete(true);
  };

  const handleContinue = () => {
    resetSession();
    router.push(`/dashboard/decks/${deckId}`);
  };

  const handlePrevious = currentIndex > 0 ? previousCard : undefined;

  // Loading state
  if (!deckInfo) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-slate-400">Loading deck...</div>
      </div>
    );
  }

  // Session complete - show summary
  if (sessionComplete) {
    return <SessionSummary onContinue={handleContinue} />;
  }

  // Session not started - show config modal
  if (!sessionStarted) {
    return (
      <StudyConfigModal
        isOpen={showConfig}
        onClose={() => router.push(`/dashboard/decks/${deckId}`)}
        onStart={handleStartSession}
        deckName={deckInfo.name}
        totalCards={deckInfo.card_count || 0}
        dueCards={deckInfo.cards_due_today || 0}
      />
    );
  }

  // Active study session
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-2">
          Studying: {deckInfo.name}
        </h1>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${(cardsStudied / cards.length) * 100}%` }}
          />
        </div>
      </div>

      <FlashcardCarousel
        cards={cards}
        currentIndex={currentIndex}
        isFlipped={isFlipped}
        onFlip={flipCard}
        onQualityRating={handleQualityRating}
      />

      <StudyControls
        currentIndex={currentIndex}
        totalCards={cards.length}
        cardsRemaining={getCardsRemaining()}
        isFlipped={isFlipped}
        onEndSession={handleEndSession}
        onPrevious={handlePrevious}
      />
    </div>
  );
}