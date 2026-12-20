import { Alert } from "@/components/ui/Alert";
import { PageContainer } from "@/components/ui/PageContainer";

/** Shown instead of a data page when the Supabase settings (.env.local) are missing. */
export function NotConfigured({ message }: { message: string }) {
  return (
    <PageContainer className="py-10">
      <Alert variant="warning">{message}</Alert>
    </PageContainer>
  );
}
