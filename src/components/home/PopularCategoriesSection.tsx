"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { AlertCircle, RefreshCw, UtensilsCrossed } from "lucide-react";
import { listCategories } from "@/services/category.service";
import type { Category } from "@/types/package";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80";

export function PopularCategoriesSection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async (signal?: AbortSignal) => {
    try {
      const items = await listCategories(signal);
      const unique = items
        .filter((c) => c.isActive !== false)
        .filter(
          (cat, index, arr) =>
            arr.findIndex((other) => other.id === cat.id || other.slug === cat.slug) === index,
        )
        .slice(0, 5);
      setCategories(unique);
    } catch (err: unknown) {
      if ((err as { name?: string })?.name !== "AbortError") {
        setError(err instanceof Error ? err.message : "Failed to load catering categories.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    listCategories(controller.signal)
      .then((items) => {
        if (!active) return;
        const unique = items
          .filter((c) => c.isActive !== false)
          .filter(
            (cat, index, arr) =>
              arr.findIndex((other) => other.id === cat.id || other.slug === cat.slug) === index,
          )
          .slice(0, 5);
        setCategories(unique);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active || (err as { name?: string })?.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load catering categories.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return (
    <section className="bg-neutral-50 py-20 text-neutral-900 dark:bg-neutral-950 dark:text-white md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-600 dark:text-amber-400">
            Event Specialties
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-4xl">
            Popular Catering Categories
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400 sm:text-base">
            Explore curated culinary styles tailored for every milestone and gathering.
          </p>
        </motion.div>

        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-neutral-200 bg-neutral-200/70 dark:border-white/10 dark:bg-neutral-900"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 p-10 text-center">
            <AlertCircle className="h-8 w-8 text-red-400" />
            <p className="mt-3 font-heading text-base font-semibold text-white">
              Unable to Load Categories
            </p>
            <p className="mt-1 text-sm text-red-200/80">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError(null);
                void fetchCategories();
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && categories.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-neutral-900/50 p-10 text-center text-sm text-neutral-400">
            No catering categories available right now.
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                className="group relative h-80 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-xl transition-all duration-300 hover:border-red-500/50 hover:shadow-[0_20px_45px_-15px_rgba(220,38,38,0.45)]"
              >
                <Link
                  href={`/packages?category=${encodeURIComponent(cat.slug || cat.name)}`}
                  className="block h-full w-full"
                >
                  <Image
                    src={cat.image || FALLBACK_IMAGE}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 20vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <div className="mb-3 flex size-10 items-center justify-center rounded-xl border border-amber-400/30 bg-red-600/90 text-white shadow-lg backdrop-blur-sm">
                      <UtensilsCrossed className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-base font-bold text-white">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="mt-1 text-xs text-neutral-300 line-clamp-2">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
