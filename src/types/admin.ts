export type DateRange = "7d" | "30d" | "6m" | "12m";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  completedEvents: number;
  totalRevenue: number;
}

export interface RevenueAnalytics {
  series: Array<{ period: string; revenue: number; transactions: number }>;
  currentPeriodRevenue: number;
  previousPeriodRevenue: number;
  growthPercent: number;
}

export interface BookingAnalytics {
  series: Array<{
    period: string;
    total: number;
    completed: number;
    pending: number;
    cancelled: number;
  }>;
  statusDistribution: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
}

export type UserGrowthPoint = {
  period: string;
  customers: number;
  managers: number;
};

export interface RecentActivities {
  recentCustomers: Array<{
    id: string;
    name: string;
    email: string;
    image?: string | null;
    status: string;
    createdAt: string;
  }>;
  recentPackages: Array<{
    id: string;
    name: string;
    category: string;
    pricePerPerson: number;
    image?: string | null;
    createdAt: string;
  }>;
  recentBookings: Array<{
    id: string;
    bookingRef: string;
    customerName: string;
    totalAmount: number;
    bookingStatus: string;
    packageImage?: string | null;
    createdAt: string;
  }>;
  recentTransactions: Array<{
    id: string;
    bookingId: string;
    amount: number;
    paymentMethod: string;
    status: string;
    createdAt: string;
  }>;
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone?: string;
  address?: string;
  businessProfile?: {
    businessName?: string;
    businessDescription?: string;
    businessAddress?: string;
    businessPhone?: string;
    businessEmail?: string;
  };
  role: "customer" | "manager" | "admin";
  status: "active" | "suspended";
  packageCount: number;
  bookingCount: number;
  createdAt: string;
}

export interface AdminUserDetail extends AdminUserItem {
  packages: Array<{
    id: string;
    name: string;
    category: string;
    pricePerPerson: number;
    isActive: boolean;
  }>;
  bookings: Array<{
    id: string;
    bookingRef: string;
    eventDate: string;
    totalAmount: number;
    bookingStatus: string;
    paymentStatus: string;
  }>;
}

export interface AdminPackageItem {
  id: string;
  name: string;
  description: string;
  category: string;
  pricePerPerson: number;
  minGuestCount: number;
  images: string[];
  menuItems: Array<{ name?: string; description?: string } | string>;
  managerId: string;
  managerName: string;
  managerEmail?: string;
  isActive: boolean;
  isVisible: boolean;
  createdAt: string;
}

export interface AdminCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  packageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBookingItem {
  id: string;
  bookingRef: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  managerId: string;
  managerName: string;
  packageName: string;
  /** Event type as submitted by the customer (FR-075). */
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  totalAmount: number;
  currency: string;
  /** Pending | Paid | Failed | Refunded — `Unpaid` maps to Pending. */
  paymentStatus: string;
  bookingStatus: string;
  /** Server-derived: Completed but not yet Paid (FR-085). */
  awaitingPayment: boolean;
  reported: boolean;
  reportReason?: string;
  rejectionReason?: string;
  adminNotes?: string;
  createdAt: string;
}

export interface AdminBookingDetail extends Omit<AdminBookingItem, "packageName"> {
  managerEmail?: string;
  packageSnapshot: Record<string, unknown>;
  specialInstructions?: string;
  /** Full Stripe payment trail for this booking (FR-075). */
  transactions: AdminTransactionItem[];
}

export interface AdminTransactionItem {
  id: string;
  /** Stable app-level transaction id (FR-083); Stripe ids are secondary. */
  transactionId?: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  managerId: string;
  managerName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  stripeTransactionId: string;
  /** Set once the webhook records a successful capture. */
  paidAt?: string;
  createdAt: string;
}

export interface TransactionsSummary {
  totalRevenueReceived: number;
  successfulCount: number;
  pendingAmount: number;
  pendingCount: number;
  failedAmount: number;
  failedCount: number;
  refundedAmount: number;
  refundedCount: number;
  completedBookingsWithPendingPayments: number;
}
