import { HydrationBoundary } from "@tanstack/react-query";
import { OverviewView } from "@/src/features/dashboard/components/OverviewView";
import { prefetchDashboardPage } from "@/src/features/dashboard/server/prefetchDashboardPage";

export const instant = false;

export default async function OverviewPage() {
  const state = await prefetchDashboardPage("overview");

  return (
    <HydrationBoundary state={state}>
      <OverviewView />
    </HydrationBoundary>
  );
}
