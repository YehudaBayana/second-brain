import { dehydrate, type QueryClient } from "@tanstack/react-query";
import { createServerQueryClient } from "@/src/config/query";
import { noteQueries } from "@/src/features/notes/query/useNotes";
import { reviewQueries } from "@/src/features/review/query/useReview";
import {
  awaitServerPrefetches,
  getServerRequestOptions,
} from "@/src/services/serverRequest";
import { dashboardQueries } from "../query/useDashboard";

type DashboardPage = "shell" | "overview" | "library" | "review";

export async function prefetchDashboardPage(
  page: DashboardPage,
  existingQueryClient?: QueryClient,
) {
  const requestOptions = await getServerRequestOptions();
  const queryClient = existingQueryClient ?? createServerQueryClient();

  const queries = [
    ...(page === "overview" || page === "library"
      ? [
          queryClient.fetchQuery(noteQueries.notes(requestOptions)),
          queryClient.fetchQuery(noteQueries.topics(requestOptions)),
        ]
      : []),
    ...(page === "shell" ||
    page === "overview" ||
    page === "library" ||
    page === "review"
      ? [queryClient.fetchQuery(dashboardQueries.stats(requestOptions))]
      : []),
    ...(page === "review"
      ? [queryClient.fetchQuery(reviewQueries.dueCards(requestOptions))]
      : []),
  ];

  await awaitServerPrefetches(queries);
  return dehydrate(queryClient);
}
