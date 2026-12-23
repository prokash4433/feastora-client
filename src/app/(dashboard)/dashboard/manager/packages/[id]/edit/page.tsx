"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { getPackageById } from "@/services/package.service";

function ManagerEditPackageContent() {
  const params = useParams<{ id: string }>();
  const packageId = params?.id;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [minGuestCount, setMinGuestCount] = useState("");
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!packageId) return;
    const controller = new AbortController();
    getPackageById(packageId, controller.signal)
      .then((pkg) => {
        setName(pkg.name);
        setDescription(pkg.description);
        setPricePerPerson(String(pkg.pricePerPerson));
        setMinGuestCount(String(pkg.minGuestCount));
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
    return () => controller.abort();
  }, [packageId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(
      "Update Package endpoint (PATCH /packages/:id) is not yet enabled on the server.",
    );
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-neutral-900" />
        <div className="h-72 rounded-2xl border border-white/10 bg-neutral-950" />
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

        {statusMsg && (
          <p className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
            {statusMsg}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
        >
          <Save className="h-4 w-4" />
          Update Package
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
