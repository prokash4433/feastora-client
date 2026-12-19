import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Custom 404 page (required by the assignment's error-page requirements). */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-24 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Error 404
      </p>
      <h1 className="text-5xl font-medium text-foreground sm:text-6xl">Page not found</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button asChild>
        <Link href="/">Back to homepage</Link>
      </Button>
    </main>
  );
}
