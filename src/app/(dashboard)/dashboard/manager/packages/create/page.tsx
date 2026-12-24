"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Plus, Save, Trash2, Upload } from "lucide-react";
import { getPackageFacets } from "@/services/package.service";
import { uploadProfileImage } from "@/services/upload.service";
import { api } from "@/lib/api-client";
import { useRouter } from "next/navigation";
import type { MenuCourse, PackageFacets } from "@/types/package";

interface MenuItemDraft {
  id: string;
  name: string;
  course: MenuCourse;
  description: string;
  image: string;
}

export default function ManagerCreatePackagePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  // POST /manager/packages expects `category` as the category's slug (or
  // display name) — the API resolves it to a categoryId itself.
  const [categorySlug, setCategorySlug] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("1200");
  const [minGuestCount, setMinGuestCount] = useState("50");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [packageImage, setPackageImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItemDraft[]>([
    {
      id: "item-1",
      name: "",
      course: "Main Course",
      description: "",
      image: "",
    },
  ]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<PackageFacets["categories"]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getPackageFacets(controller.signal)
      .then((facets) => {
        setCategories(facets.categories);
        setCategoriesError(false);
        setCategoriesLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setCategoriesError(true);
        setCategoriesLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadProfileImage(file);
      setPackageImage(url);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") setPackageImage(reader.result);
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
    }
  };

  const addMenuItem = () => {
    setMenuItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        name: "",
        course: "Main Course",
        description: "",
        image: "",
      },
    ]);
  };

  const removeMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
  };

  const updateMenuItem = (id: string, patch: Partial<MenuItemDraft>) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Menu rows the manager left blank would be rejected server-side
    // (menuItemSchema requires a name) — drop them instead of failing the
    // whole submission over an empty row.
    const filledMenuItems = menuItems
      .filter((item) => item.name.trim().length > 0)
      .map(({ name: itemName, course, description: itemDescription }) => ({
        name: itemName.trim(),
        course,
        ...(itemDescription.trim() ? { description: itemDescription.trim() } : {}),
      }));

    setSubmitting(true);
    try {
      await api.post(
        "/manager/packages",
        {
          title: name.trim(),
          description: description.trim(),
          category: categorySlug,
          pricePerGuest: Number(pricePerPerson),
          minGuests: Number(minGuestCount),
          ...(packageImage ? { images: [packageImage] } : {}),
          ...(additionalInfo.trim() ? { additionalInfo: additionalInfo.trim() } : {}),
          menuItems: filledMenuItems,
        },
        { auth: true },
      );
      router.push("/dashboard/manager/packages");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not create the package. Please try again.",
      );
      setSubmitting(false);
    }
  };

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
        <h2 className="font-heading text-2xl font-semibold text-white">
          Create Catering Package
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Define package details, pricing per person, and included menu items.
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
                placeholder="e.g., Royal Wedding Feast"
                className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs font-medium text-neutral-300">
              Catering Category
              <select
                required
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
              >
                <option value="" disabled>
                  {categoriesLoading
                    ? "Loading categories…"
                    : categoriesError
                      ? "Categories failed to load"
                      : "Select a category"}
                </option>
                {categories.map((c) => (
                  // Fall back to the display name if a category ever lacks a
                  // slug — the API resolves either representation.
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
            Package Description
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the catering experience..."
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-500/40 bg-red-600/15 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-600/25">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Package Image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
            {packageImage && (
              <img
                src={packageImage}
                alt="Package preview"
                className="h-12 w-20 rounded-lg border border-white/15 object-cover"
              />
            )}
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-neutral-300">
            Additional Information
            <input
              type="text"
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Serving duration, staff included, dietary notes..."
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>
        </div>

        {/* Included Menu Items Builder */}
        <div className="space-y-4 rounded-2xl border border-white/10 bg-neutral-950 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-semibold text-white">
                Included Menu Items
              </h3>
              <p className="text-xs text-neutral-400">
                Add food items included in this catering package.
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
                  className="flex items-center justify-center rounded-lg border border-red-500/30 bg-red-600/10 p-2 text-red-400 hover:bg-red-600/20 disabled:opacity-40 sm:col-span-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-2.5 text-xs text-red-200">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          {submitting ? "Saving…" : "Save Package"}
        </button>
      </form>
    </div>
  );
}
