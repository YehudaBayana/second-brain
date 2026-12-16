import { HydrationBoundary } from "@tanstack/react-query";
import { LibraryView } from "@/src/features/notes/components/LibraryView";
import { prefetchDashboardPage } from "@/src/features/dashboard/server/prefetchDashboardPage";

export const instant = false;

export default async function LibraryPage() {
  const state = await prefetchDashboardPage("library");

  return (
    <HydrationBoundary state={state}>
      <LibraryView />
    </HydrationBoundary>
  );
}
