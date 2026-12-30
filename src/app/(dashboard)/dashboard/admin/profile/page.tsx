"use client";

import { useEffect, useState } from "react";
import { Camera, CheckCircle2, KeyRound, Loader2, Save, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { uploadProfileImage } from "@/services/upload.service";
import { getProfile, updateProfile } from "@/services/user.service";

export default function AdminProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getProfile(controller.signal)
      .then((p) => {
        setName(p.name ?? "");
        setEmail(p.email ?? "");
        setPhone(p.phone ?? "");
        setAddress(p.address ?? "");
        setImage(p.image ?? null);
      })
      .catch((e: unknown) => {
        if ((e as { name?: string })?.name !== "AbortError") {
          setErr(e instanceof Error ? e.message : "Failed to load profile.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr(null);
    try {
      const url = await uploadProfileImage(file);
      setImage(url);
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const updated = await updateProfile({ name, phone, address, image });
      window.dispatchEvent(
        new CustomEvent("feastora:profile-updated", {
          detail: { name: updated.name, image: updated.image },
        }),
      );
      setMsg("Profile updated successfully.");
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwSaving) return;
    setPwMsg(null);
    setPwErr(null);
    if (newPassword.length < 8) {
      setPwErr("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr("Passwords do not match.");
      return;
    }
    setPwSaving(true);
    try {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });
      if (res.error) {
        setPwErr(res.error.message ?? "Failed to change password.");
      } else {
        setPwMsg("Password updated successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (error: unknown) {
      setPwErr(error instanceof Error ? error.message : "Failed to change password.");
    } finally {
      setPwSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-neutral-900/70" />
        <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-neutral-900/70" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-6">
        <div className="mb-6 flex flex-wrap items-center gap-5 border-b border-white/10 pb-6">
          <div className="relative">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={name}
                className="size-20 rounded-full border-2 border-red-500 object-cover"
              />
            ) : (
              <span className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-red-800 text-2xl font-bold text-white">
                {(name || "A").charAt(0).toUpperCase()}
              </span>
            )}
            <label
              htmlFor="admin-avatar-upload"
              className="absolute -bottom-1 -right-1 flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-red-600 text-white shadow hover:bg-red-700"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              <input
                id="admin-avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-red-400">
              <ShieldCheck className="h-3 w-3" />
              Administrator
            </div>
            <h2 className="mt-1 font-heading text-xl font-bold text-white">{name || "Admin"}</h2>
            <p className="text-xs text-neutral-400">{email}</p>
          </div>
        </div>

        {msg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {msg}
          </div>
        )}
        {err && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {err}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3.5 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">Email Address</label>
              <input
                disabled
                value={email}
                className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-sm text-neutral-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">Phone Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3.5 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">Address</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3.5 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>

      {/* Password Change */}
      <div className="rounded-2xl border border-white/10 bg-neutral-950/80 p-6">
        <div className="mb-4 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-red-400" />
          <h3 className="font-heading text-base font-semibold text-white">Change Password</h3>
        </div>

        {pwMsg && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            {pwMsg}
          </div>
        )}
        {pwErr && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {pwErr}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">New Password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Confirm Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={pwSaving}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-600/20 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
            >
              {pwSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
              {pwSaving ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
