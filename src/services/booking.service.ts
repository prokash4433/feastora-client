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
  bookingStatus: "Pending";
  paymentStatus: "Unpaid";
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

export function managerBookings(signal?: AbortSignal): Promise<BookingCreatedRecord[]> {
  return api.get<BookingCreatedRecord[]>("/bookings/manager", { auth: true, signal });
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
