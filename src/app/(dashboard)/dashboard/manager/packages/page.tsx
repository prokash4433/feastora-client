"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Edit, Eye, Plus, RefreshCw, Trash2, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { deleteManagerPackage, listManagerPackages } from "@/services/package.service";
import type { ManagerPackage } from "@/services/package.service";

type Notice = { tone: "success" | "error"; text: string } | null;

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState<Notice>(null);

  // Delete flow: the selected package, plus a busy flag that both disables the
  // confirm button and guards against duplicate submissions.
  const [deleteTarget, setDeleteTarget] = useState<ManagerPackage | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    // Scoped endpoint: a manager only ever lists their OWN packages, so every
    // Edit/Delete action below targets a package they are allowed to manage.
    listManagerPackages({ limit: 50 }, controller.signal)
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

  const handleDelete = useCallback(async () => {
    if (!deleteTarget || deleting) return;
    const target = deleteTarget;
    setDeleting(true);
    try {
      const result = await deleteManagerPackage(target.id);
      setDeleteTarget(null);
      setNotice({
        tone: "success",
        text: result.archived
          ? `"${target.title}" was archived because ${result.bookingCount} booking${
              result.bookingCount === 1 ? " already references" : "s already reference"
            } it — the booking history is untouched and the package is now hidden from new bookings.`
          : `"${target.title}" was deleted successfully.`,
      });
      setAttempt((a) => a + 1);
    } catch (err: unknown) {
      setDeleteTarget(null);
      setNotice({
        tone: "error",
        text: err instanceof Error ? err.message : "Could not delete the package.",
      });
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, deleting]);

  if (loading) {
    return (
      <div className="mx-auto grid w-full max-w-7xl animate-pulse grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-72 rounded-2xl border border-white/10 bg-neutral-950"
          />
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
          onClick={() => {
            setLoading(true);
            setAttempt((a) => a + 1);
          }}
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
            Manage Catering Packages
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Create, edit, and manage your catering packages and their included menus.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setLoading(true);
              setAttempt((a) => a + 1);
            }}
            aria-label="Refresh packages"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-neutral-200 hover:border-red-500/40"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <Link
            href="/dashboard/manager/packages/create"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
          >
            <Plus className="h-4 w-4" />
            Create Package
          </Link>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={cn(
            "rounded-xl border px-4 py-3 text-xs",
            notice.tone === "success"
              ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-200"
              : "border-red-500/30 bg-red-950/30 text-red-200",
          )}
        >
          {notice.text}
        </div>
      )}

      {packages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-neutral-950 p-10 text-center">
          <p className="text-sm font-medium text-neutral-300">No packages created yet.</p>
          <Link
            href="/dashboard/manager/packages/create"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
          >
            <Plus className="h-4 w-4" />
            Create Your First Package
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => {
            const archived = pkg.visibility === "hidden" || pkg.isActive === false;
            return (
              <div
                key={pkg.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 transition-all hover:border-red-500/40"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-neutral-900">
                    {(pkg.imageUrl ?? pkg.images[0]) && (
                      <img
                        src={(pkg.imageUrl ?? pkg.images[0]) as string}
                        alt={pkg.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute left-3 top-3 rounded-full border border-red-500/40 bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-red-300">
                      {pkg.category || "Uncategorized"}
                    </span>
                    <span
                      className={cn(
                        "absolute right-3 top-3 rounded-full border bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold",
                        archived
                          ? "border-amber-500/35 text-amber-300"
                          : pkg.isAvailable === false
                            ? "border-white/15 text-neutral-400"
                            : "border-emerald-500/35 text-emerald-300",
                      )}
                    >
                      {archived
                        ? "Archived"
                        : pkg.isAvailable === false
                          ? "Unavailable"
                          : "Available"}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-heading text-lg font-semibold text-white">
                      {pkg.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-400">
                      {pkg.description}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="font-semibold text-red-400 tabular-nums">
                        ৳{pkg.pricePerGuest.toLocaleString("en-US")} / guest
                      </span>
                      <span className="inline-flex items-center gap-1 text-neutral-400">
                        <Users className="h-3.5 w-3.5" /> Min {pkg.minGuests}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 px-5 py-3.5">
                  <Link
                    href={`/packages/${pkg.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Menu
                  </Link>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/manager/packages/${pkg.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.03] px-2.5 py-1.5 text-xs font-semibold text-white hover:border-red-500/40"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setNotice(null);
                        setDeleteTarget(pkg);
                      }}
                      disabled={deleting}
                      aria-label={`Delete ${pkg.title}`}
                      className="inline-flex items-center rounded-lg border border-red-500/30 bg-red-600/10 p-1.5 text-red-400 hover:bg-red-600/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete catering package"
        message={`Delete "${deleteTarget?.title ?? ""}"? If it has existing bookings the package will be archived instead, so every historical booking keeps its original name, price, and menu.`}
        confirmLabel="Delete Package"
        destructive
        loading={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
