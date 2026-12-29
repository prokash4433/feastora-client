import { ErrorStateView } from "@/components/ui/ErrorPrimitives";

export default function UnauthorizedPage() {
  return (
    <ErrorStateView
      code="403"
      title="Access Denied"
      description="You do not have permission to access this resource. Please sign in with an authorized account."
      showDashboardLink
    />
  );
}
