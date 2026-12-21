"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images, UtensilsCrossed, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 5-photo asymmetric showcase gallery matching Feastora's reference design,
 * with a keyboard-accessible fullscreen lightbox ("View all photos").
 */
export function PackageGallery({
  name,
  images,
}: {
  name: string;
  images: string[];
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const count = images.length;
  const openAt = (index: number) => {
    if (count === 0) return;
    setLightboxIndex(index);
  };
  const close = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + count) % count,
    );
  }, [count]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % count));
  }, [count]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") showPrev();
      if (event.key === "ArrowRight") showNext();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, close, showPrev, showNext]);

  if (count === 0) {
    return (
      <div className="flex aspect-[16/7] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-br from-red-950/35 via-neutral-950 to-black text-neutral-500">
        <UtensilsCrossed className="h-10 w-10 text-red-500/60" aria-hidden="true" />
        <span className="text-xs uppercase tracking-[0.25em]">No images available</span>
      </div>
    );
  }

  const mainImage = images[0]!;
  const sideImages = images.slice(1, 5);

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 shadow-[0_24px_60px_-28px_rgba(220,38,38,0.35)]">
        <div
          className={cn(
            "grid gap-2 p-2",
            sideImages.length > 0
              ? "grid-cols-1 md:grid-cols-4 md:grid-rows-2 md:h-[400px] lg:h-[440px]"
              : "grid-cols-1 h-[320px] md:h-[420px]",
          )}
        >
          {/* Main hero image */}
          <button
            type="button"
            onClick={() => openAt(0)}
            aria-label={`View photo 1 of ${count} for ${name}`}
            className={cn(
              "group relative min-h-[240px] overflow-hidden rounded-xl bg-neutral-900 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
              sideImages.length > 0 ? "md:col-span-2 md:row-span-2" : "w-full",
            )}
          >
            <Image
              src={mainImage}
              alt={name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 55vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent transition-opacity duration-300 group-hover:from-black/55"
            />
          </button>

          {/* 2×2 secondary grid on desktop; horizontal strip on mobile */}
          {sideImages.length > 0 && (
            <div className="grid grid-cols-2 gap-2 md:contents">
              {sideImages.map((src, idx) => {
                const photoIndex = idx + 1;
                return (
                  <button
                    key={`${src}-${photoIndex}`}
                    type="button"
                    onClick={() => openAt(photoIndex)}
                    aria-label={`View photo ${photoIndex + 1} of ${count} for ${name}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 md:aspect-auto"
                  >
                    <Image
                      src={src}
                      alt={`${name} preview ${photoIndex + 1}`}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transform-none"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-black/15 transition-colors duration-300 group-hover:bg-black/0"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* View all photos trigger */}
        <button
          type="button"
          onClick={() => openAt(0)}
          className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/80 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-[1.03] hover:border-red-500/60 hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 motion-reduce:transform-none"
        >
          <Images className="h-3.5 w-3.5" aria-hidden="true" />
          View all photos ({count})
        </button>
      </div>

      {/* Lightbox modal */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} photo gallery`}
          className="fixed inset-0 z-50 flex flex-col bg-black/95 p-4 backdrop-blur-md sm:p-6"
          onClick={close}
        >
          <div
            className="mx-auto flex w-full max-w-5xl items-center justify-between pb-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="truncate font-heading text-lg font-semibold text-white">
                {name}
              </p>
              <p className="text-xs text-neutral-400">
                Photo {lightboxIndex + 1} of {count}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close gallery"
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-neutral-900 text-white transition-colors hover:border-red-500 hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-950">
              <Image
                src={images[lightboxIndex]!}
                alt={`${name} photo ${lightboxIndex + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 flex size-11 items-center justify-center rounded-full border border-white/15 bg-black/75 text-white backdrop-blur-md transition-all hover:border-red-500 hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photo"
                  className="absolute right-3 flex size-11 items-center justify-center rounded-full border border-white/15 bg-black/75 text-white backdrop-blur-md transition-all hover:border-red-500 hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {count > 1 && (
            <div
              className="mx-auto mt-4 flex w-full max-w-5xl items-center justify-center gap-2 overflow-x-auto pb-1"
              onClick={(event) => event.stopPropagation()}
            >
              {images.map((src, idx) => (
                <button
                  key={`thumb-${src}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Select photo ${idx + 1}`}
                  className={cn(
                    "relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                    idx === lightboxIndex
                      ? "border-red-500 ring-2 ring-red-500/40"
                      : "border-white/10 opacity-60 hover:opacity-100",
                  )}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
