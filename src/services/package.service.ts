/**
 * Package endpoints — feastora-docs/api-documentation.md §3.2, §3.3, §3.7.
 *
 * Planned exports (Stage 3, FR-021, FR-030–FR-034, FR-040, FR-061–FR-063, FR-073):
 *   listPackages()       GET    /packages                public (CH-1 search/filter/sort/page)
 *   featuredPackages()   GET    /packages/featured       public
 *   getPackage()         GET    /packages/:id            public (detail + menu + manager)
 *   managerPackages()    GET    /manager/packages        manager (own packages)
 *   createPackage()      POST   /manager/packages        manager (inline menuItems[])
 *   updatePackage()      PATCH  /manager/packages/:id    manager (owner)
 *   deletePackage()      DELETE /manager/packages/:id    manager (soft delete)
 *   adminPackages()      GET    /admin/packages          admin
 *   adminUpdatePackage() PATCH  /admin/packages/:id      admin (visibility/remove)
 *
 * Skeleton only — no endpoint is wired yet.
 */
export {};
