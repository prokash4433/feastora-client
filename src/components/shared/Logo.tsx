import { APP_NAME } from "@/lib/constants";

/**
 * Feastora brand mark: emerald monogram + Playfair wordmark.
 * Used in the navbar, footer, auth pages and dashboards (FR-001, FR-110).
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        role="img"
        aria-label={`${APP_NAME} icon`}
        className="h-8 w-8 shrink-0"
      >
        <circle cx="20" cy="20" r="19" fill="var(--primary)" />
        <circle
          cx="20"
          cy="20"
          r="17.25"
          fill="none"
          stroke="var(--ring)"
          strokeWidth="0.75"
        />
        <text
          x="20"
          y="27"
          textAnchor="middle"
          fontFamily="var(--font-playfair), Georgia, serif"
          fontSize="21"
          fontWeight="600"
          fill="var(--primary-foreground)"
        >
          F
        </text>
      </svg>
      <span className="font-heading text-xl font-semibold tracking-tight text-foreground">
        {APP_NAME}
      </span>
    </span>
  );
}
