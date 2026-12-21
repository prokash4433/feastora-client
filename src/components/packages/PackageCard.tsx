import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Users, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/shared/Button";
import type { PackageListItem } from "@/types/package";

/**
 * Package card for the All Packages grid (FR-030, FR-110): image, name,
 * short description, catering category, serving style, availability pill,
 * price per person, minimum guest requirement and a View Details action
 * linking to `/packages/[id]`.
 *
 * Every value comes directly from MongoDB via the Express API — nothing is
 * hardcoded. Smooth GPU-accelerated scaling and crimson hover glow match
 * Feastora's black-and-red identity.
 */
export function PackageCard({ pkg }: { pkg: PackageListItem }) {
  const unavailable = pkg.isAvailable === false;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-neutral-950/95 to-black/95 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:border-red-500/60 hover:shadow-[0_22px_48px_-16px_rgba(220,38,38,0.42)] motion-reduce:transform-none motion-reduce:transition-none">
      {/* Subtle crimson glow line on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-900">
        {pkg.image ? (
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transform-none"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-neutral-600"
            aria-hidden="true"
          >
            No image
          </div>
        )}

        {/* Editorial vignette overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent transition-opacity duration-300 group-hover:from-black/85"
        />

        {/* Category pill */}
        <span className="absolute left-3 top-3 rounded-full border border-red-500/40 bg-black/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-red-400 backdrop-blur-md transition-colors duration-300 group-hover:border-red-500/70 group-hover:bg-red-600 group-hover:text-white">
          {pkg.category.name}
        </span>

        {/* Unavailable indicator (only shown when explicitly unavailable) */}
        {unavailable && (
          <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-neutral-900/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-300 backdrop-blur-md">
            Unavailable
          </span>
        )}

        {/* Serving style badge */}
        {pkg.servingStyle && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-2.5 py-1 text-[11px] font-medium text-neutral-100 backdrop-blur-md transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transform-none">
            <UtensilsCrossed className="h-3 w-3 text-red-500" aria-hidden="true" />
            {pkg.servingStyle}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-lg font-semibold leading-snug text-white transition-colors duration-300 group-hover:text-red-400">
          {pkg.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-400">
          {pkg.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5 text-sm">
          <span className="font-heading text-xl font-semibold text-white">
            <span className="text-red-500">৳</span>
            {pkg.pricePerPerson.toLocaleString("en-US")}
            <span className="ml-1 font-sans text-xs font-normal text-neutral-400">
              / person
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-neutral-300 transition-colors duration-300 group-hover:border-red-500/35 group-hover:text-white">
            <Users className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
            Min {pkg.minGuestCount}
          </span>
        </div>

        <div className="mt-4 flex-1" />
        <Button
          asChild
          className="group/btn h-10 w-full rounded-xl bg-red-600 font-semibold text-white shadow-[0_10px_22px_-12px_rgba(220,38,38,0.85)] transition-all duration-300 hover:bg-red-700 hover:shadow-[0_14px_28px_-10px_rgba(220,38,38,1)]"
        >
          <Link href={`/packages/${pkg.id}`} className="flex items-center justify-center gap-2">
            View Details
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </Link>
        </Button>
      </div>
    </article>
  );
}
