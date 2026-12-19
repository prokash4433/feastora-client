/**
 * User & profile endpoints — feastora-docs/api-documentation.md §3.6.
 *
 * Planned exports (Stage 2, FR-014, FR-055, FR-069, FR-071, FR-072):
 *   getProfile()         GET    /users/me                  any authenticated
 *   updateProfile()      PATCH  /users/me                  any authenticated
 *   updateBusiness()     PATCH  /users/me/business         manager
 *   adminUsers()         GET    /admin/users               admin (search q=name|email)
 *   changeUserRole()     PATCH  /admin/users/:id/role      admin
 *   adminManagers()      GET    /admin/managers            admin (+ counts)
 *   authorizeManager()   POST   /admin/managers            admin
 *   setManagerStatus()   PATCH  /admin/managers/:id/status admin (OPEN-10)
 *
 * Skeleton only — no endpoint is wired yet.
 */
export {};
