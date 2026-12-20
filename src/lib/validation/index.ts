/**
 * Client-side zod schemas.
 *
 * Each payload form has its own schema file mirroring the server rules so
 * both sides validate identically (FR-102, coding-conventions.md §5):
 *
 *   auth.schema.ts     register / login forms (FR-011, FR-015)
 *   booking.schema.ts  booking request form (FR-040)        — Stage 4
 *   package.schema.ts  manager package form incl. menu items — Stage 3
 */
export * from "./auth.schema";
