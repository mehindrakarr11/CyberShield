import { ShieldAlert } from "lucide-react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";

// Admin area: logged in AND role = 'admin'. This is a convenience check; the real
// protection is the database (Row Level Security), which refuses non-admin writes.
export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase, user, profile } = await getCurrentUser();

  if (!supabase) {
    return (
      <PageContainer className="py-10">
        <Alert variant="warning">{dict.auth.notConfigured}</Alert>
      </PageContainer>
    );
  }
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/admin`)}`);

  if (profile?.role !== "admin") {
    return (
      <PageContainer className="max-w-2xl py-16">
        <EmptyState icon={ShieldAlert} title={dict.errors.accessDeniedTitle}>
          {dict.errors.accessDeniedText}
        </EmptyState>
        <div className="mt-6 flex justify-center">
          <ButtonLink href={`/${locale}/dashboard`}>{dict.nav.dashboard}</ButtonLink>
        </div>
      </PageContainer>
    );
  }

  return (
    <AdminShell locale={locale} dict={dict}>
      {children}
    </AdminShell>
  );
}
