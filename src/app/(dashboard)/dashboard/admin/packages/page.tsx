"use client";

import { useCallback, useEffect, useState } from "react";
import { Edit2, Eye, EyeOff, Search, Trash2 } from "lucide-react";
import { MediaThumbnail } from "@/components/ui/MediaThumbnails";
import {
  ConfirmModal,
  Modal,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { adminService } from "@/services/admin.service";
import type { AdminPackageItem } from "@/types/admin";

export default function AdminPackagesPage() {
  const [items, setItems] = useState<AdminPackageItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detail, setDetail] = useState<AdminPackageItem | null>(null);
  const [editTarget, setEditTarget] = useState<AdminPackageItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminPackageItem | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listPackages({
        page,
        limit: 10,
        search,
        visibility,
        status,
      });
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load packages");
    } finally {
      setLoading(false);
    }
  }, [page, search, visibility, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleToggleVisibility = async (p: AdminPackageItem) => {
    try {
      await adminService.updatePackageVisibility(p.id, { isVisible: !p.isVisible });
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update visibility");
    }
  };

  const handleToggleActive = async (p: AdminPackageItem) => {
    try {
      await adminService.updatePackageVisibility(p.id, { isActive: !p.isActive });
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      await adminService.updatePackage(editTarget.id, {
        name: editName,
        pricePerPerson: Number(editPrice),
        description: editDesc,
      });
      setEditTarget(null);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update package");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminService.deletePackage(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete package");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search packages by name..."
            className="w-64 rounded-xl border border-white/10 bg-neutral-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500"
          />
        </div>
        <select
          value={visibility}
          onChange={(e) => {
            setPage(1);
            setVisibility(e.target.value);
          }}
          className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white"
        >
          <option value="all">All Visibility</option>
          <option value="visible">Visible</option>
          <option value="hidden">Hidden</option>
        </select>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white"
        >
          <option value="all">All Statuses</option>
          <option value="active">Published</option>
          <option value="inactive">Unpublished</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950/80 p-4">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-neutral-400">
              <th className="pb-3 pr-4">Package</th>
              <th className="pb-3 pr-4">Category</th>
              <th className="pb-3 pr-4">Manager</th>
              <th className="pb-3 pr-4">Price</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 pr-4">Visibility</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-neutral-400">
                  Loading packages...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-neutral-400">
                  No catering packages found.
                </td>
              </tr>
            ) : (
              items.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <MediaThumbnail src={p.images[0]} alt={p.name} />
                      <div>
                        <p className="font-medium text-white">{p.name}</p>
                        <p className="text-xs text-neutral-400">Min {p.minGuestCount} guests</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-neutral-300">{p.category}</td>
                  <td className="py-3 pr-4 text-neutral-300">{p.managerName}</td>
                  <td className="py-3 pr-4 font-semibold text-emerald-400">
                    ${p.pricePerPerson}/person
                  </td>
                  <td className="py-3 pr-4">
                    <button type="button" onClick={() => void handleToggleActive(p)}>
                      <StatusBadge status={p.isActive ? "active" : "inactive"} />
                    </button>
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => void handleToggleVisibility(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-xs text-neutral-300 hover:border-red-500/40"
                    >
                      {p.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      {p.isVisible ? "Visible" : "Hidden"}
                    </button>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetail(p)}
                        className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-red-500/40"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditTarget(p);
                          setEditName(p.name);
                          setEditPrice(String(p.pricePerPerson));
                          setEditDesc(p.description);
                        }}
                        className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-red-500/40"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <PaginationBar page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
      </div>

      <Modal open={Boolean(detail)} title={detail?.name ?? "Package Details"} onClose={() => setDetail(null)}>
        {detail && (
          <div className="space-y-4 text-sm">
            {detail.images[0] && (
              <img src={detail.images[0]} alt={detail.name} className="h-48 w-full rounded-xl object-cover" />
            )}
            <p className="text-neutral-300">{detail.description}</p>
            <div className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:grid-cols-2">
              <p><span className="text-neutral-400">Category:</span> {detail.category}</p>
              <p><span className="text-neutral-400">Manager:</span> {detail.managerName}</p>
              <p><span className="text-neutral-400">Price:</span> ${detail.pricePerPerson}/person</p>
              <p><span className="text-neutral-400">Min Guests:</span> {detail.minGuestCount}</p>
            </div>
            <div>
              <h4 className="mb-2 font-semibold text-white">Included Menu Items ({detail.menuItems.length})</h4>
              <ul className="list-disc space-y-1 pl-5 text-xs text-neutral-300">
                {detail.menuItems.map((m, i) => (
                  <li key={i}>{typeof m === "string" ? m : m.name ?? "Menu item"}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(editTarget)} title="Edit Package" onClose={() => setEditTarget(null)}>
        <form onSubmit={handleEdit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Package Name</label>
            <input
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Price Per Person ($)</label>
            <input
              required
              type="number"
              min={1}
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Description</label>
            <textarea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="rounded-xl border border-white/10 px-4 py-2 text-xs text-neutral-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Catering Package"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Historical bookings and transactions will be preserved.`}
        confirmLabel="Delete Package"
        destructive
        loading={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
