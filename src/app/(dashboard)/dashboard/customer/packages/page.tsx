"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, RefreshCw, Users } from "lucide-react";
import { listPackages } from "@/services/package.service";
import type { PackageListItem } from "@/types/package";

export default function CustomerPackagesPage() {
  const [packages, setPackages] = useState<PackageListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listPackages({ limit: 24 }, controller.signal)
      .then((res) => {
        setPackages(res.items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load packages.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  if (loading) {
    return (
      <div className="mx-auto grid w-full max-w-7xl animate-pulse grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-80 rounded-2xl border border-white/10 bg-neutral-950" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">Could not load packages</p>
        <p className="mt-2 text-sm text-neutral-400">{error}</p>
        <button
          type="button"
          onClick={() => setAttempt((a) => a + 1)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-white">
            Explore Catering Packages
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Browse curated packages and view full menus before submitting a booking request.
          </p>
        </div>
        <Link
          href="/packages"
          className="rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-red-500/40"
        >
          Open Full Catalogue →
        </Link>
      </div>

      {packages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-neutral-400">
          No catering packages are currently available.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 transition-all duration-200 hover:border-red-500/40"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-neutral-900">
                  {pkg.image && (
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute left-3 top-3 rounded-full border border-red-500/40 bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-red-300 backdrop-blur-sm">
                    {pkg.category.name}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-heading text-lg font-semibold text-white">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-400">
                    {pkg.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
                <div>
                  <p className="font-heading text-lg font-bold text-red-400 tabular-nums">
                    ৳{pkg.pricePerPerson.toLocaleString("en-US")}
                    <span className="text-xs font-normal text-neutral-400"> / guest</span>
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-neutral-500">
                    <Users className="h-3 w-3" /> Min {pkg.minGuestCount} guests
                  </p>
                </div>
                <Link
                  href={`/packages/${pkg.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500"
                >
                  View Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
