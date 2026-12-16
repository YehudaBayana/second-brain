import { HydrationBoundary } from "@tanstack/react-query";
import { AllFlashcardsView } from "@/src/features/flashcards/components/AllFlashcardsView";
import { prefetchAllFlashcards } from "@/src/features/flashcards/server/prefetchAllFlashcards";

export const instant = false;

export default async function FlashcardsPage() {
  const state = await prefetchAllFlashcards();
  return (
    <HydrationBoundary state={state}>
      <AllFlashcardsView />
    </HydrationBoundary>
  );
}
