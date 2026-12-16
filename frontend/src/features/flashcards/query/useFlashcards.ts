import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { flashcardService } from "../api/FlashcardService";
import { FlashcardEntity } from "../model/FlashcardEntity";
import type { CreateFlashcardInput, Flashcard } from "../model/types";
import {
  dashboardKeys,
  flashcardKeys,
  noteKeys,
  reviewKeys,
} from "@/src/services/keys";
import type { RequestOptions } from "@/src/services/apiClient";

export const flashcardQueries = {
  all: (options?: RequestOptions) => ({
    queryKey: flashcardKeys.allCards(),
    queryFn: () => flashcardService.getAllCards(options),
  }),
};

export function useGetAllCards() {
  return useQuery({
    ...flashcardQueries.all(),
    select: (cards: Flashcard[]) => FlashcardEntity.fromRawList(cards),
  });
}

export function useCreateFlashcard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateFlashcardInput) =>
      flashcardService.createCard(input),
    onSuccess: async (_card, input) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: flashcardKeys.allCards() }),
        queryClient.invalidateQueries({ queryKey: reviewKeys.dueCards() }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() }),
        ...(input.noteId
          ? [queryClient.invalidateQueries({ queryKey: noteKeys.detail(input.noteId) })]
          : []),
      ]);
    },
  });
}
