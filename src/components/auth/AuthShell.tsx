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
    <PageContainer className="max-w-xl py-12">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-navy-950">{title}</h1>
      </div>
      {!isSupabaseConfigured() && (
        <div className="mb-6">
          <Alert variant="warning">{notConfigured}</Alert>
        </div>
      )}
      <Card className="p-7 sm:p-8">{children}</Card>
      {footer && <p className="mt-6 text-center text-lg">{footer}</p>}
    </PageContainer>
  );
}
