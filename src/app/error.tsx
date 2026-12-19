"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/**
 * Route-level error boundary (App Router `error.tsx` convention).
 * Shows a friendly message instead of a blank page when rendering fails.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-24 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Something went wrong
      </p>
      <h1 className="text-4xl font-medium text-foreground sm:text-5xl">
        We hit an unexpected error
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        The page could not be loaded. Please try again, or return to the homepage.
      </p>
      <div className="flex gap-3">
        <Button onClick={() => reset()}>Try again</Button>
        <Button variant="outline" asChild>
          <Link href="/">Back to homepage</Link>
        </Button>
      </div>
    </main>
  );
}
