/**
 * Booking DTOs.
 * Sources: feastora-docs/database-design.md §2.4,
 * requirements FR-040 (request), FR-052–FR-054 (customer),
 * FR-064–FR-066 (manager decisions + event workflow).
 */
import type { MenuItem } from "./package";
import type { PaymentStatus } from "./payment";

/** Full booking status set (FR-066, OPEN-12). */
export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Rejected"
  | "Cancelled";

/** Copy of the package at request time so bookings survive edits (database-design §2.4). */
export interface BookingPackageSnapshot {
  name: string;
  pricePerPerson: number;
  menuItems: MenuItem[];
}

/** A booking request / confirmed event (FR-053 detail view). */
export interface Booking {
  id: string;
  customerId: string;
  managerId: string;
  packageId: string;
  packageSnapshot: BookingPackageSnapshot;
  eventDate: string;
  eventLocation: string;
  eventType?: string;
  guestCount: number;
  specialInstructions?: string;
  /** pricePerPerson × guestCount, computed by the backend only (FR-054). */
  totalAmount: number;
  currency: string;
  bookingStatus: BookingStatus;
  /** Derived from `payments`, not a free-text field (database-design §2.4). */
  paymentStatus?: PaymentStatus;
  createdAt: string;
}
