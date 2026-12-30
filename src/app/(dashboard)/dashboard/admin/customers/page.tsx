"use client";

import { useCallback, useEffect, useState } from "react";
import { Edit2, Eye, Search, Trash2 } from "lucide-react";
import { UserAvatar } from "@/components/ui/MediaThumbnails";
import {
  ConfirmModal,
  Modal,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { adminService } from "@/services/admin.service";
import type { AdminUserDetail, AdminUserItem } from "@/types/admin";

export default function AdminCustomersPage() {
  const [items, setItems] = useState<AdminUserItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [editTarget, setEditTarget] = useState<AdminUserItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listCustomers({ page, limit: 10, search, status, role });
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load customers");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, role]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRoleChange = async (u: AdminUserItem, nextRole: "customer" | "manager" | "admin") => {
    setError(null);
    try {
      await adminService.changeCustomerRole(u.id, nextRole);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to change role");
    }
  };

  const handleToggleStatus = async (u: AdminUserItem) => {
    setError(null);
    const next = u.status === "active" ? "suspended" : "active";
    try {
      await adminService.updateCustomerStatus(u.id, next);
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
      await adminService.updateCustomer(editTarget.id, { name: editName, phone: editPhone });
      setEditTarget(null);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update customer");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminService.deleteCustomer(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete user");
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (id: string) => {
    try {
      const d = await adminService.getCustomer(id);
      setDetail(d);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load customer details");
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
            placeholder="Search by name or email..."
            className="w-64 rounded-xl border border-white/10 bg-neutral-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 focus:border-red-500/50 focus:outline-none"
          />
        </div>
        <select
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value);
          }}
          className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customer</option>
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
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
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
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
              <th className="pb-3 pr-4">User</th>
              <th className="pb-3 pr-4">Role</th>
              <th className="pb-3 pr-4">Bookings</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 pr-4">Registered</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-400">
                  Loading users...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-400">
                  No users found.
                </td>
              </tr>
            ) : (
              items.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar src={u.image} name={u.name} />
                      <div>
                        <p className="font-medium text-white">{u.name}</p>
                        <p className="text-xs text-neutral-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        void handleRoleChange(u, e.target.value as "customer" | "manager" | "admin")
                      }
                      className="rounded-lg border border-white/10 bg-black px-2 py-1 text-xs text-white"
                    >
                      <option value="customer">Customer</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 pr-4 text-neutral-300">{u.bookingCount}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="py-3 pr-4 text-xs text-neutral-400">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void openDetail(u.id)}
                        title="View Customer"
                        className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-red-500/40 hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditTarget(u);
                          setEditName(u.name);
                          setEditPhone(u.phone ?? "");
                        }}
                        title="Edit Customer"
                        className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-red-500/40 hover:text-white"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(u)}
                        className="rounded-lg border border-white/10 px-2 py-1 text-xs text-neutral-300 hover:border-red-500/40 hover:text-white"
                      >
                        {u.status === "active" ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(u)}
                        title="Delete Customer"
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

      <Modal
        open={Boolean(editTarget)}
        title="Edit Customer Information"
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

      <Modal
        open={Boolean(detail)}
        title={detail ? `User: ${detail.name}` : "User Details"}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:grid-cols-2">
              <p><span className="text-neutral-400">Email:</span> {detail.email}</p>
              <p><span className="text-neutral-400">Role:</span> <span className="capitalize">{detail.role}</span></p>
              <p><span className="text-neutral-400">Status:</span> <StatusBadge status={detail.status} /></p>
              <p><span className="text-neutral-400">Phone:</span> {detail.phone || "—"}</p>
            </div>
            <div>
              <h4 className="mb-2 font-semibold text-white">Booking History ({detail.bookings.length})</h4>
              {detail.bookings.length === 0 ? (
                <p className="text-xs text-neutral-500">No bookings found.</p>
              ) : (
                <div className="space-y-2">
                  {detail.bookings.map((b) => (
                    <div key={b.id} className="flex justify-between rounded-lg border border-white/5 px-3 py-2 text-xs">
                      <span className="text-white">{b.bookingRef} · {b.eventDate} · ${b.totalAmount}</span>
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
        title="Delete User Account"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete User"
        destructive
        loading={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
