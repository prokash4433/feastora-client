import { api } from "@/lib/api-client";
import type {
  AdminBookingDetail,
  AdminBookingItem,
  AdminCategoryItem,
  AdminDashboardStats,
  AdminPackageItem,
  AdminTransactionItem,
  AdminUserDetail,
  AdminUserItem,
  BookingAnalytics,
  DateRange,
  PaginatedResponse,
  RecentActivities,
  RevenueAnalytics,
  TransactionsSummary,
  UserGrowthPoint,
} from "@/types/admin";

function qs(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") sp.set(k, String(v));
  }
  const str = sp.toString();
  return str ? `?${str}` : "";
}

export const adminService = {
  // Dashboard
  getStats: (range: DateRange = "30d", signal?: AbortSignal) =>
    api.get<AdminDashboardStats>(`/admin/dashboard/stats${qs({ range })}`, { auth: true, signal }),
  getRevenue: (
    range: DateRange = "30d",
    signal?: AbortSignal,
    granularity: "daily" | "weekly" | "monthly" = "monthly",
  ) =>
    api.get<RevenueAnalytics>(`/admin/dashboard/revenue${qs({ range, granularity })}`, {
      auth: true,
      signal,
    }),
  getBookingsAnalytics: (range: DateRange = "30d", signal?: AbortSignal) =>
    api.get<BookingAnalytics>(`/admin/dashboard/bookings${qs({ range })}`, { auth: true, signal }),
  getUserGrowth: (range: DateRange = "30d", signal?: AbortSignal) =>
    api.get<UserGrowthPoint[]>(`/admin/dashboard/user-growth${qs({ range })}`, { auth: true, signal }),
  getActivities: (signal?: AbortSignal) =>
    api.get<RecentActivities>("/admin/dashboard/activities", { auth: true, signal }),

  // Managers
  listManagers: (params: { page?: number; limit?: number; search?: string; status?: string }) =>
    api.get<PaginatedResponse<AdminUserItem>>(`/admin/managers${qs(params)}`, { auth: true }),
  createManager: (body: {
    name: string;
    email: string;
    phone?: string;
    address?: string;
    businessProfile?: { businessName?: string; businessDescription?: string };
  }) => api.post<AdminUserItem>("/admin/managers", body, { auth: true }),
  getManager: (id: string) => api.get<AdminUserDetail>(`/admin/managers/${id}`, { auth: true }),
  updateManager: (id: string, body: Record<string, unknown>) =>
    api.patch<AdminUserItem>(`/admin/managers/${id}`, body, { auth: true }),
  updateManagerStatus: (id: string, status: "active" | "suspended") =>
    api.patch<AdminUserItem>(`/admin/managers/${id}/status`, { status }, { auth: true }),
  deleteManager: (id: string) => api.remove<{ deleted: boolean }>(`/admin/managers/${id}`, { auth: true }),

  // Customers
  listCustomers: (params: { page?: number; limit?: number; search?: string; status?: string; role?: string }) =>
    api.get<PaginatedResponse<AdminUserItem>>(`/admin/customers${qs(params)}`, { auth: true }),
  getCustomer: (id: string) => api.get<AdminUserDetail>(`/admin/customers/${id}`, { auth: true }),
  updateCustomer: (id: string, body: Record<string, unknown>) =>
    api.patch<AdminUserItem>(`/admin/customers/${id}`, body, { auth: true }),
  changeCustomerRole: (id: string, role: "customer" | "manager" | "admin") =>
    api.patch<AdminUserItem>(`/admin/customers/${id}/role`, { role }, { auth: true }),
  updateCustomerStatus: (id: string, status: "active" | "suspended") =>
    api.patch<AdminUserItem>(`/admin/customers/${id}/status`, { status }, { auth: true }),
  deleteCustomer: (id: string) => api.remove<{ deleted: boolean }>(`/admin/customers/${id}`, { auth: true }),

  // Packages
  listPackages: (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    visibility?: string;
    status?: string;
  }) => api.get<PaginatedResponse<AdminPackageItem>>(`/admin/packages${qs(params)}`, { auth: true }),
  getPackage: (id: string) => api.get<AdminPackageItem>(`/admin/packages/${id}`, { auth: true }),
  updatePackage: (id: string, body: Record<string, unknown>) =>
    api.patch<AdminPackageItem>(`/admin/packages/${id}`, body, { auth: true }),
  updatePackageVisibility: (id: string, body: { isVisible?: boolean; isActive?: boolean }) =>
    api.patch<AdminPackageItem>(`/admin/packages/${id}/visibility`, body, { auth: true }),
  deletePackage: (id: string) => api.remove<{ deleted: boolean }>(`/admin/packages/${id}`, { auth: true }),

  // Categories
  listCategories: (params: { page?: number; limit?: number; search?: string }) =>
    api.get<PaginatedResponse<AdminCategoryItem>>(`/admin/categories${qs(params)}`, { auth: true }),
  createCategory: (body: { name: string; description?: string; image?: string; isActive?: boolean }) =>
    api.post<AdminCategoryItem>("/admin/categories", body, { auth: true }),
  updateCategory: (id: string, body: Record<string, unknown>) =>
    api.patch<AdminCategoryItem>(`/admin/categories/${id}`, body, { auth: true }),
  updateCategoryStatus: (id: string, isActive: boolean) =>
    api.patch<AdminCategoryItem>(`/admin/categories/${id}/status`, { isActive }, { auth: true }),
  deleteCategory: (id: string) => api.remove<{ deleted: boolean }>(`/admin/categories/${id}`, { auth: true }),

  // Bookings
  listBookings: (params: {
    page?: number;
    limit?: number;
    search?: string;
    /** Restrict to one manager's bookings; omitted = every booking. */
    managerId?: string;
    bookingStatus?: string;
    paymentStatus?: string;
    eventDate?: string;
    reportedOnly?: boolean;
  }) => api.get<PaginatedResponse<AdminBookingItem>>(`/admin/bookings${qs(params)}`, { auth: true }),
  getBooking: (id: string) => api.get<AdminBookingDetail>(`/admin/bookings/${id}`, { auth: true }),
  updateBookingStatus: (id: string, bookingStatus: string, adminNotes?: string) =>
    api.patch<AdminBookingDetail>(`/admin/bookings/${id}/status`, { bookingStatus, adminNotes }, { auth: true }),

  // Transactions
  listTransactions: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    paymentMethod?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => api.get<PaginatedResponse<AdminTransactionItem>>(`/admin/transactions${qs(params)}`, { auth: true }),
  getTransaction: (id: string) => api.get<AdminTransactionItem>(`/admin/transactions/${id}`, { auth: true }),
  getTransactionsSummary: () => api.get<TransactionsSummary>("/admin/transactions/summary", { auth: true }),
};
