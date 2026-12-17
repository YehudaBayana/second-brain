"use client";

import { useGetCurrentUser } from "@/src/features/auth/query/useAuth";
import { useGetNotes, useGetTopics } from "@/src/features/notes/query/useNotes";

/**
 * useDashboard
 * Encapsulates data fetching and presentation helpers for the overview dashboard.
 */
export function useDashboard() {
  const userQuery = useGetCurrentUser();
  const notesQuery = useGetNotes();
  const topicsQuery = useGetTopics();

  const user = userQuery.data?.user;
  const greetingName = user?.email ? user.email.split("@")[0] : "there";
  const notes = notesQuery.data ?? [];
  const topics = topicsQuery.data ?? [];

  const isLoading =
    userQuery.isPending || notesQuery.isPending || topicsQuery.isPending;

  const error = [userQuery.error, notesQuery.error, topicsQuery.error].find(
    (err) => err instanceof Error,
  );

  return {
    user,
    greetingName,
    notes,
    topics,
    isLoading,
    errorMessage: error?.message ?? null,
    refetch: () =>
      Promise.all([
        userQuery.refetch(),
        notesQuery.refetch(),
        topicsQuery.refetch(),
      ]),
  };
}
