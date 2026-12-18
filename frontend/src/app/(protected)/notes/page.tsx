import { HydrationBoundary } from "@tanstack/react-query";
import { NotesView } from "@/src/features/notes/components/NotesView";
import { prefetchDashboardPage } from "@/src/features/dashboard/server/prefetchDashboardPage";

export const instant = false;

export default async function NotesPage() {
  const state = await prefetchDashboardPage("notes");

  return (
    <HydrationBoundary state={state}>
      <NotesView />
    </HydrationBoundary>
  );
}
