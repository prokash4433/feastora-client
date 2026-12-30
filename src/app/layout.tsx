import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import { NavigationProgressBar } from "@/components/ui/LoadingPrimitives";
import { CaterProAssistant } from "@/components/ai/CaterProAssistant";
import { AuthProvider } from "@/providers/AuthProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Feastora — Luxury Catering Service Management",
    template: "%s | Feastora",
  },
  description:
    "Feastora connects discerning hosts with professional catering services for weddings, corporate events, and celebrations — explore packages, request bookings, and manage events in one elegant platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>
        <AuthProvider>
          {children}
          {/* Floating CaterPro Assistant (FR-090) — available on every route. */}
          <CaterProAssistant />
        </AuthProvider>
      </body>
    </html>
  );
}
