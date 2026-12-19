/**
 * Payment endpoints (Stripe — decision OPEN-01) —
 * feastora-docs/api-documentation.md §3.5.
 *
 * Planned exports (Stage 3–5, FR-052, FR-068, FR-081–FR-086):
 *   checkout()        POST   /payments/checkout   customer (Completed bookings only)
 *   myPayments()      GET    /payments/me         customer history
 *   managerPayments() GET    /payments/manager    manager revenue/pending view
 *   adminPayments()   GET    /payments            admin transactions
 *
 * The Stripe webhook (`POST /payments/webhook`) is server-to-server and never
 * called from the client.
 * Skeleton only — no endpoint is wired yet.
 */
export {};
