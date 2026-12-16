"use client";

import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  MutationCache,
  QueryCache,
} from "@tanstack/react-query";
import { useToastStore } from "../store/useToastStore";
import { QUERY_RETRY_COUNT, QUERY_STALE_TIME_MS } from "../config/query";

export default function QueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: QUERY_STALE_TIME_MS,
            refetchOnWindowFocus: false,
            retry: QUERY_RETRY_COUNT,
          },
        },
        queryCache: new QueryCache({
          onError: (error) => {
            const message =
              error?.message || "An error occurred while fetching data";
            try {
              useToastStore.getState().error(message);
            } catch {
              // fallback if store is not mounted
            }
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            const message =
              error?.message || "An error occurred during the mutation";
            try {
              useToastStore.getState().error(message);
            } catch {
              // fallback if store is not mounted
            }
          },
        }),
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
