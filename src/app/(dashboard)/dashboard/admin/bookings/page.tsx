"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Eye, Search } from "lucide-react";
import {
  ConfirmModal,
  Modal,
  PaginationBar,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { adminService } from "@/services/admin.service";
import type { AdminBookingDetail, AdminBookingItem } from "@/types/admin";

const BOOKING_STATUSES = ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled", "Flagged"];

export default function AdminBookingsPage() {
  const [items, setItems] = useState<AdminBookingItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [reportedOnly, setReportedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detail, setDetail] = useState<AdminBookingDetail | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    booking: AdminBookingItem;
    nextStatus: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listBookings({
        page,
        limit: 10,
        search,
        bookingStatus,
        paymentStatus,
        reportedOnly,
      });
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [page, search, bookingStatus, paymentStatus, reportedOnly]);

  useEffect(() => {
    void load();
  }, [load]);

  const confirmStatusChange = async () => {
    if (!pendingStatusChange) return;
    setSaving(true);
    try {
      await adminService.updateBookingStatus(
        pendingStatusChange.booking.id,
        pendingStatusChange.nextStatus,
      );
      setPendingStatusChange(null);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update booking status");
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (id: string) => {
    try {
      const d = await adminService.getBooking(id);
      setDetail(d);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load booking details");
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
            placeholder="Search by customer or ref..."
            className="w-64 rounded-xl border border-white/10 bg-neutral-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500"
          />
        </div>
        <select
          value={bookingStatus}
          onChange={(e) => {
            setPage(1);
            setBookingStatus(e.target.value);
          }}
          className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white"
        >
          <option value="all">All Booking Statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => {
            setPage(1);
            setPaymentStatus(e.target.value);
          }}
          className="rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white"
        >
          <option value="all">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Unpaid">Unpaid</option>
          <option value="Pending">Pending</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setPage(1);
            setReportedOnly((prev) => !prev);
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
            reportedOnly
              ? "border-red-500 bg-red-600/20 text-red-300"
              : "border-white/10 bg-neutral-950 text-neutral-300"
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Reported / Flagged Only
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
              <th className="pb-3 pr-4">Booking</th>
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Manager</th>
              <th className="pb-3 pr-4">Event Date</th>
              <th className="pb-3 pr-4">Amount</th>
              <th className="pb-3 pr-4">Payment</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-neutral-400">
                  Loading bookings...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-neutral-400">
                  No bookings found.
                </td>
              </tr>
            ) : (
              items.map((b) => (
                <tr key={b.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-white">{b.bookingRef}</p>
                    <p className="text-xs text-neutral-400">{b.packageName}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="text-white">{b.customerName}</p>
                    <p className="text-xs text-neutral-400">{b.customerEmail}</p>
                  </td>
                  <td className="py-3 pr-4 text-neutral-300">{b.managerName}</td>
                  <td className="py-3 pr-4 text-xs text-neutral-300">{b.eventDate}</td>
                  <td className="py-3 pr-4 font-semibold text-white">
                    ${b.totalAmount.toLocaleString()}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={b.paymentStatus} />
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={b.bookingStatus}
                      onChange={(e) =>
                        setPendingStatusChange({ booking: b, nextStatus: e.target.value })
                      }
                      className="rounded-lg border border-white/10 bg-black px-2 py-1 text-xs text-white"
                    >
                      {BOOKING_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void openDetail(b.id)}
                      className="rounded-lg border border-white/10 p-1.5 text-neutral-300 hover:border-red-500/40"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <PaginationBar page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
      </div>

      <Modal
        open={Boolean(detail)}
        title={detail ? `Booking ${detail.bookingRef}` : "Booking Details"}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="space-y-3 text-sm">
            <div className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:grid-cols-2">
              <p><span className="text-neutral-400">Customer:</span> {detail.customerName}</p>
              <p><span className="text-neutral-400">Manager:</span> {detail.managerName}</p>
              <p><span className="text-neutral-400">Event Date:</span> {detail.eventDate}</p>
              <p><span className="text-neutral-400">Location:</span> {detail.eventLocation}</p>
              <p><span className="text-neutral-400">Guests:</span> {detail.guestCount}</p>
              <p><span className="text-neutral-400">Total:</span> ${detail.totalAmount.toLocaleString()}</p>
              <p><span className="text-neutral-400">Booking Status:</span> <StatusBadge status={detail.bookingStatus} /></p>
              <p><span className="text-neutral-400">Payment Status:</span> <StatusBadge status={detail.paymentStatus} /></p>
            </div>
            {detail.specialInstructions && (
              <p className="rounded-xl border border-white/10 p-3 text-xs text-neutral-300">
                <strong className="text-white">Special Instructions:</strong> {detail.specialInstructions}
              </p>
            )}
            {detail.reportReason && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <strong>Report Reason:</strong> {detail.reportReason}
              </p>
            )}
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(pendingStatusChange)}
        title="Update Booking Status"
        message={`Change booking ${pendingStatusChange?.booking.bookingRef} status to "${pendingStatusChange?.nextStatus}"?`}
        confirmLabel="Update Status"
        loading={saving}
        onConfirm={() => void confirmStatusChange()}
        onCancel={() => setPendingStatusChange(null)}
      />
    </div>
  );
}
