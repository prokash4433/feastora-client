"use client";

import { useEffect } from "react";
import { ErrorStateView } from "@/components/ui/ErrorPrimitives";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] unhandled error:", error);
  }, [error]);

  return (
    <ErrorStateView
      code="500"
      title="Something Went Wrong"
      description="We encountered an unexpected server issue while loading this page. Please try again."
      onRetry={reset}
    />
  );
}
