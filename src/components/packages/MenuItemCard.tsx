import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PackageMenuItem } from "@/types/package";

const TAG_STYLES: Record<string, string> = {
  Halal: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
  Vegetarian: "border-green-500/35 bg-green-500/10 text-green-300",
  Spicy: "border-amber-500/35 bg-amber-500/10 text-amber-300",
  Signature: "border-rose-400/35 bg-rose-500/15 text-rose-200",
};

/**
 * Menu item card for the "What's Included" section (FR-040): thumbnail image
 * (or utensils icon fallback), name, short description, course pill, and
 * dietary/attribute tags loaded from the separate `package_menu_items`
 * MongoDB collection.
 */
export function MenuItemCard({ item }: { item: PackageMenuItem }) {
  return (
    <article className="group flex gap-3.5 rounded-2xl border border-white/10 bg-gradient-to-br from-neutral-950/95 to-black/95 p-3.5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.015] hover:border-red-500/50 hover:shadow-[0_14px_32px_-16px_rgba(220,38,38,0.4)] motion-reduce:transform-none motion-reduce:transition-none">
      <div className="relative flex size-[72px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-red-500/20 bg-gradient-to-br from-red-950/45 to-neutral-900 sm:size-[78px]">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="80px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-110 motion-reduce:transform-none"
          />
        ) : (
          <UtensilsCrossed
            className="h-6 w-6 text-red-400/80 transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none"
            strokeWidth={1.6}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <h4 className="font-heading text-sm font-semibold leading-snug text-white transition-colors duration-200 group-hover:text-red-400 sm:text-[15px]">
            {item.name}
          </h4>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-400">
            {item.description}
          </p>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border border-red-500/35 bg-red-600/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-300">
            {item.course}
          </span>
          {item.tags.map((tag) => (
            <span
              key={tag}
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                TAG_STYLES[tag] ?? "border-white/10 bg-white/[0.05] text-neutral-300",
              )}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
