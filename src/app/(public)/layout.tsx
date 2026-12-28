import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

/**
 * Chrome for the public marketing routes (/, /packages, /about, /contact):
 * the sticky black-and-red navbar from FR-001 sits above the page content.
 * Dashboards keep their own shell and do not render this navbar.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
