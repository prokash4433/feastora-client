import { Suspense } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";

/**
 * Shared dashboard shell for all three roles (customer, manager, admin).
 *
 * Requirements: FR-111 (responsive sidebar, header, profile section,
 * full-width layout).
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-black text-white">
      <Suspense fallback={null}>
        <DashboardHeader />
      </Suspense>
      <div className="flex flex-1 bg-gradient-to-br from-black via-neutral-950 to-red-950/15">
        <Suspense fallback={null}>
          <Sidebar />
        </Suspense>
        <main className="w-full flex-1 px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
