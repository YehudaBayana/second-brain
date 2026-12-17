import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reviewService } from "../api/ReviewService";
import { FlashcardEntity } from "@/src/features/flashcards/model/FlashcardEntity";
import type {
  Flashcard,
  ReviewGrade,
} from "@/src/features/flashcards/model/types";
import { flashcardKeys, noteKeys, reviewKeys } from "@/src/services/keys";
import type { RequestOptions } from "@/src/services/apiClient";

export const reviewQueries = {
  dueCards: (options?: RequestOptions) => ({
    queryKey: reviewKeys.dueCards(),
    queryFn: () => reviewService.getDueCards(options),
  }),
};

export function useGetDueCards() {
  return useQuery({
    ...reviewQueries.dueCards(),
    select: (cards: Flashcard[]) => FlashcardEntity.fromRawList(cards),
  });
}

export function useGradeCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cardId, grade }: { cardId: string; grade: ReviewGrade }) =>
      reviewService.gradeCard(cardId, grade),
    onSuccess: () => {
      queryClient.setQueryData<Flashcard[]>(reviewKeys.dueCards(), (cards) =>
        cards?.slice(1),
      );
      queryClient.invalidateQueries({ queryKey: noteKeys.list() });
      queryClient.invalidateQueries({ queryKey: flashcardKeys.allCards() });
    },
  });
}
