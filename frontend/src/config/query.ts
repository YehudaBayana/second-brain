import { QueryClient } from "@tanstack/react-query";

export const QUERY_STALE_TIME_MS = 1000 * 60 * 5;
export const QUERY_RETRY_COUNT = 1;

/**
 * Creates a per-request QueryClient for server-side prefetching so SSR data
 * matches the client's freshness window without retrying failed server calls.
 */
export function createServerQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        retry: 0,
      },
    },
  });
}
