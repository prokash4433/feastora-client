import { Button } from "@/components/ui/button";

/**
 * Stage 1 placeholder page.
 * The full Feastora landing page (hero, featured packages, categories,
 * testimonials, ...) is implemented in a later stage per the roadmap.
 */
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 1 · Project Foundation
      </p>
      <h1 className="text-6xl font-medium tracking-tight text-foreground sm:text-7xl">
        Feastora
      </h1>
      <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
        A luxury catering service management platform. The design system, authentication,
        dashboards, and booking flows arrive in the next stages — this build verifies the
        foundation.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="lg">Explore Catering Services</Button>
        <Button size="lg" variant="outline">
          Become a Catering Partner
        </Button>
      </div>
    </main>
  );
}
