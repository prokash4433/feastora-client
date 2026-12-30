"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Plus, Search, ShieldCheck, Trash2, Edit2 } from "lucide-react";
import { UserAvatar } from "@/components/ui/MediaThumbnails";
import {
  ConfirmModal,
  Modal,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { adminService } from "@/services/admin.service";
import type { AdminUserDetail, AdminUserItem } from "@/types/admin";

export default function AdminManagersPage() {
  const [items, setItems] = useState<AdminUserItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newBusiness, setNewBusiness] = useState("");
  const [saving, setSaving] = useState(false);

  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [editTarget, setEditTarget] = useState<AdminUserItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listManagers({ page, limit: 10, search, status });
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load managers");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await adminService.createManager({
        name: newName,
        email: newEmail,
        phone: newPhone || undefined,
        businessProfile: newBusiness ? { businessName: newBusiness } : undefined,
      });
      setAddOpen(false);
      setNewName("");
      setNewEmail("");
      setNewPhone("");
      setNewBusiness("");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create manager");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      await adminService.updateManager(editTarget.id, { name: editName, phone: editPhone });
      setEditTarget(null);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update manager");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (m: AdminUserItem) => {
    const next = m.status === "active" ? "suspended" : "active";
    try {
      await adminService.updateManagerStatus(m.id, next);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminService.deleteManager(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete manager");
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (id: string) => {
    try {
      const d = await adminService.getManager(id);
      setDetail(d);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load manager details");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search managers by name or email..."
              className="w-64 rounded-xl border border-white/10 bg-neutral-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 focus:border-red-500/50 focus:outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-red-500/50 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
        >
          <Plus className="h-4 w-4" />
          Add Manager
        </button>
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
              <th className="pb-3 pr-4">Manager</th>
              <th className="pb-3 pr-4">Business</th>
              <th className="pb-3 pr-4">Packages</th>
              <th className="pb-3 pr-4">Bookings</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 pr-4">Joined</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-neutral-400">
                  Loading managers...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-neutral-400">
                  No catering managers found.
                </td>
              </tr>
            ) : (
              items.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar src={m.image} name={m.name} />
                      <div>
                        <p className="font-medium text-white">{m.name}</p>
                        <p className="text-xs text-neutral-400">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-neutral-300">
                    {m.businessProfile?.businessName || "—"}
                  </td>
                  <td className="py-3 pr-4 text-neutral-300">{m.packageCount}</td>
                  <td className="py-3 pr-4 text-neutral-300">{m.bookingCount}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={m.status} />
                  </td>
                  <td className="py-3 pr-4 text-xs text-neutral-400">
                    {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void openDetail(m.id)}
                        title="View Details"
                        className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-red-500/40 hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditTarget(m);
                          setEditName(m.name);
                          setEditPhone(m.phone ?? "");
                        }}
                        title="Edit Manager"
                        className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-red-500/40 hover:text-white"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(m)}
                        className="rounded-lg border border-white/10 px-2 py-1 text-xs text-neutral-300 hover:border-red-500/40 hover:text-white"
                      >
                        {m.status === "active" ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
                        title="Delete Manager"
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

      {/* Add Manager Modal */}
      <Modal open={addOpen} title="Add Catering Manager" onClose={() => setAddOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Full Name *</label>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Email Address *</label>
            <input
              required
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Phone</label>
            <input
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Business Name</label>
            <input
              value={newBusiness}
              onChange={(e) => setNewBusiness(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-xl border border-white/10 px-4 py-2 text-xs text-neutral-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {saving ? "Saving..." : "Authorize Manager"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Manager Modal */}
      <Modal
        open={Boolean(editTarget)}
        title="Edit Manager Information"
        onClose={() => setEditTarget(null)}
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Full Name</label>
            <input
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Phone</label>
            <input
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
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

      {/* Manager Detail Modal */}
      <Modal
        open={Boolean(detail)}
        title={detail ? `Manager: ${detail.name}` : "Manager Details"}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:grid-cols-2">
              <p><span className="text-neutral-400">Email:</span> {detail.email}</p>
              <p><span className="text-neutral-400">Phone:</span> {detail.phone || "—"}</p>
              <p><span className="text-neutral-400">Status:</span> <StatusBadge status={detail.status} /></p>
              <p><span className="text-neutral-400">Business:</span> {detail.businessProfile?.businessName || "—"}</p>
            </div>
            <div>
              <h4 className="mb-2 font-semibold text-white">Associated Packages ({detail.packages.length})</h4>
              {detail.packages.length === 0 ? (
                <p className="text-xs text-neutral-500">No packages created.</p>
              ) : (
                <div className="space-y-2">
                  {detail.packages.map((p) => (
                    <div key={p.id} className="flex justify-between rounded-lg border border-white/5 px-3 py-2 text-xs">
                      <span className="text-white">{p.name}</span>
                      <span className="text-neutral-400">${p.pricePerPerson}/person</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h4 className="mb-2 font-semibold text-white">Associated Bookings ({detail.bookings.length})</h4>
              {detail.bookings.length === 0 ? (
                <p className="text-xs text-neutral-500">No bookings yet.</p>
              ) : (
                <div className="space-y-2">
                  {detail.bookings.map((b) => (
                    <div key={b.id} className="flex justify-between rounded-lg border border-white/5 px-3 py-2 text-xs">
                      <span className="text-white">{b.bookingRef} · {b.eventDate}</span>
                      <StatusBadge status={b.bookingStatus} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Catering Manager"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete Manager"
        destructive
        loading={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
