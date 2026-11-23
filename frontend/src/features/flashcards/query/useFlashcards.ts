import { useQuery } from "@tanstack/react-query";
import { flashcardService } from "../api/FlashcardService";
import { FlashcardEntity } from "../model/FlashcardEntity";
import type { Flashcard } from "../model/types";
import { flashcardKeys } from "@/src/services/keys";

export const flashcardQueries = {
  all: () => ({
    queryKey: flashcardKeys.allCards(),
    queryFn: () => flashcardService.getAllCards(),
  }),
};

export function useGetAllCards() {
  return useQuery({
    ...flashcardQueries.all(),
    select: (cards: Flashcard[]) => FlashcardEntity.fromRawList(cards),
  });
}
