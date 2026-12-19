/**
 * Booking endpoints — feastora-docs/api-documentation.md §3.4.
 *
 * Planned exports (Stage 3–4, FR-040, FR-052–FR-054, FR-064–FR-066, FR-075):
 *   createBooking()      POST   /bookings                    customer (total computed server-side)
 *   myBookings()         GET    /bookings/me                 customer
 *   getBooking()         GET    /bookings/:id                owner / owning manager / admin
 *   cancelBooking()      PATCH  /bookings/:id/cancel         customer (Pending only)
 *   managerBookings()    GET    /bookings/manager            manager (requests)
 *   decideBooking()      PATCH  /bookings/:id/decision       manager (accept/reject)
 *   updateEventStatus()  PATCH  /bookings/:id/event-status   manager (workflow)
 *   adminBookings()      GET    /bookings                    admin (filters)
 *
 * Skeleton only — no endpoint is wired yet.
 */
export {};
