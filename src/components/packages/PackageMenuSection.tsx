"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { MenuItemCard } from "./MenuItemCard";
import { cn } from "@/lib/utils";
import { getPackageMenuItems } from "@/services/package.service";
import type {
  CourseCount,
  MenuCourse,
  PackageMenuItem,
  PackageMenuItemsResult,
} from "@/types/package";

const COURSE_ORDER: readonly MenuCourse[] = [
  "Starters",
  "Main Course",
  "Desserts",
  "Beverages",
];

/**
 * "What's Included" section backed by the separate `package_menu_items`
 * MongoDB collection (`GET /packages/:id/menu-items`).
 *
 * Hydrates directly from SSR data on first load, then queries the Express API
 * whenever the user searches menu items or filters by course.
 */
export function PackageMenuSection({
  packageId,
  initialData,
  initialError,
}: {
  packageId: string;
  initialData: PackageMenuItemsResult | null;
  initialError: string | null;
}) {
  const [selectedCourse, setSelectedCourse] = useState<MenuCourse | "All">("All");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [data, setData] = useState<PackageMenuItemsResult | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const hydratedRef = useRef(true);
  const requestSeq = useRef(0);

  // Debounce search input so typing queries the Express API cleanly.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (
      hydratedRef.current &&
      selectedCourse === "All" &&
      debouncedQuery === "" &&
      attempt === 0
    ) {
      hydratedRef.current = false;
      return;
    }
    hydratedRef.current = false;

    const seq = ++requestSeq.current;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getPackageMenuItems(
      packageId,
      {
        ...(selectedCourse !== "All" ? { course: selectedCourse } : {}),
        ...(debouncedQuery ? { q: debouncedQuery } : {}),
      },
      controller.signal,
    )
      .then((res) => {
        if (seq !== requestSeq.current || controller.signal.aborted) return;
        setData(res);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (seq !== requestSeq.current || controller.signal.aborted) return;
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(
          cause instanceof Error ? cause.message : "Could not load included menu items.",
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [packageId, selectedCourse, debouncedQuery, attempt]);

  const courses: CourseCount[] = data?.courses ?? [];
  const totalItems = data?.totalItems ?? 0;
  const totalCourses = data?.totalCourses ?? 0;

  const grouped = useMemo(() => {
    const map = new Map<MenuCourse, PackageMenuItem[]>();
    for (const item of data?.items ?? []) {
      const existing = map.get(item.course);
      if (existing) existing.push(item);
      else map.set(item.course, [item]);
    }
    return COURSE_ORDER.filter((course) => map.has(course)).map((course) => ({
      course,
      items: map.get(course)!,
    }));
  }, [data]);

  const hasFilters = selectedCourse !== "All" || searchInput.trim() !== "";
  const resetFilters = () => {
    setSelectedCourse("All");
    setSearchInput("");
    setDebouncedQuery("");
  };

  return (
    <section id="menu" className="scroll-mt-28">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
          What&apos;s Included
        </h2>
        <p className="mt-1.5 text-sm text-neutral-400">
          {totalItems > 0
            ? `${totalItems} ${totalItems === 1 ? "item" : "items"} across ${totalCourses} ${totalCourses === 1 ? "course" : "courses"}. Everything your guests will be served.`
            : "Everything your guests will be served."}
        </p>
      </div>

      {/* Search + course filter pills */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-[230px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search menu items…"
            aria-label="Search included menu items"
            maxLength={100}
            className="h-10 w-full rounded-xl border border-white/10 bg-neutral-950/90 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 outline-none transition-all duration-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter menu by course"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCourse === "All"}
            onClick={() => setSelectedCourse("All")}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200",
              selectedCourse === "All"
                ? "border-red-500 bg-red-600 text-white shadow-[0_8px_20px_-10px_rgba(220,38,38,0.9)]"
                : "border-white/10 bg-neutral-950/80 text-neutral-300 hover:border-red-500/45 hover:text-white",
            )}
          >
            All
          </button>
          {courses.map((course) => {
            const active = selectedCourse === course.name;
            return (
              <button
                key={course.name}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCourse(course.name)}
                className={cn(
                  "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200",
                  active
                    ? "border-red-500 bg-red-600 text-white shadow-[0_8px_20px_-10px_rgba(220,38,38,0.9)]"
                    : "border-white/10 bg-neutral-950/80 text-neutral-300 hover:border-red-500/45 hover:text-white",
                )}
              >
                {course.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="mt-6">
        {error ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/25 bg-red-950/20 px-5 py-10 text-center"
          >
            <p className="text-sm text-neutral-300">{error}</p>
            <button
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : loading ? (
          <div
            aria-hidden="true"
            className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
          >
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="flex animate-pulse gap-3.5 rounded-2xl border border-white/10 bg-neutral-950/80 p-3.5"
              >
                <div className="size-[72px] shrink-0 rounded-xl bg-neutral-900" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 w-2/3 rounded bg-neutral-800" />
                  <div className="h-3 w-full rounded bg-neutral-900" />
                  <div className="h-4 w-20 rounded-full bg-neutral-900" />
                </div>
              </div>
            ))}
          </div>
        ) : grouped.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-neutral-950/60 px-6 py-12 text-center">
            <p className="font-heading text-base font-semibold text-white">
              No menu items found
            </p>
            <p className="max-w-sm text-xs text-neutral-400">
              {hasFilters
                ? "Try clearing your search or choosing another course."
                : "Menu items for this package have not been published yet."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-1 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700"
              >
                Reset menu filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-7">
            {grouped.map(({ course, items }) => (
              <div key={course}>
                <div className="mb-3 flex items-center gap-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-red-500">
                    {course}
                  </h3>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-gradient-to-r from-red-500/25 to-transparent"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {items.map((item) => (
                    <MenuItemCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
