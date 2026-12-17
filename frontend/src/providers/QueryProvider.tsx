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

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      successMessage?: string;
      errorMessage?: string;
      skipToast?: boolean;
    };
  }
}

function getHttpStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" ? status : undefined;
}

function getStatusMessage(status: number | undefined): string | undefined {
  switch (status) {
    case 401:
      return "Your session expired. Please sign in again.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "The requested resource could not be found.";
    case 409:
      return "This action conflicts with the current state.";
    default:
      return undefined;
  }
}

export default function QueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const triggerToast = useToastStore((state) => state.triggerToast);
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
            const status = getHttpStatus(error);
            const statusMessage = getStatusMessage(status);
            const message =
              statusMessage ||
              error?.message ||
              "An error occurred while fetching data";
            try {
              triggerToast({ type: "error", message });
            } catch {
              // fallback if store is not mounted
            }
          },
        }),
        mutationCache: new MutationCache({
          onSuccess: (_data, _variables, _context, mutation) => {
            if (mutation.meta?.skipToast) return;

            const successMessage = mutation.meta?.successMessage;
            if (typeof successMessage === "string") {
              try {
                triggerToast({ type: "success", message: successMessage });
              } catch {
                // fallback if store is not mounted
              }
            } else {
              triggerToast({
                type: "success",
                message: "action applied successfully",
              });
            }
          },
          onError: (error, _variables, _context, mutation) => {
            const status = getHttpStatus(error);
            const statusMessage = getStatusMessage(status);
            const metaErrorMessage =
              typeof mutation.meta?.errorMessage === "string"
                ? mutation.meta.errorMessage
                : undefined;
            const message =
              error?.message ||
              statusMessage ||
              metaErrorMessage ||
              "An error occurred during the mutation";
            try {
              triggerToast({ type: "error", message });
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
