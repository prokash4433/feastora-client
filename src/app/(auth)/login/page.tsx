import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login",
  description:
    "Log in to Feastora with your email and password or Google account to manage bookings, payments and events.",
};

/**
 * Login — FR-015, FR-016, FR-100, FR-102.
 *
 * Reference design: dark two-panel screen (welcome copy + feature bullets on
 * the left, red-glowing card on the right). Authenticated visitors are
 * redirected to their dashboard by `src/proxy.ts`.
 */
export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      headline="Your Next Unforgettable Event Awaits"
      intro="Log in to pick up where you left off — bookings, payments and personalized recommendations, all in one elegant place."
    >
      <LoginForm />
    </AuthShell>
  );
}
