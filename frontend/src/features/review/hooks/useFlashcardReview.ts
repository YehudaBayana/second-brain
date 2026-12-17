"use client";

import { useGetDueCards, useGradeCard } from "../query/useReview";
import { useReviewSessionStore } from "../store/useReviewSessionStore";
import type { ReviewGrade } from "@/src/features/flashcards/model/types";

/**
 * useFlashcardReview
 * Custom hook encapsulating flashcard retrieval, card revelation state,
 * grading mutations, and error handling.
 */
export function useFlashcardReview() {
  const dueCardsQuery = useGetDueCards();
  const gradeMutation = useGradeCard();

  const { isRevealed, sessionError, reveal, conceal, setSessionError } =
    useReviewSessionStore();

  const cards = dueCardsQuery.data ?? [];
  const currentCard = cards[0] ?? null;

  const gradeCurrentCard = async (grade: ReviewGrade) => {
    if (!currentCard) return;
    setSessionError(null);

    try {
      await gradeMutation.mutateAsync({ cardId: currentCard.id, grade });
      conceal();
    } catch (cause) {
      setSessionError(
        cause instanceof Error ? cause.message : "Could not save your review.",
      );
    }
  };

  const handleReveal = () => {
    reveal();
  };

  const error =
    dueCardsQuery.error instanceof Error ? dueCardsQuery.error : null;

  return {
    currentCard,
    cards,
    remainingCount: cards.length,
    isRevealed,
    sessionError,
    errorMessage: error?.message ?? null,
    isLoading: dueCardsQuery.isPending,
    isGrading: gradeMutation.isPending,
    reveal: handleReveal,
    gradeCurrentCard,
    clearError: () => setSessionError(null),
    refetchCards: () => Promise.all([dueCardsQuery.refetch()]),
  };
}
