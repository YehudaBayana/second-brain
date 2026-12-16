import { HydrationBoundary } from "@tanstack/react-query";
import { ReviewView } from "@/src/features/review/components/ReviewView";
import { prefetchDashboardPage } from "@/src/features/dashboard/server/prefetchDashboardPage";

export const instant = false;

export default async function ReviewPage() {
  const state = await prefetchDashboardPage("review");

  return (
    <HydrationBoundary state={state}>
      <ReviewView />
    </HydrationBoundary>
  );
}
