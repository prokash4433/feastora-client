import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
};

/**
 * Contact Us — placeholder page (skeleton only).
 *
 * Contact form and contact details for customers and catering partners.
 *
 * Requirements: FR-004
 * Planned in: Stage 8 (see feastora-docs/development-roadmap.md).
 */
export default function ContactUsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 8 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Contact Us</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Contact form and contact details for customers and catering partners. This
        placeholder is replaced by the real implementation in Stage 8.
      </p>
    </main>
  );
}
