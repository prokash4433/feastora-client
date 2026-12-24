"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw, Save, Upload, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api-client";
import { uploadProfileImage } from "@/services/upload.service";
import {
  getProfile,
  updateProfile,
  type UserProfileRecord,
} from "@/services/user.service";

/**
 * `GET /users/me` also returns the nested business profile
 * (feastora-server `users.repository.ts` → `UserRecord.businessProfile`),
 * which the shared `UserProfileRecord` type does not declare yet.
 */
type ProfileWithBusiness = UserProfileRecord & {
  businessProfile?: {
    businessName?: string;
    businessDescription?: string;
  };
};

/**
 * `PATCH /users/me` only accepts name/image/phone/address — business fields
 * live on the dedicated `PATCH /users/me/business` endpoint (manager/admin).
 */
function updateBusinessProfile(payload: {
  businessName?: string;
  businessDescription?: string;
}) {
  return api.patch("/users/me/business", payload, { auth: true });
}

export default function ManagerProfilePage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDesc, setBusinessDesc] = useState("");
  const [imageUrl, setImageUrl] = useState(user?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    // No silent `.catch(() => {})` — a failed load must surface as an error
    // state with retry instead of a form full of blank fields that looks like
    // real profile data.
    getProfile(controller.signal)
      .then((p) => {
        if (p.name) setName(p.name);
        if (p.image) setImageUrl(p.image);
        if (p.phone) setPhone(p.phone);
        if (p.address) setAddress(p.address);
        const business = (p as ProfileWithBusiness).businessProfile;
        if (business?.businessName) setBusinessName(business.businessName);
        if (business?.businessDescription) setBusinessDesc(business.businessDescription);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Could not load your profile.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadProfileImage(file);
      setImageUrl(url);
      setStatusMsg("Image uploaded. Click Save Changes to persist.");
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setImageUrl(reader.result);
          setStatusMsg("Image ready. Click Save Changes to persist.");
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const updated = await updateProfile({
        name: name.trim() || undefined,
        image: imageUrl || undefined,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
      });
      if (updated.name) setName(updated.name);
      if (updated.image) setImageUrl(updated.image);
      window.dispatchEvent(
        new CustomEvent("feastora:profile-updated", {
          detail: { name: updated.name, image: updated.image },
        }),
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update profile.");
      setSaving(false);
      return;
    }

    try {
      await updateBusinessProfile({
        // `businessName` requires ≥2 chars server-side; omit it when blank so
        // clearing the field does not fail validation.
        ...(businessName.trim() ? { businessName: businessName.trim() } : {}),
        businessDescription: businessDesc.trim(),
      });
      setStatusMsg("Manager profile updated successfully.");
    } catch (err: unknown) {
      setErrorMsg(
        "Personal details were saved, but business details could not be saved: " +
          (err instanceof Error ? err.message : "unknown error."),
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl animate-pulse space-y-6">
        <div className="h-8 w-64 rounded bg-neutral-900" />
        <div className="h-[32rem] rounded-2xl border border-white/10 bg-neutral-950" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-500/30 bg-red-950/20 p-8 text-center">
        <p className="text-base font-semibold text-white">Could not load profile</p>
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
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-white">
          Manager &amp; Business Profile
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Update your catering business details and personal profile information.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-white/10 bg-neutral-950 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-4">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={name || "Manager"}
                className="size-16 rounded-full border border-red-500/40 object-cover"
              />
            ) : (
              <span className="flex size-16 items-center justify-center rounded-full border border-red-500/40 bg-red-600/20 text-red-400">
                <User className="h-7 w-7" />
              </span>
            )}
            <div>
              <p className="font-heading text-lg font-semibold text-white">
                {name || user?.name || "Catering Manager"}
              </p>
              <p className="text-xs text-neutral-400">{user?.email || ""}</p>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-500/40 bg-red-600/15 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-600/25">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-neutral-300">
            Manager Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-neutral-300">
            Business Name
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g., Royal Feast Catering"
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-neutral-300">
            Contact Number
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-neutral-300">
            Business Address
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Dhaka, Bangladesh"
              className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-medium text-neutral-300">
          Business Description
          <textarea
            rows={3}
            value={businessDesc}
            onChange={(e) => setBusinessDesc(e.target.value)}
            placeholder="Describe your catering services and specialties..."
            className="mt-1 w-full rounded-xl border border-white/10 bg-black px-3.5 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </label>

        {errorMsg && (
          <p className="rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-2.5 text-xs text-red-300">
            {errorMsg}
          </p>
        )}
        {statusMsg && (
          <p className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-2.5 text-xs text-emerald-300">
            {statusMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
