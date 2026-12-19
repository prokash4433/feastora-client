import { useEffect, useState } from "react";

/**
 * Returns `value` after it stopped changing for `delayMs`.
 *
 * Used by backend-driven search (FR-031, CH-1) so each keystroke does not
 * fire a request: callers debounce the input and pass the settled value to
 * the query hook.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
