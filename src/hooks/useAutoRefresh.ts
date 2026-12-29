import { useEffect, useState } from "react";

/**
 * Returns a counter that ticks every `intervalMs` and whenever the document
 * becomes visible again, so a list page re-fetches on its own.
 *
 * Used by the manager dashboards: a booking request submitted by a customer
 * must show up without anyone pressing reload, and a decision made in another
 * manager's tab must converge here. Callers add the returned value to their
 * fetch effect's dependency array; the effect must NOT flip its own loading
 * flag on every tick, otherwise the page flickers on each background refresh.
 *
 * `visibilitychange` alone covers both ways of coming back to the tab
 * (switching tabs and refocusing the window), so no duplicate listener is
 * registered for the same event.
 */
export function useAutoRefresh(intervalMs = 30_000): number {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), intervalMs);
    const onVisible = () => {
      if (document.visibilityState === "visible") setTick((t) => t + 1);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [intervalMs]);

  return tick;
}
