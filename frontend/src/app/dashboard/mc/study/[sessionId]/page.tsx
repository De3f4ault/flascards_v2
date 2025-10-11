'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSessionCards, useSubmitMCAnswer, useCompleteMCSession } from '@/lib/hooks/useMC';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MCChoice } from '@/lib/types/mc.types';

export default function MCStudySessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = Number(params.sessionId);

  const { data: cardsData, isLoading } = useSessionCards(sessionId);
  const submitAnswer = useSubmitMCAnswer(sessionId);
  const completeSession = useCompleteMCSession(sessionId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<MCChoice | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  const [answeredCards, setAnsweredCards] = useState<Set<number>>(new Set());
  const [startTime, setStartTime] = useState<number>(Date.now());

  const cards = cardsData?.cards || [];
  const currentCard = cards[currentIndex];

  useEffect(() => {
    setStartTime(Date.now());
  }, [currentIndex]);

  const handleSelectChoice = (choice: MCChoice) => {
    if (showFeedback) return;
    setSelectedChoice(choice);
  };

  const handleSubmitAnswer = async () => {
    if (!selectedChoice || !currentCard) return;

    const timeSpent = Math.floor((Date.now() - startTime) / 1000);

    try {
      const result = await submitAnswer.mutateAsync({
        card_id: currentCard.id,
        selected_choice: selectedChoice,
        time_spent_seconds: timeSpent,
      });

      setFeedback(result);
      setShowFeedback(true);
      setAnsweredCards(new Set([...answeredCards, currentCard.id]));
    } catch (error) {
      console.error('Failed to submit answer:', error);
    }
  };

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedChoice(null);
      setShowFeedback(false);
      setFeedback(null);
    } else {
      handleCompleteSession();
    }
  };

  const handleCompleteSession = async () => {
    try {
      await completeSession.mutateAsync();
      router.push(`/dashboard/mc`);
    } catch (error) {
      console.error('Failed to complete session:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-400">Loading questions...</p>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-slate-400 mb-4">No questions available</p>
          <Button onClick={() => router.push('/dashboard/mc')}>Back to MC</Button>
        </div>
      </div>
    );
  }

  const choices: MCChoice[] = ['A', 'B', 'C', 'D'];

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-slate-400">
            Question {currentIndex + 1} of {cards.length}
          </span>
          <Badge variant="info">
            Difficulty: {currentCard.difficulty}/5
          </Badge>
        </div>
        <div className="w-full bg-slate-700 rounded h-2">
          <div
            className="bg-blue-600 h-2 rounded transition-all"
            style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <Card className="mb-6">
        <h2 className="text-xl font-semibold text-white mb-6">{currentCard.question_text}</h2>

        {/* Choices */}
        <div className="space-y-3">
          {choices.map((choice) => {
            const isSelected = selectedChoice === choice;
            const isCorrect = showFeedback && choice === feedback?.correct_answer;
            const isWrong = showFeedback && isSelected && !feedback?.is_correct;

            let borderColor = 'border-slate-700';
            let bgColor = 'bg-slate-800';

            if (showFeedback) {
              if (isCorrect) {
                borderColor = 'border-green-600';
                bgColor = 'bg-green-900';
              } else if (isWrong) {
                borderColor = 'border-red-600';
                bgColor = 'bg-red-900';
              }
            } else if (isSelected) {
              borderColor = 'border-blue-600';
              bgColor = 'bg-blue-900';
            }

            return (
              <button
                key={choice}
                onClick={() => handleSelectChoice(choice)}
                disabled={showFeedback}
                className={`w-full p-4 text-left border rounded ${borderColor} ${bgColor} text-white hover:bg-slate-700 disabled:hover:bg-transparent transition-colors`}
              >
                <span className="font-semibold mr-3">{choice}.</span>
                {currentCard.choices[choice]}
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {showFeedback && feedback && (
          <div className={`mt-6 p-4 rounded ${feedback.is_correct ? 'bg-green-900 border border-green-700' : 'bg-red-900 border border-red-700'}`}>
            <p className="font-semibold text-white mb-2">
              {feedback.is_correct ? '✓ Correct!' : '✗ Incorrect'}
            </p>
            {!feedback.is_correct && feedback.misconception && (
              <p className="text-sm text-slate-300">{feedback.misconception}</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          {!showFeedback ? (
            <Button
              onClick={handleSubmitAnswer}
              disabled={!selectedChoice || submitAnswer.isPending}
              className="flex-1"
            >
              {submitAnswer.isPending ? 'Submitting...' : 'Submit Answer'}
            </Button>
          ) : (
            <Button onClick={handleNext} className="flex-1">
              {currentIndex < cards.length - 1 ? 'Next Question' : 'Finish Session'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}