/**
 * Shared client DTOs — one file per bounded domain, re-exported here so
 * feature code can import from `@/types`.
 *
 * Sources of truth: feastora-docs/database-design.md (shapes),
 * api-documentation.md (transport), user-roles-and-permissions.md (roles).
 * New fields land together with the stage that implements them.
 */
export * from "./api";
export * from "./auth";
export * from "./booking";
export * from "./package";
export * from "./payment";
