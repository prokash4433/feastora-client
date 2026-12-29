import { ErrorStateView } from "@/components/ui/ErrorPrimitives";

export default function NotFoundPage() {
  return (
    <ErrorStateView
      code="404"
      title="Page Not Found"
      description="The page you are looking for may have been moved, removed, or does not exist."
    />
  );
}
