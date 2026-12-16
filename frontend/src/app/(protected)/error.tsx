"use client";

import { useRouter } from "next/navigation";
import { QueryErrorAlert } from "@/src/components/feedback/QueryErrorAlert";

export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  return (
    <QueryErrorAlert
      title="Could not load your learning workspace"
      message={
        error.message || "Something went wrong while fetching your data."
      }
      onRetry={() => {
        router.refresh();
        reset();
      }}
    />
  );
}
