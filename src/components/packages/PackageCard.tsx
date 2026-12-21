import Image from "next/image";
import Link from "next/link";
import { Users } from "lucide-react";
import { Button } from "@/components/shared/Button";
import type { PackageListItem } from "@/types/package";

/**
 * Package card for the All Packages grid (FR-030, FR-110): image, name,
 * short description, catering category, price per person, minimum guest
 * requirement and a View Details action linking to `/packages/[id]`.
 *
 * Every value comes from the API row — nothing is rendered from static
 * data. The image scales on hover; the card body keeps equal heights via
 * the grid's `h-full flex flex-col` rule (ui-ux-design.md §Cards).
 */
export function PackageCard({ pkg }: { pkg: PackageListItem }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-neutral-950/70 transition-colors hover:border-red-600/50">
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-900">
        {pkg.image ? (
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-neutral-600"
            aria-hidden="true"
          >
            No image
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-black/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-red-500 backdrop-blur-sm">
          {pkg.category.name}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-heading text-lg font-semibold text-white transition-colors group-hover:text-red-500">
          {pkg.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-neutral-400">
          {pkg.description}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 text-sm">
          <span className="font-heading text-xl font-semibold text-white">
            ৳{pkg.pricePerPerson.toLocaleString("en-US")}
            <span className="ml-1 text-xs font-normal text-neutral-500">/ person</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-300">
            <Users className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
            Min {pkg.minGuestCount}
          </span>
        </div>

        <div className="mt-4 flex-1" />
        <Button
          asChild
          className="w-full rounded-lg bg-red-600 font-semibold text-white hover:bg-red-700"
        >
          <Link href={`/packages/${pkg.id}`}>View Details</Link>
        </Button>
      </div>
    </article>
  );
}
