import { Sidebar } from "@/components/dashboard/Sidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";

/**
 * Shared dashboard shell for all three roles (customer, manager, admin).
 *
 * Requirements: FR-111 (responsive sidebar, header, profile section,
 * full-width layout).
 *
 * The sidebar and header are Stage-2 skeletons — they render nothing yet.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <DashboardHeader />
      <div className="flex flex-1">
        <Sidebar />
        <main className="w-full flex-1 px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
