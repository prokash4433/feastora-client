"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowDownNarrowWide,
  ArrowUpDown,
  ArrowUpNarrowWide,
  Check,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PackageSort as SortMode } from "@/services/package.service";

/**
 * Custom accessible sort dropdown following Feastora's black-and-red theme
 * (FR-033). Supports pointer and full keyboard navigation (Arrow keys, Home,
 * End, Enter, Space, Escape) and forwards selection to the backend query.
 */
const SORT_OPTIONS: {
  value: SortMode;
  label: string;
  hint: string;
  icon: typeof Sparkles;
}[] = [
  {
    value: "newest",
    label: "Newest First",
    hint: "Recently published",
    icon: Sparkles,
  },
  {
    value: "price_asc",
    label: "Price: Low to High",
    hint: "Most budget-friendly",
    icon: ArrowDownNarrowWide,
  },
  {
    value: "price_desc",
    label: "Price: High to Low",
    hint: "Premium selections",
    icon: ArrowUpNarrowWide,
  },
];

export function PackageSort({
  value,
  onChange,
}: {
  value: SortMode;
  onChange: (sort: SortMode) => void;
}) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    Math.max(
      0,
      SORT_OPTIONS.findIndex((option) => option.value === value),
    ),
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selected =
    SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0]!;
  const SelectedIcon = selected.icon;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const selectOption = (sort: SortMode) => {
    onChange(sort);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const openMenu = () => {
    const currentIndex = SORT_OPTIONS.findIndex((option) => option.value === value);
    setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
    setOpen(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case "Escape":
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        break;
      case "ArrowDown":
        event.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % SORT_OPTIONS.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setHighlightedIndex(
          (prev) => (prev - 1 + SORT_OPTIONS.length) % SORT_OPTIONS.length,
        );
        break;
      case "Home":
        event.preventDefault();
        setHighlightedIndex(0);
        break;
      case "End":
        event.preventDefault();
        setHighlightedIndex(SORT_OPTIONS.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        selectOption(SORT_OPTIONS[highlightedIndex]!.value);
        break;
      default:
        break;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full sm:w-64" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={`Sort packages: ${selected.label}`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2.5 rounded-xl border bg-gradient-to-r from-neutral-950 to-neutral-900/90 px-3.5 text-sm font-medium text-white transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/70",
          open
            ? "border-red-500/70 shadow-[0_0_26px_-10px_rgba(220,38,38,0.75)]"
            : "border-white/10 hover:border-red-500/45 hover:shadow-[0_0_18px_-10px_rgba(220,38,38,0.45)]",
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-red-600/15 text-red-500">
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <SelectedIcon className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
          <span className="truncate">{selected.label}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-red-500 transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Sort packages"
          className="absolute right-0 z-40 mt-2 w-full min-w-[240px] origin-top overflow-hidden rounded-xl border border-red-500/35 bg-neutral-950/98 p-1.5 shadow-[0_24px_55px_-18px_rgba(0,0,0,0.9),0_0_30px_-14px_rgba(220,38,38,0.45)] backdrop-blur-xl animate-in fade-in-0 zoom-in-95 duration-150"
        >
          {SORT_OPTIONS.map((option, index) => {
            const OptionIcon = option.icon;
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectOption(option.value)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150",
                  isSelected
                    ? "bg-gradient-to-r from-red-600/25 to-red-950/30 text-white"
                    : isHighlighted
                      ? "bg-white/[0.06] text-white"
                      : "text-neutral-300",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg border transition-colors",
                      isSelected
                        ? "border-red-500/50 bg-red-600 text-white"
                        : "border-white/10 bg-white/[0.04] text-red-400",
                    )}
                  >
                    <OptionIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-medium leading-tight">
                      {option.label}
                    </span>
                    <span className="text-[11px] text-neutral-400">{option.hint}</span>
                  </span>
                </span>
                {isSelected && (
                  <Check className="h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
