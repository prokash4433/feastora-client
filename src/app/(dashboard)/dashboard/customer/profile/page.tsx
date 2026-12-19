import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile",
};

/**
 * Profile — placeholder page (skeleton only).
 *
 * Display and update name, profile image, phone number, address and basic account information.
 *
 * Requirements: FR-055
 * Planned in: Stage 2 (see feastora-docs/development-roadmap.md).
 */
export default function CustomerProfilePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">
        Stage 2 · Planned
      </p>
      <h1 className="mt-3 text-4xl font-medium text-foreground">Profile</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Display and update name, profile image, phone number, address and basic account
        information. This placeholder is replaced by the real implementation in Stage 2.
      </p>
    </main>
  );
}
