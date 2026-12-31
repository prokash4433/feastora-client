import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { PackageDetails } from "@/components/packages/PackageDetails";
import { ErrorState } from "@/components/shared/ErrorState";
import {
  fetchPackageByIdServer,
  fetchPackageMenuItemsServer,
  ServerApiError,
} from "@/services/package.server";

export const metadata: Metadata = {
  title: "Catering Package Details",
  description:
    "View complete package details, included 4-course menu items, pricing breakdown, additional information, and send a booking request.",
};

function PackageDetailsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto w-full max-w-7xl animate-pulse px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="mb-4 h-4 w-48 rounded bg-neutral-900" />
      <div className="h-[360px] w-full rounded-2xl bg-neutral-900/90 lg:h-[440px]" />
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="h-6 w-36 rounded-full bg-neutral-900" />
          <div className="h-10 w-3/4 rounded bg-neutral-800" />
          <div className="h-4 w-full rounded bg-neutral-900" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-24 rounded-2xl bg-neutral-900/80" />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-neutral-900/70" />
        </div>
        <div className="lg:col-span-4">
          <div className="h-[460px] rounded-2xl border border-white/10 bg-neutral-950/80" />
        </div>
      </div>
    </div>
  );
}

/**
 * Server Component loader fetching the package and its separate
 * `package_menu_items` collection from MongoDB through the Express API.
 */
async function PackageDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [pkgSettled, menuSettled] = await Promise.allSettled([
    fetchPackageByIdServer(id),
    fetchPackageMenuItemsServer(id),
  ]);

  if (pkgSettled.status === "rejected") {
    const reason = pkgSettled.reason;
    if (reason instanceof ServerApiError && (reason.status === 401 || reason.status === 403)) {
      redirect(`/register?redirect=${encodeURIComponent(`/packages/${id}`)}`);
    }
    if (reason instanceof ServerApiError && (reason.status === 404 || reason.status === 400)) {
      notFound();
    }
    const message =
      reason instanceof Error
        ? reason.message
        : "We couldn't load this catering package right now.";
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState title="Could not load package" description={message} />
        <div className="mt-6 text-center">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 text-sm font-medium text-red-400 transition-colors hover:text-red-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to all packages
          </Link>
        </div>
      </div>
    );
  }

  if (
    menuSettled.status === "rejected" &&
    menuSettled.reason instanceof ServerApiError &&
    (menuSettled.reason.status === 401 || menuSettled.reason.status === 403)
  ) {
    redirect(`/register?redirect=${encodeURIComponent(`/packages/${id}`)}`);
  }

  const initialMenu = menuSettled.status === "fulfilled" ? menuSettled.value : null;
  const initialMenuError =
    menuSettled.status === "rejected"
      ? menuSettled.reason instanceof Error
        ? menuSettled.reason.message
        : "We couldn't load included menu items."
      : null;

  return (
    <PackageDetails
      pkg={pkgSettled.value}
      initialMenu={initialMenu}
      initialMenuError={initialMenuError}
    />
  );
}

/**
 * Catering Package Details route: `/packages/[id]` (FR-040, FR-041).
 *
 * Wrapped in `<Suspense>` for Next.js 16 Cache Components streaming SSR.
 */
export default function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="flex-1 bg-black">
      <Suspense fallback={<PackageDetailsSkeleton />}>
        <PackageDetailsLoader params={params} />
      </Suspense>
    </main>
  );
}
