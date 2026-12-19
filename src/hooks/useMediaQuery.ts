import { useSyncExternalStore } from "react";

function subscribeTo(query: string, onChange: () => void): () => void {
  const list = window.matchMedia(query);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
}

/**
 * Reactive `window.matchMedia` subscription for CSS-breakpoint logic in JS
 * (mobile menu, dashboard sidebar collapse — FR-001, FR-111).
 *
 * Implemented with `useSyncExternalStore` so the media query stays the single
 * external source of truth — no setState-in-effect. The server snapshot is
 * `false`, keeping SSR and the first client render identical.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => subscribeTo(query, onChange),
    () => window.matchMedia(query).matches,
    () => false,
  );
}
