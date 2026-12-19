/**
 * Category endpoints — feastora-docs/api-documentation.md §3.1.
 *
 * Planned exports (Stage 2, FR-023 / FR-074):
 *   listCategories()   GET    /categories              public
 *   createCategory()   POST   /admin/categories        admin
 *   updateCategory()   PATCH  /admin/categories/:id    admin
 *   deleteCategory()   DELETE /admin/categories/:id    admin (soft-disable)
 *
 * All calls go through the shared transport in `@/lib/api-client`.
 * Skeleton only — no endpoint is wired yet.
 */
export {};
