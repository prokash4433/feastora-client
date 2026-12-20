import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Create your Feastora account — register with your email and password or Google to access premium catering packages and manage your events.",
};

/**
 * Register — FR-011, FR-012, FR-013, FR-102.
 *
 * Reference design: dark two-panel screen with the feature bullets on the
 * left and the registration card on the right. Every new account receives the
 * Customer role server-side (FR-013) — there is no role field in this form
 * (FR-014). Authenticated visitors are redirected by `src/proxy.ts`.
 */
export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join Feastora"
      headline="Where Every Event Becomes a Celebration"
      intro="Create your account to unlock premium catering packages, manage your events end to end, and get recommendations tailored to your taste."
    >
      <RegisterForm />
    </AuthShell>
  );
}
