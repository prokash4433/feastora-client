"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  getManagerPackage,
  getPackageFacets,
  updateManagerPackage,
} from "@/services/package.service";
import type { ManagerPackage } from "@/services/package.service";
import { uploadProfileImage } from "@/services/upload.service";
import type { MenuCourse, PackageFacets } from "@/types/package";

interface MenuItemDraft {
  id: string;
  name: string;
  course: MenuCourse;
  description: string;
  image: string;
  /** Carried through untouched so an edit never drops existing metadata. */
  dietaryTags?: string[];
  isVegetarian?: boolean;
  isSpicy?: boolean;
}

const BLANK_MENU_ITEM: MenuItemDraft = {
  id: "item-1",
  name: "",
  course: "Main Course",
  description: "",
  image: "",
};

function ManagerEditPackageContent() {
  const params = useParams<{ id: string }>();
  const packageId = params?.id;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  // POST/PATCH /manager/packages accepts the category's slug OR display name —
  // the API resolves either to a categoryId itself.
  const [category, setCategory] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [minGuestCount, setMinGuestCount] = useState("");
  const [maxGuestCount, setMaxGuestCount] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemDraft[]>([BLANK_MENU_ITEM]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<{
    message: string;
    forbidden: boolean;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [categories, setCategories] = useState<PackageFacets["categories"]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  /** Push a server package into every form field (initial load + refresh). */
  const applyPackage = useCallback((pkg: ManagerPackage) => {
    setName(pkg.title);
    setDescription(pkg.description);
    setCategory(pkg.category);
    setPricePerPerson(String(pkg.pricePerGuest));
    setMinGuestCount(String(pkg.minGuests));
    setMaxGuestCount(String(pkg.maxGuests));
    setAdditionalInfo(pkg.additionalInfo ?? "");
    setImages(pkg.images.length > 0 ? pkg.images : pkg.imageUrl ? [pkg.imageUrl] : []);
    setMenuItems(
      pkg.menuItems.length > 0
        ? pkg.menuItems.map((item, index) => ({
            id: item.id || `item-${index + 1}`,
            name: item.name,
            course: item.course as MenuCourse,
            description: item.description ?? "",
            image: item.image ?? "",
            ...(Array.isArray(item.dietaryTags) ? { dietaryTags: item.dietaryTags } : {}),
            ...(typeof item.isVegetarian === "boolean"
              ? { isVegetarian: item.isVegetarian }
              : {}),
            ...(typeof item.isSpicy === "boolean" ? { isSpicy: item.isSpicy } : {}),
          }))
        : [{ ...BLANK_MENU_ITEM }],
    );
    setLoadError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!packageId) return;
    const controller = new AbortController();
    // No silent `.catch(() => setLoading(false))` — a failed load must surface
    // as an error state with retry instead of a blank form. The manager-scoped
    // endpoint is owner-checked server-side, so another manager's package
    // answers 403 instead of silently loading someone else's data.
    getManagerPackage(packageId, controller.signal)
      .then(applyPackage)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLoadError({
          message: err instanceof Error ? err.message : "Could not load this package.",
          forbidden: err instanceof ApiError && err.status === 403,
        });
        setLoading(false);
      });
    return () => controller.abort();
  }, [packageId, attempt, applyPackage]);

  useEffect(() => {
    const controller = new AbortController();
    getPackageFacets(controller.signal)
      .then((facets) => {
        setCategories(facets.categories);
        setCategoriesLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setCategoriesLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadProfileImage(file);
      setImages((prev) => (prev.includes(url) ? prev : [...prev, url].slice(0, 10)));
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setImages((prev) =>
            prev.includes(reader.result as string)
              ? prev
              : [...prev, reader.result as string].slice(0, 10),
          );
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addMenuItem = () => {
    setMenuItems((prev) => [...prev, { ...BLANK_MENU_ITEM, id: `item-${Date.now()}` }]);
  };

  const removeMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
  };

  const updateMenuItem = (id: string, patch: Partial<MenuItemDraft>) => {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageId || saving) return; // duplicate-submit guard
    setErrorMsg(null);
    setStatusMsg(null);

    if (!category.trim()) {
      setErrorMsg("Please choose a catering category.");
      return;
    }

    // Menu rows the manager left blank would be rejected server-side
    // (menuItemSchema requires a name) — drop them instead of failing the
    // whole submission over an empty row.
    const filledMenuItems = menuItems
      .filter((item) => item.name.trim().length > 0)
      .map((item) => ({
        name: item.name.trim(),
        course: item.course,
        description: item.description.trim(),
        ...(item.image ? { image: item.image } : {}),
        ...(item.dietaryTags?.length ? { dietaryTags: item.dietaryTags } : {}),
        ...(typeof item.isVegetarian === "boolean"
          ? { isVegetarian: item.isVegetarian }
          : {}),
        ...(typeof item.isSpicy === "boolean" ? { isSpicy: item.isSpicy } : {}),
      }));

    setSaving(true);
    try {
      // Existing endpoint: PATCH /manager/packages/:id (manager CRUD, FR-062).
      await updateManagerPackage(packageId, {
        title: name.trim(),
        description: description.trim(),
        category: category.trim(),
        pricePerGuest: Number(pricePerPerson),
        minGuests: Number(minGuestCount),
        maxGuests: Number(maxGuestCount),
        images,
        additionalInfo: additionalInfo.trim(),
        menuItems: filledMenuItems,
      });

      // Refresh from the server so the form shows exactly what was persisted.
      const refreshed = await getManagerPackage(packageId);
      applyPackage(refreshed);
      setStatusMsg("Package updated successfully.");
      window.scrollTo({ top: 0, behavior: "smooth" });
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
        <p className="text-base font-semibold text-white">
          {loadError.forbidden ? "You do not own this package" : "Could not load package"}
        </p>
        <p className="mt-2 text-sm text-neutral-400">{loadError.message}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard/manager/packages"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-neutral-200 hover:border-red-500/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to my packages
          </Link>
          {!loadError.forbidden && (
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setAttempt((a) => a + 1);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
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

      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">Edit Package</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Update package details, pricing, images, and the menu your guests will be
          served.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4 rounded-2xl border border-white/10 bg-neutral-950 p-6">
          <h3 className="font-heading text-lg font-semibold text-white">
            Package Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-medium text-neutral-300">
              Package Name
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs font-medium text-neutral-300">
              Catering Category
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
              >
                <option value="" disabled>
                  {categoriesLoading ? "Loading categories…" : "Select a category"}
                </option>
                {/* Keeps a stored category selectable even if it disappeared
                    from the catalogue — the API resolves either representation. */}
                {category &&
                  !categories.some(
                    (c) => c.name === category || (c.slug && c.slug === category),
                  ) && <option value={category}>{category}</option>}
                {categories.map((c) => (
                  <option key={c.id} value={c.slug || c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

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

            <div className="grid grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs font-medium text-neutral-300">
                Min Guests
                <input
                  type="number"
                  min={1}
                  required
                  value={minGuestCount}
                  onChange={(e) => setMinGuestCount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-neutral-300">
                Max Guests
                <input
                  type="number"
                  min={1}
                  required
                  value={maxGuestCount}
                  onChange={(e) => setMaxGuestCount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
                />
              </label>
            </div>
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-neutral-300">
            Package Description
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-neutral-300">Package Images</span>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-500/40 bg-red-600/15 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-600/25">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{uploading ? "Uploading..." : "Add Image"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {images.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/10 px-4 py-3 text-xs text-neutral-500">
                No image yet — the package card falls back to a neutral placeholder.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {images.map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="relative h-20 w-28 overflow-hidden rounded-lg border border-white/15"
                  >
                    <img
                      src={src}
                      alt={`Package image ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((s) => s !== src))}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-1 top-1 rounded-md bg-black/75 p-1 text-red-400 hover:bg-red-600/80 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-neutral-300">
            Additional Information
            <textarea
              rows={2}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Serving duration, staff included, dietary notes..."
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>
        </div>

        {/* Included Menu Items Builder (FR-062 — add, edit, remove inline) */}
        <div className="space-y-4 rounded-2xl border border-white/10 bg-neutral-950 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-semibold text-white">
                Included Menu Items
              </h3>
              <p className="text-xs text-neutral-400">
                Removing an item here removes it from the package menu.
              </p>
            </div>
            <button
              type="button"
              onClick={addMenuItem}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-600/15 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-600/25"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Item
            </button>
          </div>

          <div className="space-y-3">
            {menuItems.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-3 rounded-xl border border-white/[0.08] bg-black/60 p-4 sm:grid-cols-12"
              >
                <input
                  type="text"
                  required
                  value={item.name}
                  onChange={(e) => updateMenuItem(item.id, { name: e.target.value })}
                  placeholder={`Item ${idx + 1} name`}
                  className="rounded-lg border border-white/10 bg-black px-3 py-2 text-xs text-white sm:col-span-4"
                />
                <select
                  value={item.course}
                  onChange={(e) =>
                    updateMenuItem(item.id, {
                      course: e.target.value as MenuItemDraft["course"],
                    })
                  }
                  className="rounded-lg border border-white/10 bg-black px-3 py-2 text-xs text-white sm:col-span-3"
                >
                  <option value="Starters">Starters</option>
                  <option value="Main Course">Main Course</option>
                  <option value="Desserts">Desserts</option>
                  <option value="Beverages">Beverages</option>
                </select>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) =>
                    updateMenuItem(item.id, { description: e.target.value })
                  }
                  placeholder="Short description"
                  className="rounded-lg border border-white/10 bg-black px-3 py-2 text-xs text-white sm:col-span-4"
                />
                <button
                  type="button"
                  onClick={() => removeMenuItem(item.id)}
                  disabled={menuItems.length === 1}
                  aria-label={`Remove ${item.name || `item ${idx + 1}`}`}
                  className="flex items-center justify-center gap-1 rounded-lg border border-red-500/30 bg-red-600/10 px-2 py-2 text-xs font-semibold text-red-400 hover:bg-red-600/20 disabled:opacity-40 sm:col-span-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-2.5 text-xs text-red-300"
          >
            {errorMsg}
          </p>
        )}
        {statusMsg && (
          <p
            role="status"
            className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-2.5 text-xs text-emerald-200"
          >
            {statusMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500",
            "disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          {saving ? "Saving…" : "Update Package"}
        </button>
      </form>
    </div>
  );
}

export default function ManagerEditPackagePage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-2xl bg-neutral-950" />}
    >
      <ManagerEditPackageContent />
    </Suspense>
  );
}
