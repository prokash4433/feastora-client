"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, Save } from "lucide-react";
import { api } from "@/lib/api-client";
import { getPackageById } from "@/services/package.service";

function ManagerEditPackageContent() {
  const params = useParams<{ id: string }>();
  const packageId = params?.id;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [minGuestCount, setMinGuestCount] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!packageId) return;
    const controller = new AbortController();
    // No silent `.catch(() => setLoading(false))` — a failed load must surface
    // as an error state with retry instead of a blank form.
    getPackageById(packageId, controller.signal)
      .then((pkg) => {
        setName(pkg.name);
        setDescription(pkg.description);
        setPricePerPerson(String(pkg.pricePerPerson));
        setMinGuestCount(String(pkg.minGuestCount));
        setLoadError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoadError(
          err instanceof Error ? err.message : "Could not load this package.",
        );
        setLoading(false);
      });
    return () => controller.abort();
  }, [packageId, attempt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageId) return;
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      // Existing endpoint: PATCH /manager/packages/:id (manager CRUD, FR-062).
      await api.patch(
        `/manager/packages/${encodeURIComponent(packageId)}`,
        {
          title: name.trim(),
          description: description.trim(),
          pricePerGuest: Number(pricePerPerson),
          minGuests: Number(minGuestCount),
        },
        { auth: true },
      );
      setStatusMsg("Package updated successfully.");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update package.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-neutral-900" />
        <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">Could not load package</p>
        <p className="mt-2 text-sm text-neutral-400">{loadError}</p>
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
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Link
        href="/dashboard/manager/packages"
        className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Packages
      </Link>

      <h2 className="font-heading text-2xl font-semibold text-white">
        Edit Package
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-white/10 bg-neutral-950 p-6"
      >
        <label className="block space-y-1.5 text-xs font-medium text-neutral-300">
          Package Name
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-neutral-300">
            Price Per Person (BDT)
            <input
              type="number"
              min={1}
              required
              value={pricePerPerson}
              onChange={(e) => setPricePerPerson(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-neutral-300">
            Minimum Guest Count
            <input
              type="number"
              min={1}
              required
              value={minGuestCount}
              onChange={(e) => setMinGuestCount(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-medium text-neutral-300">
          Description
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </label>

        {errorMsg && (
          <p className="rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-2.5 text-xs text-red-300">
            {errorMsg}
          </p>
        )}
        {statusMsg && (
          <p className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
            {statusMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Update Package"}
        </button>
      </form>
    </div>
  );
}

export default function ManagerEditPackagePage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-neutral-950" />}>
      <ManagerEditPackageContent />
    </Suspense>
  );
}
