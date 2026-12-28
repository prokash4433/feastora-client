"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { AlertCircle, ArrowRight, PackageOpen, RefreshCw, Users } from "lucide-react";
import { listPackages } from "@/services/package.service";
import type { PackageListItem } from "@/types/package";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80";

export function FeaturedPackagesSection() {
  const [packages, setPackages] = useState<PackageListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFeatured = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listPackages({ availableOnly: true, limit: 6 }, signal);
      setPackages(res.items ?? []);
    } catch (err: unknown) {
      if ((err as { name?: string })?.name !== "AbortError") {
        setError(err instanceof Error ? err.message : "Failed to load featured packages.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchFeatured(controller.signal);
    return () => controller.abort();
  }, [fetchFeatured]);

  return (
    <section className="bg-neutral-950 py-16 text-white md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-red-400">
              Curated Menus
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Featured Catering Packages
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-neutral-400 sm:text-base">
              Handcrafted culinary experiences from our top-rated catering partners, ready
              for weddings, corporate galas, and private celebrations.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-600/10 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-600 hover:text-white"
          >
            View All Packages
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/70"
              >
                <div className="h-52 w-full animate-pulse bg-neutral-800" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-24 animate-pulse rounded bg-neutral-800" />
                  <div className="h-6 w-3/4 animate-pulse rounded bg-neutral-800" />
                  <div className="h-4 w-full animate-pulse rounded bg-neutral-800" />
                  <div className="h-10 w-full animate-pulse rounded-xl bg-neutral-800" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 p-10 text-center">
            <AlertCircle className="h-8 w-8 text-red-400" />
            <h3 className="mt-3 font-heading text-lg font-semibold text-white">
              Unable to Load Packages
            </h3>
            <p className="mt-1 max-w-md text-sm text-red-200/80">{error}</p>
            <button
              type="button"
              onClick={() => void fetchFeatured()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && packages.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-neutral-900/50 p-12 text-center">
            <PackageOpen className="h-10 w-10 text-neutral-500" />
            <h3 className="mt-3 font-heading text-lg font-semibold text-white">
              No Featured Packages Available
            </h3>
            <p className="mt-1 max-w-md text-sm text-neutral-400">
              New catering packages are being curated. Explore our full catalog for more
              options.
            </p>
            <Link
              href="/packages"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              Browse Catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Packages Grid */}
        {!loading && !error && packages.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, idx) => {
              const categoryLabel =
                (pkg as { categoryName?: string }).categoryName ?? "Catering";
              return (
                <motion.article
                  key={pkg.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/80 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-red-500/40"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-800">
                    <Image
                      src={pkg.image || FALLBACK_IMAGE}
                      alt={pkg.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-black/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                      {categoryLabel}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-heading text-lg font-bold text-white line-clamp-1">
                        {pkg.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400 line-clamp-2">
                        {pkg.description}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-white/10 pt-4">
                      <div className="mb-4 flex items-center justify-between text-sm">
                        <div>
                          <span className="font-heading text-lg font-bold text-red-400">
                            ${pkg.pricePerPerson}
                          </span>
                          <span className="text-xs text-neutral-400"> / person</span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs text-neutral-300">
                          <Users className="h-3.5 w-3.5 text-red-400" />
                          Min {pkg.minGuestCount} guests
                        </span>
                      </div>

                      <Link
                        href={`/packages/${pkg.id}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700"
                      >
                        View Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
