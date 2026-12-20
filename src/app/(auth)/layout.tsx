import { Navbar } from "@/components/layout/Navbar";

/** Auth pages share the site navbar so guests can navigate back (FR-001). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
