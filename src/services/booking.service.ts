import { api } from "@/lib/api-client";

export interface CreateBookingPayload {
  packageId: string;
  eventDate: string;
  guestCount: number;
  eventLocation?: string;
  eventType?: string;
  specialInstructions?: string;
}

export interface BookingCreatedRecord {
  id: string;
  bookingRef: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  packageId: string;
  /** Only present on detail reads and enriched manager lists. */
  managerId?: string;
  packageSnapshot: {
    name: string;
    pricePerPerson: number;
    currency: string;
    image?: string;
    categoryName?: string;
    minGuestCount: number;
  };
  eventDate: string;
  eventLocation: string;
  eventType?: string;
  guestCount: number;
  specialInstructions?: string;
  totalAmount: number;
  currency: string;
  /** Live lifecycle value from the API (Pending → Confirmed → … → Completed). */
  bookingStatus: string;
  /** Server-set only: Unpaid → Paid (webhook) / Refunded. */
  paymentStatus: string;
  /** Set when a manager rejected the request (FR-064). */
  rejectionReason?: string;
  customerPhone?: string;
  customerImage?: string | null;
  createdAt: string;
}

/**
 * Submit a booking request (no payment processing). The Express API computes
 * `totalAmount` from the live MongoDB package document.
 */
export function createBooking(
  payload: CreateBookingPayload,
): Promise<BookingCreatedRecord> {
  return api.post<BookingCreatedRecord>("/bookings", payload, { auth: true });
}

export function myBookings(signal?: AbortSignal): Promise<BookingCreatedRecord[]> {
  return api.get<BookingCreatedRecord[]>("/bookings/me", { auth: true, signal });
}

/**
 * Booking requests for the manager queue (FR-064) — shared by every
 * authorized manager, so a request is never hidden from a dashboard just
 * because another manager owns the package.
 *
 * The endpoint answers with a plain array when no pagination is requested
 * (the dashboard pages' contract) and with `{ items, pagination }` when
 * `page`/`limit` are supplied — normalise both here so callers always get a
 * real array and can never crash on `.filter`/`.map`.
 */
export async function managerBookings(
  signal?: AbortSignal,
): Promise<BookingCreatedRecord[]> {
  const data = await api.get<BookingCreatedRecord[] | { items?: BookingCreatedRecord[] }>(
    "/bookings/manager",
    { auth: true, signal },
  );
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && Array.isArray(data.items)) return data.items;
  return [];
}

/** Query params accepted by `GET /bookings/manager` (FR-064). */
export interface ManagerBookingFilters {
  status?: string;
  paymentStatus?: string;
  /** Free-text search over customer name, email, location and package. */
  q?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface ManagerBookingsPage {
  items: BookingCreatedRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

/**
 * Paginated + filtered view of the SAME endpoint — sending `page`/`limit`
 * switches the API to the `{ items, pagination }` shape (api-documentation
 * §1.4). Access is enforced by the manager-only `booking:read:managed`
 * capability; the filters only ever narrow the shared queue (status,
 * payment status, free text, date range) and never widen it past what a
 * signed-in manager is allowed to see.
 */
export async function listManagerBookings(
  filters: ManagerBookingFilters = {},
  signal?: AbortSignal,
): Promise<ManagerBookingsPage> {
  const sp = new URLSearchParams();
  sp.set("page", String(filters.page ?? 1));
  sp.set("limit", String(filters.limit ?? 10));
  if (filters.status) sp.set("status", filters.status);
  if (filters.paymentStatus) sp.set("paymentStatus", filters.paymentStatus);
  if (filters.q?.trim()) sp.set("q", filters.q.trim());
  if (filters.dateFrom) sp.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) sp.set("dateTo", filters.dateTo);

  const data = await api.get<ManagerBookingsPage | BookingCreatedRecord[]>(
    `/bookings/manager?${sp.toString()}`,
    { auth: true, signal },
  );

  if (Array.isArray(data)) {
    // Defensive: an array body still has to yield a valid page object.
    return {
      items: data,
      pagination: {
        page: filters.page ?? 1,
        limit: filters.limit ?? 10,
        total: data.length,
        totalPages: 1,
      },
    };
  }

  const items = Array.isArray(data?.items) ? data.items : [];
  return {
    items,
    pagination: data?.pagination ?? {
      page: filters.page ?? 1,
      limit: filters.limit ?? 10,
      total: items.length,
      totalPages: 1,
    },
  };
}

/**
 * One booking with its full context (FR-064 "view complete details").
 * The API answers for any manager (shared queue), the customer who
 * submitted it, or an admin — anyone else gets 403 from the server, not
 * from the UI.
 */
export function getBookingById(
  id: string,
  signal?: AbortSignal,
): Promise<BookingCreatedRecord> {
  return api.get<BookingCreatedRecord>(`/bookings/${encodeURIComponent(id)}`, {
    auth: true,
    signal,
  });
}

export function decideBooking(
  id: string,
  decision: "Confirmed" | "Rejected",
): Promise<BookingCreatedRecord> {
  return api.patch<BookingCreatedRecord>(
    `/bookings/${id}/decision`,
    { decision },
    { auth: true },
  );
}

export function updateEventStatus(
  id: string,
  status: "Confirmed" | "Preparation" | "In Progress" | "Completed",
): Promise<BookingCreatedRecord> {
  return api.patch<BookingCreatedRecord>(
    `/bookings/${id}/event-status`,
    { status },
    { auth: true },
  );
}
