import type { ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { PageContainer } from "@/components/ui/PageContainer";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Shared frame for the four auth pages: title, optional dev warning, card, and a footer link. */
export function AuthShell({
  title,
  notConfigured,
  children,
  footer,
}: {
  title: string;
  notConfigured: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <PageContainer className="max-w-xl py-10">
      <h1 className="mb-6 text-3xl">{title}</h1>
      {!isSupabaseConfigured() && (
        <div className="mb-6">
          <Alert variant="warning">{notConfigured}</Alert>
        </div>
      )}
      <Card>{children}</Card>
      {footer && <p className="mt-6 text-lg">{footer}</p>}
    </PageContainer>
  );
}
