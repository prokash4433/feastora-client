"use client";

import { useState } from "react";
import { Search } from "lucide-react";

/**
 * Package name search box (FR-031): a controlled input plus a Search
 * button that submits the term to the backend query (CH-1). The parent
 * owns the URL state; this component only mirrors it and emits the
 * submitted value — Enter and the button behave identically.
 */
export function PackageSearch({
  value,
  onSearch,
  busy = false,
}: {
  value: string;
  onSearch: (term: string) => void;
  busy?: boolean;
}) {
  const [term, setTerm] = useState(value);
  const [prevValue, setPrevValue] = useState(value);

  // Adjust local text when the URL changes elsewhere (clear filters,
  // back/forward navigation) — render-time sync, per the React docs
  // pattern for adjusting state when props change.
  if (prevValue !== value) {
    setPrevValue(value);
    setTerm(value);
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(term.trim());
      }}
      className="flex w-full items-center gap-2"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
          aria-hidden="true"
        />
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Search packages by name…"
          aria-label="Search packages by name"
          maxLength={100}
          className="h-11 w-full rounded-xl border border-white/10 bg-neutral-950/90 pl-10 pr-4 text-sm text-white placeholder:text-neutral-500 outline-none transition-all duration-200 hover:border-red-500/35 focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="h-11 shrink-0 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(220,38,38,0.85)] transition-all duration-200 hover:bg-red-700 hover:shadow-[0_14px_28px_-12px_rgba(220,38,38,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-60"
      >
        Search
      </button>
    </form>
  );
}
