"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Clock, DollarSign, Eye, Search } from "lucide-react";
import {
  Modal,
  PaginationBar,
  StatCard,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { adminService } from "@/services/admin.service";
import type { AdminTransactionItem, TransactionsSummary } from "@/types/admin";

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<AdminTransactionItem[]>([]);
  const [summary, setSummary] = useState<TransactionsSummary | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminTransactionItem | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchTransactions() {
      try {
        const [listRes, sumRes] = await Promise.all([
          adminService.listTransactions({ page, limit: 10, search, status, paymentMethod }),
          adminService.getTransactionsSummary(),
        ]);
        if (!active) return;
        setItems(listRes.items);
        setTotalPages(listRes.pagination.totalPages);
        setTotal(listRes.pagination.total);
        setSummary(sumRes);
        setError(null);
      } catch (err: unknown) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load transactions");
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchTransactions();
    return () => {
      active = false;
    };
  }, [page, search, status, paymentMethod]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Revenue Received"
          value={`$${(summary?.totalRevenueReceived ?? 0).toLocaleString()}`}
          hint={`${summary?.successfulCount ?? 0} successful payments`}
          icon={<DollarSign className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Payments"
          value={`$${(summary?.pendingAmount ?? 0).toLocaleString()}`}
          hint={`${summary?.pendingCount ?? 0} pending · ${summary?.completedBookingsWithPendingPayments ?? 0} completed events awaiting pay`}
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Failed / Refunded"
          value={`$${((summary?.failedAmount ?? 0) + (summary?.refundedAmount ?? 0)).toLocaleString()}`}
          hint={`${summary?.failedCount ?? 0} failed · ${summary?.refundedCount ?? 0} refunded`}
          icon={<AlertCircle className="h-5 w-5" />}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search Stripe ID or customer..."
            className="w-full rounded-xl border border-white/10 bg-neutral-950 py-2 pl-9 pr-3 text-sm text-white placeholder:text-neutral-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setLoading(true);
            setPage(1);
            setStatus(e.target.value);
          }}
          className="w-full rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white sm:w-auto"
        >
          <option value="all">All Statuses</option>
          <option value="succeeded">Successful</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={paymentMethod}
          onChange={(e) => {
            setLoading(true);
            setPage(1);
            setPaymentMethod(e.target.value);
          }}
          className="w-full rounded-xl border border-white/10 bg-neutral-950 px-3 py-2 text-sm text-white sm:w-auto"
        >
          <option value="all">All Methods</option>
          <option value="stripe">Stripe</option>
          <option value="card">Card</option>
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
              <th className="pb-3 pr-4">Transaction ID</th>
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Manager</th>
              <th className="pb-3 pr-4">Amount</th>
              <th className="pb-3 pr-4">Method</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3 pr-4">Date</th>
              <th className="pb-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-neutral-400">
                  Loading transactions...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-neutral-400">
                  No transactions found.
                </td>
              </tr>
            ) : (
              items.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4 font-mono text-xs text-neutral-300">
                    {t.stripeTransactionId || t.id.slice(-8)}
                  </td>
                  <td className="py-3 pr-4 text-white">{t.customerName}</td>
                  <td className="py-3 pr-4 text-neutral-300">{t.managerName}</td>
                  <td className="py-3 pr-4 font-semibold text-white">
                    ${t.amount.toLocaleString()} {t.currency}
                  </td>
                  <td className="py-3 pr-4 uppercase text-xs text-neutral-400">
                    {t.paymentMethod}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="py-3 pr-4 text-xs text-neutral-400">
                    {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDetail(t)}
                      aria-label="View transaction details"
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
        <PaginationBar
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={(nextPage) => {
            setLoading(true);
            setPage(nextPage);
          }}
        />
      </div>

      <Modal
        open={Boolean(detail)}
        title="Transaction Details"
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="space-y-3 text-sm">
            <div className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:grid-cols-2">
              <p className="break-all"><span className="text-neutral-400">Transaction ID:</span> {detail.id}</p>
              <p className="break-all"><span className="text-neutral-400">Booking ID:</span> {detail.bookingId || "—"}</p>
              <p><span className="text-neutral-400">Customer:</span> {detail.customerName}</p>
              <p><span className="text-neutral-400">Manager:</span> {detail.managerName}</p>
              <p><span className="text-neutral-400">Amount:</span> ${detail.amount.toLocaleString()} {detail.currency}</p>
              <p><span className="text-neutral-400">Method:</span> {detail.paymentMethod}</p>
              <p><span className="text-neutral-400">Status:</span> <StatusBadge status={detail.status} /></p>
              <p className="break-all"><span className="text-neutral-400">Stripe ID:</span> {detail.stripeTransactionId || "—"}</p>
            </div>
            <p className="text-xs text-neutral-400">
              Note: Feastora uses a Pay After Service Completion model. Payment statuses are verified exclusively via server-side Stripe webhooks.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
