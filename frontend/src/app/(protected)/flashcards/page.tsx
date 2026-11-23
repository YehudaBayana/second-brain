import { HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { AllFlashcardsView } from "@/src/features/flashcards/components/AllFlashcardsView";
import { prefetchAllFlashcards } from "@/src/features/flashcards/server/prefetchAllFlashcards";
import { ViewSkeleton } from "@/src/components/feedback/ViewSkeleton";

export default function FlashcardsPage() {
  return (
    <Suspense fallback={<ViewSkeleton view="library" />}>
      <FlashcardsPageContent />
    </Suspense>
  );
}

async function FlashcardsPageContent() {
  const state = await prefetchAllFlashcards();
  return (
    <HydrationBoundary state={state}>
      <AllFlashcardsView />
    </HydrationBoundary>
  );
}
